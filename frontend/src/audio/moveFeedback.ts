import { inCheck } from '../chess/movegen'
import type { Move, Position } from '../chess/types'
import { fileOf } from '../chess/types'
import { slideDuration } from '../components/board/geometry'
import type { HapticKind } from './sfx'

// When each new ply is heard (pure, tested). Matches the Board's slide: the piece lands at about
// slideDuration - 40 ms (chess-last-move--land starts at ms - 50) and the check flash is at ms + 40 (--chk-at).

export interface CueAt {
  cue: 'move' | 'capture' | 'check'
  delayMs: number
  haptic?: HapticKind
}

/** only 1-2 new plies sound (your move plus an instant reply); more is a resync and stays silent */
export const MAX_AUDIBLE_PLIES = 2
/** gap before the second of two plies that arrive together */
export const SECOND_PLY_GAP_MS = 220

function samePrefix(prevKeys: readonly string[], moves: readonly Move[], key: (m: Move) => string): boolean {
  if (prevKeys.length > moves.length) return false
  for (let i = 0; i < prevKeys.length; i++) if (prevKeys[i] !== key(moves[i])) return false
  return true
}

/** captured anything, including en passant */
export function isCapture(before: Position, move: Move): boolean {
  if (before.board[move.to]) return true
  const mover = before.board[move.from]
  return mover?.type === 'p' && fileOf(move.from) !== fileOf(move.to)
}

/**
 * Cues for the plies added since prevKeys. positions[i] is the position before move i
 * (positions.length === moves.length + 1). animated: the board slides (no reduced motion, one ply).
 */
export function planMoveCues(
  prevKeys: readonly string[],
  positions: readonly Position[],
  moves: readonly Move[],
  key: (m: Move) => string,
  animated: boolean,
): CueAt[] {
  if (positions.length !== moves.length + 1) return []
  if (!samePrefix(prevKeys, moves, key)) return []
  const added = moves.length - prevKeys.length
  if (added < 1 || added > MAX_AUDIBLE_PLIES) return []
  const out: CueAt[] = []
  for (let k = 0; k < added; k++) {
    const ply = prevKeys.length + k
    const move = moves[ply]
    const before = positions[ply]
    const after = positions[ply + 1]
    const capture = isCapture(before, move)
    const slide = added === 1 && animated ? slideDuration(move.from, move.to) : 0
    const base = k * SECOND_PLY_GAP_MS
    const land = base + (slide ? slide - 40 : 0)
    let check = false
    try {
      check = inCheck(after, after.turn)
    } catch {
      check = false
    }
    // on a check only the double pulse, not the single move buzz as well
    out.push({ cue: capture ? 'capture' : 'move', delayMs: land, haptic: check ? undefined : capture ? 'capture' : 'move' })
    if (check) out.push({ cue: 'check', delayMs: base + (slide ? slide + 40 : 60), haptic: 'check' })
  }
  return out
}
