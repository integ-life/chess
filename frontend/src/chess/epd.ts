// Normalized position key (EPD-like): placement, side to move, castling rights and the en-passant
// square ONLY when an en-passant capture is actually legal. applyMove sets enPassant after every
// double push, so a raw FEN would make transpositions such as 1.e4 e5 2.Nf3 / 1.Nf3 e5 2.e4 differ.
import { toFEN } from './fen'
import { legalMoves } from './movegen'
import type { Position } from './types'
import { fileOf, onBoard, rankOf, sq } from './types'

function epCaptureIsLegal(pos: Position, ep: number): boolean {
  // a capturing pawn stands beside the pushed pawn: one rank behind the ep square from the mover's side
  const rank = rankOf(ep) + (pos.turn === 'r' ? -1 : 1)
  for (const df of [-1, 1]) {
    const file = fileOf(ep) + df
    if (!onBoard(file, rank)) continue
    const from = sq(file, rank)
    const p = pos.board[from]
    if (p?.color === pos.turn && p.type === 'p' && legalMoves(pos, from).some((m) => m.to === ep)) return true
  }
  return false
}

export function positionKey(pos: Position): string {
  const ep = pos.enPassant != null && epCaptureIsLegal(pos, pos.enPassant) ? pos.enPassant : null
  const [placement, turn, castling, epField] = toFEN({ ...pos, enPassant: ep }).split(' ')
  return `${placement} ${turn} ${castling} ${epField}`
}
