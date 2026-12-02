import { applyMove, inCheck, legalMoves } from '../chess/movegen'
import type { Color, Move, Position } from '../chess/types'
import { opposite } from '../chess/types'

// "Easy bot": a small material search in the browser. Takes a mate in one, takes free
// pieces, avoids leaving a piece to a one-move capture, random among equal moves.
const VALUE: Record<string, number> = { p: 1, h: 3, e: 3, r: 5, a: 9, c: 9, k: 0 }
const MATE = 1000

function material(pos: Position, side: Color): number {
  let score = 0
  for (const p of pos.board) if (p) score += p.color === side ? VALUE[p.type] : -VALUE[p.type]
  return score
}

function hasNoMoves(pos: Position): boolean {
  return legalMoves(pos).length === 0
}

/** Worst material outcome for `side` after the opponent's best reply (1 ply). */
function replyScore(pos: Position, side: Color): number {
  const replies = legalMoves(pos)
  if (!replies.length) return inCheck(pos, pos.turn) ? MATE : 0 // we mated them / stalemate
  let worst = Infinity
  for (const r of replies) {
    const next = applyMove(pos, r)
    let s = material(next, side)
    // Only positions where we are in check can be a mate against us; checks are rare, so this stays cheap.
    if (inCheck(next, side) && hasNoMoves(next)) s = -MATE
    if (s < worst) worst = s
  }
  return worst
}

export interface BotOptions {
  random?: () => number
  /** 1 = material after our move only; 2 = also the opponent's best reply. */
  depth?: 1 | 2
}

export function botMove(pos: Position, options: BotOptions = {}): Move | null {
  const random = options.random ?? Math.random
  const depth = options.depth ?? 2
  const side = pos.turn
  const moves = legalMoves(pos)
  if (!moves.length) return null
  let best: Move[] = []
  let bestScore = -Infinity
  for (const m of moves) {
    const next = applyMove(pos, m)
    let score: number
    if (inCheck(next, opposite(side)) && hasNoMoves(next)) return m // mate in one
    if (depth === 1) score = hasNoMoves(next) ? 0 : material(next, side)
    else score = replyScore(next, side)
    // Prefer promoting to a queen when several promotions score the same.
    if (m.promotion && m.promotion !== 'a') score -= 0.5
    if (score > bestScore) {
      bestScore = score
      best = [m]
    } else if (score === bestScore) best.push(m)
  }
  return best[Math.floor(random() * best.length)] ?? moves[0]
}
