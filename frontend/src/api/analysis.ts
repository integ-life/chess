import { useEffect, useRef, useState } from 'react'
import { authToken } from '../auth'
import type { EngineConfig } from './client'
import { apiUrl } from './client'
import { cancelDeviceSearch, deviceAnalyze } from '../engine/localEngine'
import { EngineCancelled } from '../engine/uci'

/** Shown as the engine name when the on-device engine analyses. */
export const DEVICE_ENGINE: EngineConfig = { name: 'Stockfish 19 lite (WASM)', protocol: 'uci' }
/** No line from the server within this time: the on-device engine takes over (2026-12-09). */
export const SERVER_SLOW_MS = 4000
const DEVICE_ANALYSIS_MS = 8000

export interface AnalysisState {
  depth: number
  scoreCp?: number
  scoreMate?: number
  pv?: string[]
  engine?: EngineConfig
  pending: boolean
  error: boolean
  /** the on-device engine is analysing (offline, or the server failed / was slow) */
  onDevice?: boolean
}

interface AnalysisEvent {
  depth: number
  scoreCp?: number
  scoreMate?: number
  pv?: string[]
  engine?: EngineConfig
  done?: boolean
}

const idle: AnalysisState = { depth: 0, pending: false, error: false }

export function parseSSEChunk(buffer: string, chunk: string): { events: string[]; rest: string } {
  const input = buffer + chunk
  const events: string[] = []
  const boundary = /\r?\n\r?\n/g
  let start = 0
  for (let match = boundary.exec(input); match; match = boundary.exec(input)) {
    const data = input
      .slice(start, match.index)
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
      .join('\n')
    if (data) events.push(data)
    start = boundary.lastIndex
  }
  return { events, rest: input.slice(start) }
}

// 带 Bearer token 读取 SSE；fen 变化或卸载时 AbortController 会取消后端搜索。
// Offline, or when the server fails or sends nothing for SERVER_SLOW_MS, the on-device engine analyses instead.
export function useAnalysis(fen: string | null): AnalysisState {
  const [state, setState] = useState<AnalysisState>(idle)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    abortRef.current?.abort()
    abortRef.current = null
    if (!fen) {
      setState(idle)
      return
    }
    setState({ ...idle, pending: true })
    let disposed = false
    let deviceStarted = false
    let gotServerLine = false
    let slowTimer: ReturnType<typeof setTimeout> | undefined
    let controller: AbortController | null = null
    const runDevice = () => {
      if (deviceStarted || gotServerLine) return
      deviceStarted = true
      controller?.abort()
      setState({ ...idle, pending: true, onDevice: true, engine: DEVICE_ENGINE })
      deviceAnalyze(fen, (info) => {
        if (disposed) return // the position changed while the engine was loading / searching
        setState({ depth: info.depth, scoreCp: info.scoreCp, scoreMate: info.scoreMate, pv: info.pv, engine: DEVICE_ENGINE, pending: true, error: false, onDevice: true })
      }, DEVICE_ANALYSIS_MS)
        .then(() => { if (!disposed) setState((current) => ({ ...current, pending: false })) })
        .catch((err) => {
          if (disposed || err instanceof EngineCancelled) return
          setState((current) => ({ ...current, pending: false, error: current.depth === 0 }))
        })
    }
    const timer = setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return runDevice()
      controller = new AbortController()
      abortRef.current = controller
      const serverController = controller
      slowTimer = setTimeout(() => { if (!gotServerLine) runDevice() }, SERVER_SLOW_MS)
      void (async () => {
        const controller = serverController
        try {
          const token = authToken()
          const res = await fetch(apiUrl(`/engine/analyze?fen=${encodeURIComponent(fen)}`), {
            headers: token ? { Accept: 'text/event-stream', Authorization: `Bearer ${token}` } : undefined,
            signal: controller.signal,
          })
          if (!res.ok || !res.body) throw new Error(`analysis failed: HTTP ${res.status}`)
          const reader = res.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let done = false
          while (!done) {
            const part = await reader.read()
            // a read that resolved just before the fen changed must not paint the old position's score
            if (controller.signal.aborted) return
            if (part.done) break
            const parsed = parseSSEChunk(buffer, decoder.decode(part.value, { stream: true }))
            buffer = parsed.rest
            for (const raw of parsed.events) {
              const data = JSON.parse(raw) as AnalysisEvent
              if (data.done) {
                done = true
                clearTimeout(slowTimer)
                setState((current) => ({ ...current, engine: data.engine ?? current.engine, pending: false }))
                break
              }
              gotServerLine = true
              setState({
                depth: data.depth,
                scoreCp: data.scoreCp,
                scoreMate: data.scoreMate,
                pv: data.pv,
                engine: data.engine,
                pending: true,
                error: false,
              })
            }
          }
          if (!done) {
            if (!gotServerLine) return runDevice()
            setState((current) => ({ ...current, pending: false, error: current.depth === 0 }))
          }
        } catch {
          if (!controller.signal.aborted) {
            // the server failed before sending a line: the on-device engine analyses instead
            if (!gotServerLine) return runDevice()
            setState((current) => ({ ...current, pending: false, error: current.depth === 0 }))
          }
        }
      })()
    }, 300)
    return () => {
      disposed = true
      clearTimeout(timer)
      clearTimeout(slowTimer)
      abortRef.current?.abort()
      abortRef.current = null
      if (deviceStarted) cancelDeviceSearch()
    }
  }, [fen])

  return state
}
