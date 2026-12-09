// Pure board geometry for the move slide, the mate overlay and the pattern layer (design.md §1, §3.1, §4).
// Squares are the repo's own index (rank * 8 + file, rank 0 = rank 1); the SVG is 800 x 800 with
// 100-unit squares. Every overlay must use squareXY so flipped boards line up.
import type { Move, Piece, Position, Square } from '../../chess/types'
import { fileOf, rankOf, sq } from '../../chess/types'

/** Top-left corner of a square in the 800-unit board SVG. */
export function squareXY(s: Square, flipped = false): { x: number; y: number } {
  const col = flipped ? 7 - fileOf(s) : fileOf(s)
  const row = flipped ? rankOf(s) : 7 - rankOf(s)
  return { x: col * 100, y: row * 100 }
}

/** Centre of a square in board units. */
export function squareCenter(s: Square, flipped = false): { x: number; y: number } {
  const { x, y } = squareXY(s, flipped)
  return { x: x + 50, y: y + 50 }
}

export interface SlidePart {
  /** where the piece is now (the square it is drawn on) */
  square: Square
  /** where it slides in from */
  from: Square
}

export interface Slide {
  /** main mover first; castling adds the rook */
  parts: SlidePart[]
  /** piece that was taken, drawn as a fading ghost on `ghostSquare` (forward) */
  ghost: { piece: Piece; square: Square } | null
  /** forward: a pawn became `promotion`; the pawn glyph swaps on landing */
  promotedFrom: Piece | null
  reverse: boolean
  durationMs: number
}

const same = (a: Piece | null | undefined, b: Piece | null | undefined) =>
  !!a && !!b && a.color === b.color && a.type === b.type

/** clamp(140, 100 + 20 x distance, 240) ms, distance in squares (Chebyshev). */
export function slideDuration(from: Square, to: Square): number {
  const d = Math.max(Math.abs(fileOf(from) - fileOf(to)), Math.abs(rankOf(from) - rankOf(to)))
  return Math.min(240, Math.max(140, 100 + 20 * d))
}

function castleRook(m: Move, mover: Piece): { from: Square; to: Square } | null {
  if (mover.type !== 'k' || Math.abs(fileOf(m.to) - fileOf(m.from)) !== 2) return null
  const rank = rankOf(m.from)
  const kingSide = fileOf(m.to) === 6
  return { from: sq(kingSide ? 7 : 0, rank), to: sq(kingSide ? 5 : 3, rank) }
}

/**
 * The slide to play when the board goes from `prev` to `next`. Forward: `next` is `prev` plus
 * `nextLast`. Reverse (review, one step back): `next` is `prev` minus `prevLast`. Anything else
 * (a jump of several plies, a new game, the first render) returns null and renders instantly.
 */
export function deriveSlide(
  prev: Position | null, prevLast: Move | null | undefined,
  next: Position, nextLast: Move | null | undefined,
): Slide | null {
  if (!prev || prev === next) return null
  if (nextLast) {
    const m = nextLast
    const mover = prev.board[m.from]
    const landed = next.board[m.to]
    const promoted = !!m.promotion && mover?.type === 'p' && landed?.type === m.promotion && landed.color === mover.color
    if (mover && !next.board[m.from] && (same(mover, landed) || promoted) && prev.turn !== next.turn && mover.color === prev.turn) {
      const parts: SlidePart[] = [{ square: m.to, from: m.from }]
      const rook = castleRook(m, mover)
      if (rook) {
        if (!same(prev.board[rook.from], next.board[rook.to])) return null
        parts.push({ square: rook.to, from: rook.from })
      }
      let ghost: Slide['ghost'] = null
      const taken = prev.board[m.to]
      if (taken) ghost = { piece: taken, square: m.to }
      else if (mover.type === 'p' && fileOf(m.from) !== fileOf(m.to)) {
        const epSq = sq(fileOf(m.to), rankOf(m.from))
        const epPawn = prev.board[epSq]
        if (epPawn && epPawn.type === 'p' && !next.board[epSq]) ghost = { piece: epPawn, square: epSq }
      }
      // the rest of the board must be unchanged, otherwise this is not one ply
      const touched = new Set<Square>([m.from, m.to, ...(rook ? [rook.from, rook.to] : []), ...(ghost ? [ghost.square] : [])])
      for (let s = 0; s < 64; s++) {
        if (touched.has(s)) continue
        const a = prev.board[s], b = next.board[s]
        if ((a || b) && !same(a, b)) return null
      }
      return { parts, ghost, promotedFrom: promoted ? mover : null, reverse: false, durationMs: slideDuration(m.from, m.to) }
    }
  }
  if (prevLast) {
    // one step back: the piece on prevLast.to returns to prevLast.from
    const m = prevLast
    const was = prev.board[m.to]
    const back = next.board[m.from]
    const unpromoted = !!m.promotion && was?.type === m.promotion && back?.type === 'p' && back.color === was.color
    if (was && back && (same(was, back) || unpromoted) && next.turn !== prev.turn && back.color === next.turn) {
      const parts: SlidePart[] = [{ square: m.from, from: m.to }]
      const rook = castleRook({ from: m.from, to: m.to }, back)
      if (rook) parts.push({ square: rook.from, from: rook.to })
      const touched = new Set<Square>([m.from, m.to, ...(rook ? [rook.from, rook.to] : [])])
      if (back.type === 'p' && fileOf(m.from) !== fileOf(m.to)) touched.add(sq(fileOf(m.to), rankOf(m.from)))
      for (let s = 0; s < 64; s++) {
        if (touched.has(s)) continue
        const a = prev.board[s], b = next.board[s]
        if ((a || b) && !same(a, b)) return null
      }
      return { parts, ghost: null, promotedFrom: null, reverse: true, durationMs: slideDuration(m.from, m.to) }
    }
  }
  return null
}

/**
 * Centre y of the CHECKMATE plate (design §3.1): a band centred on a rank boundary. Try the board
 * centre, then step outwards one rank at a time, away from the mated king first; take the first band
 * (half height `half`) that covers no square of the net. Falls back to the centre.
 */
export function platePlacement(king: Square, net: readonly Square[], flipped = false, half = 62): number {
  const kingY = squareXY(king, flipped).y
  const rows = [...new Set([king, ...net])].map((s) => squareXY(s, flipped).y)
  const dir = kingY < 400 ? 1 : -1
  const tries = [400, 400 + dir * 100, 400 - dir * 100, 400 + dir * 200, 400 - dir * 200, 400 + dir * 300, 400 - dir * 300]
  return tries.find((y) => rows.every((ry) => ry + 100 <= y - half || ry >= y + half)) ?? 400
}

export const CJK = /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/

/** 56 units up to 9 characters, then scaled to stay within 78% of the board width; CJK at up to 72. */
export function plateFontSize(text: string): number {
  const n = [...text].length || 1
  if (CJK.test(text)) return Math.round(Math.min(72, 624 / (n * 1.3)))
  return Math.round(Math.min(56, 624 / (n * 0.95)))
}
