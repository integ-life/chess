// Sequencer for the end-of-game moment (design.md §2.3, §3.1, §4.1).
// One hook drives the overlay, the result card and the named-mate drawing. The overlay itself is pure
// CSS with animation delays on one timeline; this hook only decides WHETHER to animate, WHERE the
// timeline starts, and flips playing -> settled with one timeout.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameEnd } from '../chess/gameEnd'

export type MomentPhase = 'idle' | 'playing' | 'settled'
export type MomentVariant = 'full' | 'short' | 'quiet'

/** ms from T0 (final ply committed) at which the dim / veil starts; every later step keeps its offset from it */
export const VEIL_AT = 700
/** full checkmate: plate lifts at T0 + 2600 and is gone at 2900 */
export const FULL_SETTLE = 2900
/** review short version: no dim, plate lifts 1.2 s after it opened */
export const SHORT_SETTLE = 2400
/** quiet endings (stalemate, resign, timeout, draw): card at T0 + 700, circle drawn by T0 + 1400 */
export const QUIET_SETTLE = 1500

export interface MomentPlan {
  phase: 'playing' | 'settled'
  variant: MomentVariant
  /** delay of the veil (or of the quiet card) from now, in ms: max(T0 + 700, Te) - Te */
  baseDelay: number
  /** when to flip to settled, from now */
  settleAfter: number
}

export interface PlanInput {
  end: Pick<GameEnd, 'kind' | 'finalPly'>
  /** the last ply at which this mount saw the game still running (end === null), or null */
  runningPly: number | null
  /** performance.now() when the current ply was committed (T0) */
  plyAt: number
  /** now (Te), the moment the end is known */
  now: number
  reducedMotion: boolean
  mode: 'live' | 'review'
  /** review: the short version already played on this page visit */
  shortPlayed?: boolean
}

/**
 * Decide how the end appears. Only a mount that saw the game running right before the end animates
 * (the final move was just played, or a resign/timeout arrived on the live position). Everything first
 * seen already finished (reload, reopened match, review opened at the last move, a jump) is settled.
 */
export function planMoment(i: PlanInput): MomentPlan {
  const settled: MomentPlan = { phase: 'settled', variant: i.end.kind === 'checkmate' ? 'full' : 'quiet', baseDelay: 0, settleAfter: 0 }
  if (i.reducedMotion || i.runningPly === null) return settled
  const boardEnd = i.end.kind === 'checkmate' || i.end.kind === 'stalemate'
  // a board end follows the final move; a server end (resign, timeout, draw) arrives on the same ply
  const justHappened = boardEnd ? i.runningPly === i.end.finalPly - 1 : i.runningPly === i.end.finalPly || i.runningPly === i.end.finalPly - 1
  if (!justHappened) return settled
  if (i.mode === 'review') {
    if (i.shortPlayed || i.end.kind !== 'checkmate') return settled
    const baseDelay = Math.max(0, i.plyAt + VEIL_AT - i.now)
    return { phase: 'playing', variant: 'short', baseDelay, settleAfter: baseDelay + SHORT_SETTLE - VEIL_AT }
  }
  const baseDelay = Math.max(0, i.plyAt + VEIL_AT - i.now)
  if (i.end.kind === 'checkmate') return { phase: 'playing', variant: 'full', baseDelay, settleAfter: baseDelay + FULL_SETTLE - VEIL_AT }
  return { phase: 'playing', variant: 'quiet', baseDelay, settleAfter: baseDelay + QUIET_SETTLE }
}

export interface MateMoment {
  phase: MomentPhase
  variant: MomentVariant
  /** CSS delay base for the overlay and card (`--mate-at`) */
  baseDelay: number
  /** tap / pointerdown during playing: jump to settled */
  skip: () => void
  /** 0 = no pattern drawing yet; n > 0 = drawing generation (key it to restart) */
  patternRun: number
  /** whether the current drawing animates (false = finished drawing at once) */
  patternAnimate: boolean
  replayPattern: () => void
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return reduced
}

interface State { key: string | null; phase: MomentPhase; variant: MomentVariant; baseDelay: number; patternRun: number; patternAnimate: boolean }
const IDLE: State = { key: null, phase: 'idle', variant: 'full', baseDelay: 0, patternRun: 0, patternAnimate: false }

/**
 * @param end    resolveGameEnd(...) for the position on the board (null while running / not at the final ply)
 * @param ply    the ply on the board (moves.length in play, the step in review)
 * @param hasPattern  a named mate matched: draw it when the overlay lifts
 */
export function useMateMoment(end: GameEnd | null, opts: { ply: number; mode?: 'live' | 'review'; hasPattern?: boolean }): MateMoment {
  const { ply, mode = 'live', hasPattern = false } = opts
  const reduced = useReducedMotion()
  const [state, setState] = useState<State>(IDLE)
  const runningPly = useRef<number | null>(null)
  const lastPly = useRef<number | null>(null)
  const plyAt = useRef(0)
  const shortPlayed = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const key = end ? `${end.kind}:${end.finalPly}:${end.winner ?? '-'}` : null
  const endRef = useRef(end)
  endRef.current = end

  // T0: when the ply on the board changed (declared first so it runs before the end effect)
  useEffect(() => {
    if (lastPly.current !== ply) { lastPly.current = ply; plyAt.current = performance.now() }
  }, [ply])

  // the last ply seen with the game still running
  useEffect(() => {
    if (!key) runningPly.current = ply
  }, [key, ply])

  useEffect(() => {
    window.clearTimeout(timer.current)
    const end = endRef.current
    if (!end || !key) {
      setState((s) => (s.key === null && s.phase === 'idle' ? s : IDLE))
      return
    }
    const plan = planMoment({ end, runningPly: runningPly.current, plyAt: plyAt.current, now: performance.now(), reducedMotion: reduced, mode, shortPlayed: shortPlayed.current })
    if (plan.variant === 'short' && plan.phase === 'playing') shortPlayed.current = true
    const pattern = hasPattern && end.kind === 'checkmate'
    if (plan.phase === 'settled') {
      setState({ key, phase: 'settled', variant: plan.variant, baseDelay: 0, patternRun: pattern ? 1 : 0, patternAnimate: false })
      return
    }
    setState({ key, phase: 'playing', variant: plan.variant, baseDelay: plan.baseDelay, patternRun: 0, patternAnimate: false })
    timer.current = window.setTimeout(() => {
      setState((s) => (s.key !== key || s.phase !== 'playing' ? s : { ...s, phase: 'settled', patternRun: pattern ? 1 : 0, patternAnimate: pattern }))
    }, plan.settleAfter)
    return () => window.clearTimeout(timer.current)
    // `end` is represented by `key`
  }, [key, reduced, mode, hasPattern])

  const skip = useCallback(() => {
    window.clearTimeout(timer.current)
    setState((s) => (s.phase !== 'playing' ? s : { ...s, phase: 'settled', patternRun: hasPattern && s.key?.startsWith('checkmate') ? 1 : 0, patternAnimate: hasPattern && !reduced }))
  }, [hasPattern, reduced])

  const replayPattern = useCallback(() => {
    setState((s) => (s.key === null ? s : { ...s, phase: 'settled', patternRun: s.patternRun + 1, patternAnimate: !reduced }))
  }, [reduced])

  // a key change renders IDLE for one frame at most; never show a stale end
  const live = state.key === key ? state : IDLE
  return { phase: live.phase, variant: live.variant, baseDelay: live.baseDelay, skip, patternRun: live.patternRun, patternAnimate: live.patternAnimate, replayPattern }
}
