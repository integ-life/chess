import type { Move, PieceType, Position } from './types'
import { applyMove, inCheck, legalMoves } from './movegen'

// Obvious-blunder warning for casual games (vs the computer, two players on one device).
// Pure static check with the app's own move generator, no engine. Misses are fine; false alarms are not:
//   (a) mate in one: after the move the opponent has a move that leaves us with no legal move while in check;
//   (b) hanging piece: the opponent can take a piece worth at least a knight and stay at least a knight
//       ahead, even after our recaptures and counter-captures anywhere on the board.
// It only warns when a clearly better move existed (one that loses nothing big). No hanging-piece warning
// for a checking move (a sacrifice with check is usually on purpose), a move made while in check, or when
// the opponent already threatened mate in one (a crisis, where giving up material is often forced).
// Running out of time means "nothing found".

export type BlunderWarning =
  | { kind: 'mate'; reply: Move }
  | { kind: 'hang'; reply: Move; piece: PieceType }

// a = queen, e = bishop, h = knight (the project's short codes)
const VALUE: Record<PieceType, number> = { k: 0, a: 9, r: 5, e: 3, h: 3, p: 1, c: 9 }
export const BLUNDER_THRESHOLD = VALUE.h
const MATED = 1000
// Even depth: the defender gets the last recapture, so a capture at the horizon never counts.
const QDEPTH = 4
// Odd depth for our own counterplay: our last capture at the horizon counts, so counterplay is never underrated.
const COUNTER_DEPTH = 3
export const DEFAULT_BUDGET_MS = 40

class Timeout extends Error {}

function pieceValue(pos: Position, sq: number): number {
  const p = pos.board[sq]
  return p ? VALUE[p.type] : 0
}

/** Material won by a capture or a queen promotion (the quiet search only looks at these). */
function gainOf(pos: Position, m: Move): number {
  return pieceValue(pos, m.to) + (m.promotion === 'a' ? VALUE.a - VALUE.p : 0)
}

function legalCaptures(pos: Position): Move[] {
  return legalMoves(pos)
    .filter((m) => (pos.board[m.to] || m.promotion) && (!m.promotion || m.promotion === 'a'))
    .sort((x, y) => gainOf(pos, y) - gainOf(pos, x))
}

class Search {
  private deadline: number
  constructor(deadline: number) { this.deadline = deadline }

  tick() {
    if (performance.now() > this.deadline) throw new Timeout()
  }

  /** Captures (and queen promotions) only: how much the side to move can gain over standing pat (≥ 0; both sides may stop). -MATED when mated. */
  captureGain(pos: Position, depth: number, alpha = 0, beta = Infinity): { gain: number; best: Move | null } {
    this.tick()
    if (inCheck(pos, pos.turn) && legalMoves(pos).length === 0) return { gain: -MATED, best: null }
    if (depth === 0) return { gain: 0, best: null }
    let best: Move | null = null
    let gain = 0
    if (gain >= beta) return { gain, best }
    for (const m of legalCaptures(pos)) {
      const v = gainOf(pos, m)
      const sub = v - this.captureGain(applyMove(pos, m), depth - 1, v - beta, v - Math.max(alpha, gain)).gain
      if (sub > gain) { gain = sub; best = m }
      if (gain >= beta) break
    }
    return { gain, best }
  }

  /**
   * What the side to move (the opponent) can win right away by taking a piece worth ≥ a knight,
   * after our best counterplay. Only threats ≥ need matter: a result below need just means "less".
   */
  threat(pos: Position, need: number): { gain: number; reply: Move | null; piece: PieceType | null } {
    let best = { gain: 0, reply: null as Move | null, piece: null as PieceType | null }
    // the plain capture exchange is an upper bound; skip the detailed pass when it is not enough
    if (this.captureGain(pos, QDEPTH).gain < need) return best
    for (const c of legalCaptures(pos)) {
      const v = pieceValue(pos, c.to)
      if (v < BLUNDER_THRESHOLD) continue
      const gain = v - this.captureGain(applyMove(pos, c), COUNTER_DEPTH).gain
      if (gain > best.gain) best = { gain, reply: c, piece: pos.board[c.to]!.type }
    }
    return best
  }
}

/** A move for the side to move that checkmates at once, or null. */
export function mateInOne(pos: Position): Move | null {
  for (const m of legalMoves(pos)) {
    const next = applyMove(pos, m)
    if (inCheck(next, next.turn) && legalMoves(next).length === 0) return m
  }
  return null
}

/**
 * `before` is the position before the move, `move` the (legal) move just played.
 * Returns null when there is no obvious blunder or the check ran out of time.
 */
export function detectBlunder(before: Position, move: Move, budgetMs = DEFAULT_BUDGET_MS): BlunderWarning | null {
  try {
    return detect(before, move, new Search(performance.now() + budgetMs))
  } catch (err) {
    if (err instanceof Timeout) return null
    throw err
  }
}

function sameMove(a: Move, b: Move): boolean {
  return a.from === b.from && a.to === b.to && (a.promotion ?? null) === (b.promotion ?? null)
}

function detect(before: Position, move: Move, search: Search): BlunderWarning | null {
  const after = applyMove(before, move)
  if (legalMoves(after).length === 0) return null // the move ended the game
  const alternatives = legalMoves(before).filter((m) => !sameMove(m, move))
  if (alternatives.length === 0) return null

  // (a) mate in one: warn only if some other move did not allow it
  const mate = mateInOne(after)
  if (mate) {
    return alternatives.some((m) => { search.tick(); return !mateInOne(applyMove(before, m)) }) ? { kind: 'mate', reply: mate } : null
  }

  // (b) hanging piece: not for a checking move, a move out of check, or when they already threatened mate
  if (inCheck(after, after.turn) || inCheck(before, before.turn)) return null
  if (mateInOne({ ...before, turn: after.turn, enPassant: null })) return null
  const gained = pieceValue(before, move.to)
  const t = search.threat(after, gained + BLUNDER_THRESHOLD)
  const loss = t.gain - gained
  if (loss < BLUNDER_THRESHOLD || !t.reply || !t.piece) return null
  // if we can mate right after their capture, it may well be a sacrifice
  if (mateInOne(applyMove(after, t.reply))) return null
  // a clearly better move existed: loses less than a knight, at least a knight less than this one, no mate in one
  const better = alternatives.some((m) => {
    const alt = applyMove(before, m)
    const bound = Math.min(loss - BLUNDER_THRESHOLD, BLUNDER_THRESHOLD - 0.01) + pieceValue(before, m.to)
    return search.threat(alt, bound + 1e-9).gain <= bound && !mateInOne(alt)
  })
  return better ? { kind: 'hang', reply: t.reply, piece: t.piece } : null
}
