import type { Color } from '../chess/types'

// When to run the blunder check: only when the same game grows by exactly one move and a human made it.
// Page load, a new or resumed game, undo and multi-move jumps never trigger it, so no stale warning pops up.

export interface LineSnapshot {
  gameKey: string
  length: number
}

export function shouldCheckMove(prev: LineSnapshot | null, next: LineSnapshot, mover: Color, humans: readonly Color[]): boolean {
  if (!prev || prev.gameKey !== next.gameKey) return false
  if (next.length !== prev.length + 1) return false
  return humans.includes(mover)
}
