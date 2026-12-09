// The on-device engine (2026-12-09): Stockfish 19 lite, single-threaded WASM, in a Web Worker.
// Files: public/stockfish/<version>/ (GPLv3, NOTICE.txt there). Loaded lazily on the first game vs the
// computer; the service worker precaches them, so it also works offline after the first visit.
import { useSyncExternalStore } from 'react'
import { UciClient, type AnalysisInfo, type EngineProgress, type MoveResult, type WorkerLike } from './uci'

export const STOCKFISH_VERSION = '19.0.1'
export const STOCKFISH_DIR = `stockfish/${STOCKFISH_VERSION}/`
export const STOCKFISH_SCRIPT = 'stockfish-19-lite-single.js'
/** bytes of the .wasm the worker downloads (stockfish@19.0.1 lite-single) */
export const STOCKFISH_WASM_BYTES = 1845971
export const STOCKFISH_SOURCE_URL = `https://github.com/nmrugg/stockfish.js/tree/v${STOCKFISH_VERSION}`
export const STOCKFISH_UPSTREAM_URL = 'https://github.com/official-stockfish/Stockfish'
export const STOCKFISH_LICENSE_URL = `/${STOCKFISH_DIR}Copying.txt`
export const STOCKFISH_NOTICE_URL = `/${STOCKFISH_DIR}NOTICE.txt`

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'failed'

export interface EngineState {
  status: EngineStatus
  /** download progress while loading (null until the first progress message) */
  progress: EngineProgress | null
  /** when loading began (ms, performance.now()), to show progress only if it takes over 1 s */
  loadingSince: number | null
  error: string | null
}

let state: EngineState = { status: 'idle', progress: null, loadingSince: null, error: null }
const listeners = new Set<() => void>()

function setState(next: Partial<EngineState>) {
  state = { ...state, ...next }
  for (const l of listeners) l()
}

export function engineState(): EngineState {
  return state
}

export function subscribeEngine(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useEngineState(): EngineState {
  return useSyncExternalStore(subscribeEngine, engineState, engineState)
}

function scriptUrl(): string {
  const base = (import.meta.env?.BASE_URL as string | undefined) ?? '/'
  return `${base}${STOCKFISH_DIR}${STOCKFISH_SCRIPT}`
}

type WorkerFactory = (onProgress: (p: EngineProgress) => void) => { worker: WorkerLike; progressPort?: unknown }

function browserWorker(onProgress: (p: EngineProgress) => void) {
  const worker = new Worker(scriptUrl()) as unknown as WorkerLike
  if (typeof MessageChannel === 'undefined') return { worker }
  const channel = new MessageChannel()
  channel.port1.onmessage = (ev: MessageEvent) => {
    const d = ev.data as Partial<EngineProgress> | null
    if (d && typeof d.loaded === 'number' && typeof d.total === 'number') {
      onProgress({ loaded: d.loaded, total: d.total, percent: typeof d.percent === 'number' ? d.percent : d.loaded / d.total })
    }
  }
  return { worker, progressPort: channel.port2 }
}

let factory: WorkerFactory = browserWorker
let client: UciClient | null = null
let loading: Promise<UciClient> | null = null

/** Tests: swap the worker for a fake. Also drops the current engine. */
export function setEngineWorkerFactory(f: WorkerFactory | null) {
  client?.terminate()
  client = null
  loading = null
  factory = f ?? browserWorker
  setState({ status: 'idle', progress: null, loadingSince: null, error: null })
}

/** Has WASM + Worker at all (very old browsers: no). */
export function engineSupported(): boolean {
  if (factory !== browserWorker) return true
  return typeof Worker !== 'undefined' && typeof WebAssembly === 'object'
}

/** Start (or reuse) the engine. Rejects if it cannot load; a later call tries again. */
export function loadEngine(): Promise<UciClient> {
  if (client && !client.failed) return Promise.resolve(client)
  if (loading) return loading
  if (!engineSupported()) {
    setState({ status: 'failed', error: 'no WebAssembly / Worker' })
    return Promise.reject(new Error('on-device engine not supported'))
  }
  setState({ status: 'loading', progress: null, loadingSince: performance.now(), error: null })
  loading = (async () => {
    try {
      const { worker, progressPort } = factory((progress) => setState({ progress }))
      // the first load downloads ~1.8 MB: allow a slow connection, the page shows progress meanwhile
      const c = new UciClient(worker, { progressPort, initTimeoutMs: 45000 })
      await c.init()
      client = c
      setState({ status: 'ready', loadingSince: null })
      return c
    } catch (err) {
      setState({ status: 'failed', loadingSince: null, error: err instanceof Error ? err.message : String(err) })
      throw err
    } finally {
      loading = null
    }
  })()
  return loading
}

/** Warm the engine up in the background (e.g. when a vs-computer board is shown). Errors are ignored. */
export function preloadEngine() {
  if (state.status === 'idle') void loadEngine().catch(() => undefined)
}

export async function deviceMove(initialFen: string, moves: readonly string[], level: number): Promise<MoveResult> {
  const c = await loadEngine()
  return c.bestMove(initialFen, moves, level)
}

export async function deviceAnalyze(fen: string, onInfo: (info: AnalysisInfo) => void, movetime?: number): Promise<void> {
  const c = await loadEngine()
  return c.analyze(fen, onInfo, movetime)
}

/** Stop whatever the engine is thinking about (its answer is dropped). */
export function cancelDeviceSearch() {
  client?.cancel()
}
