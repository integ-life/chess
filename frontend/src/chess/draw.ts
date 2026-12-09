// Automatic draws other than stalemate (FIDE Laws 9.2, 9.3, 9.6 / 5.2.2), as pure functions of the
// game's positions. Draws are always derived from the line, never stored, so undo reopens the game.
//
// Online play: the server does not detect these yet, so callers apply them to local games only
// (see gameEnd.ts lineStatus / resolveGameEnd).
import { toFEN } from './fen'
import { gameStatus, legalMoves } from './movegen'
import type { Position } from './types'
import { fileOf, rankOf } from './types'

export type DrawReason = 'insufficient-material' | 'threefold' | 'fifty-move'

/**
 * Identity of a position for repetition (FIDE 9.2.3): placement, side to move, castling rights and the
 * en-passant square, the last one only when an en-passant capture is actually legal.
 */
export function positionKey(pos: Position): string {
  const [placement, turn] = toFEN(pos).split(' ')
  const castling = [...(pos.castling ?? '')].filter((c) => 'KQkq'.includes(c)).sort(byKQkq).join('') || '-'
  return `${placement} ${turn} ${castling} ${epIfCapturable(pos)}`
}

const KQKQ = 'KQkq'
function byKQkq(a: string, b: string): number { return KQKQ.indexOf(a) - KQKQ.indexOf(b) }

function epIfCapturable(pos: Position): string {
  const ep = pos.enPassant
  if (ep === null || ep === undefined) return '-'
  const capturable = legalMoves(pos).some((m) => m.to === ep && pos.board[m.from]?.type === 'p')
  return capturable ? String.fromCharCode(97 + fileOf(ep)) + (rankOf(ep) + 1) : '-'
}

/** True when the final position of the line has occurred at least three times (it counts itself). */
export function isThreefold(positions: readonly Position[]): boolean {
  if (positions.length < 9) return false // a return needs at least 4 plies, so a third occurrence needs 8
  const last = positions[positions.length - 1]
  const key = positionKey(last)
  let seen = 0
  for (const p of positions) if (positionKey(p) === key && ++seen >= 3) return true
  return false
}

/** Fifty moves by each side (100 half-moves) without a capture or a pawn move. */
export function isFiftyMove(pos: Position): boolean {
  return (pos.halfmove ?? 0) >= 100
}

/**
 * Neither side can ever checkmate (the dead positions that are cheap to recognise): K v K, K + one minor
 * v K, and any number of bishops (either side) all on squares of one colour. K+N+N v K, K+N v K+N and
 * K+B v K+B on opposite colours can still end in mate, so they play on.
 */
export function isInsufficientMaterial(pos: Position): boolean {
  let minors = 0
  let knights = 0
  const bishopShades = new Set<number>()
  for (let s = 0; s < pos.board.length; s++) {
    const p = pos.board[s]
    if (!p || p.type === 'k') continue
    if (p.type === 'h') { minors++; knights++; continue }
    if (p.type === 'e') { minors++; bishopShades.add((fileOf(s) + rankOf(s)) % 2); continue }
    return false // pawn, rook, queen (and the legacy 'c')
  }
  if (minors <= 1) return true
  return knights === 0 && bishopShades.size === 1
}

/**
 * Why the line's final position is drawn, or null. Checkmate and stalemate come first (a mate on the
 * 100th half-move stands), so this returns null whenever the side to move has no legal move.
 */
export function drawReason(positions: readonly Position[]): DrawReason | null {
  const last = positions[positions.length - 1]
  if (!last || gameStatus(last) !== 'ongoing') return null
  if (isInsufficientMaterial(last)) return 'insufficient-material'
  if (isThreefold(positions)) return 'threefold'
  if (isFiftyMove(last)) return 'fifty-move'
  return null
}
