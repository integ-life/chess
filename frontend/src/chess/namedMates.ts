// Named checkmate patterns, detected with strict geometric predicates on the final position.
// A wrong name is worse than none on a learning site: every predicate is the NARROWEST common
// definition (noted per pattern), and anything that does not match returns null, so the UI shows
// plain 将死 / Checkmate. Input must be a verified checkmate (checked again here).
//
// Board conventions follow ./types: color 'r' = White, 'b' = Black; piece codes a = queen,
// e = bishop, h = knight; square = rank * 8 + file with rank 0 = rank 1.
import { START_FEN, fromFEN } from './fen'
import { applyMove, findKing, gameStatus } from './movegen'
import type { Color, Move, Piece, PieceType, Position, Square } from './types'
import { fileOf, onBoard, opposite, rankOf, sq } from './types'

export type NamedMateId =
  | 'fools-mate' | 'scholars-mate' | 'legals-mate' | 'smothered' | 'arabian' | 'anastasia' | 'hook'
  | 'morphy' | 'pillsbury' | 'opera' | 'boden' | 'double-bishop' | 'damiano' | 'lolli' | 'epaulette'
  | 'swallows-tail' | 'dovetail' | 'ladder' | 'back-rank' | 'corridor' | 'kq-mate' | 'kr-box'

export interface NamedMate {
  id: NamedMateId
  nameZh: string
  nameEn: string
  descZh: string
  descEn: string
  /** Attacking pieces that make the pattern (checker first). */
  attackerSquares: Square[]
  /** The mated king first, then the squares that define the pattern (own blockers, covered flights). */
  keySquares: Square[]
  /** Arrows for the animation: checker -> king first, then supporters -> what they guard. */
  lines: [Square, Square][]
  /** Lesson that teaches this pattern, when the course has one (none yet: see MATE_LESSON_IDS). */
  lessonId?: string
}

export interface NamedMateOptions {
  /** Half-moves played including the mating move. Opening mates (Fool's, Scholar's, Légal) use it when given. */
  ply?: number
}

type Hit = Pick<NamedMate, 'attackerSquares' | 'keySquares' | 'lines'> & Partial<Pick<NamedMate, 'nameZh' | 'nameEn'>>

interface Nbr { df: number; dr: number; s: Square | null; state: 'off' | 'own' | 'empty' | 'enemy'; coverers: Square[] }

interface Ctx {
  before: Position
  move: Move
  board: (Piece | null)[]
  /** board with the mated king removed (lines through the king's square count as covered) */
  open: (Piece | null)[]
  attacker: Color
  defender: Color
  king: Square
  kf: number
  kr: number
  /** direction from the defender's back rank toward the centre (+1 for White, -1 for Black) */
  fwd: number
  checkers: Square[]
  nbrs: Nbr[]
  ply?: number
}

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const
const KNIGHT = [[1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]] as const

/** Squares of `by` pieces attacking `target` on `board` (pseudo-attacks, pins ignored as in mate geometry). */
export function attackersOf(board: (Piece | null)[], target: Square, by: Color): Square[] {
  const out: Square[] = []
  const tf = fileOf(target), tr = rankOf(target)
  const pawnRank = tr - (by === 'r' ? 1 : -1)
  for (const df of [-1, 1]) {
    const f = tf + df
    if (onBoard(f, pawnRank)) { const p = board[sq(f, pawnRank)]; if (p?.color === by && p.type === 'p') out.push(sq(f, pawnRank)) }
  }
  for (const [df, dr] of KNIGHT) {
    const f = tf + df, r = tr + dr
    if (onBoard(f, r)) { const p = board[sq(f, r)]; if (p?.color === by && p.type === 'h') out.push(sq(f, r)) }
  }
  for (const [df, dr] of [...ORTHO, ...DIAG]) {
    const diag = df !== 0 && dr !== 0
    for (let f = tf + df, r = tr + dr, step = 1; onBoard(f, r); f += df, r += dr, step++) {
      const p = board[sq(f, r)]
      if (!p) continue
      if (p.color === by) {
        if (p.type === 'a' || (p.type === 'r' && !diag) || (p.type === 'e' && diag) || (p.type === 'k' && step === 1)) out.push(sq(f, r))
      }
      break
    }
  }
  return out
}

const cheb = (a: Square, b: Square) => Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)))
const isCorner = (s: Square) => (fileOf(s) === 0 || fileOf(s) === 7) && (rankOf(s) === 0 || rankOf(s) === 7)
const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0)
const at = (f: number, r: number): Square | null => (onBoard(f, r) ? sq(f, r) : null)
const knightHits = (from: Square, to: Square) => {
  const df = Math.abs(fileOf(from) - fileOf(to)), dr = Math.abs(rankOf(from) - rankOf(to))
  return (df === 1 && dr === 2) || (df === 2 && dr === 1)
}

function buildCtx(before: Position, move: Move, after: Position, ply?: number): Ctx | null {
  if (gameStatus(after) !== 'checkmate') return null
  let replay: Position
  try { replay = applyMove(before, move) } catch { return null }
  if (replay.board.some((p, i) => (p?.color ?? null) !== (after.board[i]?.color ?? null) || (p?.type ?? null) !== (after.board[i]?.type ?? null))) return null
  const defender = after.turn, attacker = opposite(defender)
  const board = after.board
  const king = findKing(board, defender)
  const open = board.slice(); open[king] = null
  const kf = fileOf(king), kr = rankOf(king)
  const nbrs: Nbr[] = []
  for (const [df, dr] of [...ORTHO, ...DIAG]) {
    const s = at(kf + df, kr + dr)
    if (s === null) { nbrs.push({ df, dr, s, state: 'off', coverers: [] }); continue }
    const p = board[s]
    const state = !p ? 'empty' : p.color === defender ? 'own' : 'enemy'
    nbrs.push({ df, dr, s, state, coverers: state === 'own' ? [] : attackersOf(open, s, attacker) })
  }
  return {
    before, move, board, open, attacker, defender, king, kf, kr,
    fwd: defender === 'r' ? 1 : -1,
    checkers: attackersOf(board, king, attacker),
    nbrs, ply,
  }
}

// ---- small helpers over the context ----
const typeAt = (c: Ctx, s: Square | null) => (s === null ? undefined : c.board[s]?.type)
const isOwn = (c: Ctx, s: Square | null) => s !== null && c.board[s]?.color === c.defender
const isMine = (c: Ctx, s: Square | null, type?: PieceType) => s !== null && c.board[s]?.color === c.attacker && (!type || c.board[s]!.type === type)
const relRank = (c: Ctx, s: Square) => (c.defender === 'r' ? rankOf(s) : 7 - rankOf(s))
const backRank = (c: Ctx) => (c.defender === 'r' ? 0 : 7)
const protectors = (c: Ctx, s: Square) => attackersOf(c.open, s, c.attacker)
const ownNbrs = (c: Ctx) => c.nbrs.filter((n) => n.state === 'own').map((n) => n.s!)
const singleChecker = (c: Ctx, ...types: PieceType[]) => (c.checkers.length === 1 && types.includes(typeAt(c, c.checkers[0])!) ? c.checkers[0] : null)
/** unit direction from the king to s if s is on a straight line (rank, file or diagonal), else null */
function lineDir(c: Ctx, s: Square): [number, number] | null {
  const df = fileOf(s) - c.kf, dr = rankOf(s) - c.kr
  if (df === 0 && dr === 0) return null
  if (df !== 0 && dr !== 0 && Math.abs(df) !== Math.abs(dr)) return null
  return [sign(df), sign(dr)]
}
/** For a king on an edge: inward unit vectors u (the square K - u is off the board). */
function inwardDirs(c: Ctx): [number, number][] {
  const out: [number, number][] = []
  if (c.kf === 0) out.push([1, 0]); if (c.kf === 7) out.push([-1, 0])
  if (c.kr === 0) out.push([0, 1]); if (c.kr === 7) out.push([0, -1])
  return out
}
const checkLine = (c: Ctx, from: Square): [Square, Square] => [from, c.king]

// ---- patterns, in priority order (first match wins) ----

// Fool's mate (二步杀): the fastest mate. Queen on h4 (h5 against Black) hits the king on its home
// square along the diagonal opened by the defender's own f- and g-pawn advances. Narrow form: the
// defender still has all 16 men, only the f- and g-pawns have moved, and the ply (if given) is <= 8.
function foolsMate(c: Ctx): Hit | null {
  const q = singleChecker(c, 'a')
  if (q === null || c.move.to !== q) return null
  if (c.ply !== undefined && c.ply > 8) return null
  const home = backRank(c)
  if (c.king !== sq(4, home) || q !== sq(7, home + 3 * c.fwd)) return null
  const start = fromFEN(START_FEN).board
  let count = 0
  for (let s = 0; s < 64; s++) if (c.board[s]?.color === c.defender) count++
  if (count !== 16) return null
  const pawnHome = home + c.fwd
  for (let s = 0; s < 64; s++) {
    const p = start[s]
    if (!p || p.color !== c.defender) continue
    if (p.type === 'p' && (fileOf(s) === 5 || fileOf(s) === 6) && rankOf(s) === pawnHome) continue
    if (c.board[s]?.color !== c.defender || c.board[s]!.type !== p.type) return null
  }
  const advanced: Square[] = []
  for (const file of [5, 6]) {
    const s = [sq(file, pawnHome + c.fwd), sq(file, pawnHome + 2 * c.fwd)].find((x) => c.board[x]?.color === c.defender && c.board[x]!.type === 'p')
    if (s === undefined) return null
    advanced.push(s)
  }
  return { attackerSquares: [q], keySquares: [c.king, ...advanced], lines: [checkLine(c, q)] }
}

// Scholar's mate (四步杀): Qxf7# (Qxf2# against White) supported by a bishop on the a2-g8 diagonal
// (c4), the king still on e8. Narrow form: capture of the f-pawn on its home square, defender king and
// queen on their home squares, at least 7 defender pawns before the capture, ply (if given) <= 16.
function scholarsMate(c: Ctx): Hit | null {
  const q = singleChecker(c, 'a')
  if (q === null || c.move.to !== q) return null
  if (c.ply !== undefined && c.ply > 16) return null
  const home = backRank(c)
  if (q !== sq(5, home + c.fwd) || c.king !== sq(4, home)) return null
  const captured = c.before.board[q]
  if (captured?.color !== c.defender || captured.type !== 'p') return null
  if (!(c.board[sq(3, home)]?.color === c.defender && c.board[sq(3, home)]!.type === 'a')) return null
  if (c.before.board.filter((p) => p?.color === c.defender && p.type === 'p').length < 7) return null
  const bishop = protectors(c, q).find((s) => typeAt(c, s) === 'e' && fileOf(s) < 5 && sign(rankOf(s) - rankOf(q)) === c.fwd && fileOf(q) - fileOf(s) === Math.abs(rankOf(s) - rankOf(q)))
  if (bishop === undefined) return null
  return { attackerSquares: [q, bishop], keySquares: [c.king, q], lines: [checkLine(c, q), [bishop, q]] }
}

// Légal's mate: the queen-sacrifice trap finished by three minor pieces (B + N + N); the bishop sits
// next to the king. Narrow form: a knight gives mate, every attacker piece that checks or guards a
// flight square is exactly {B, N, N}, the attacker has no queen left, ply (if given) <= 20.
function legalsMate(c: Ctx): Hit | null {
  if (typeAt(c, c.move.to) !== 'h' || !c.checkers.includes(c.move.to)) return null
  if (c.ply !== undefined && c.ply > 20) return null
  if (c.board.some((p) => p?.color === c.attacker && p.type === 'a')) return null
  const involved = new Set<Square>(c.checkers)
  for (const n of c.nbrs) for (const s of n.coverers) involved.add(s)
  const types = [...involved].map((s) => typeAt(c, s)).sort().join('')
  if (types !== 'ehh') return null
  const bishop = [...involved].find((s) => typeAt(c, s) === 'e')!
  if (cheb(bishop, c.king) !== 1) return null
  const knights = [...involved].filter((s) => typeAt(c, s) === 'h')
  return { attackerSquares: [c.move.to, ...knights.filter((s) => s !== c.move.to), bishop], keySquares: [c.king, bishop], lines: [checkLine(c, c.move.to)] }
}

// Smothered mate (闷杀): a knight checks a king whose every neighbouring square holds its own men.
function smothered(c: Ctx): Hit | null {
  const n = singleChecker(c, 'h')
  if (n === null) return null
  if (!c.nbrs.every((x) => x.state === 'off' || x.state === 'own')) return null
  return { attackerSquares: [n], keySquares: [c.king, ...ownNbrs(c)], lines: [checkLine(c, n)] }
}

// Arabian mate: king in a corner, rook checks from the orthogonally adjacent square, a knight guards
// the rook AND the other orthogonal neighbour (Rh7 + Nf6 vs Kh8).
function arabian(c: Ctx): Hit | null {
  if (!isCorner(c.king)) return null
  const r = singleChecker(c, 'r')
  if (r === null || cheb(r, c.king) !== 1 || (fileOf(r) !== c.kf && rankOf(r) !== c.kr)) return null
  const other = c.nbrs.find((x) => x.s !== null && x.s !== r && (x.df === 0 || x.dr === 0))!.s!
  const knight = protectors(c, r).find((s) => typeAt(c, s) === 'h' && knightHits(s, other))
  if (knight === undefined) return null
  return { attackerSquares: [r, knight], keySquares: [c.king, r, other], lines: [checkLine(c, r), [knight, r], [knight, other]] }
}

// Anastasia's mate: king on the a/h-file (not a corner), boxed by its own man on the inward
// neighbour of the same rank; a rook or queen checks along the edge file and a knight covers both
// inward diagonal squares (Ne7 + Rh5 vs Kh7, pawn g7).
function anastasia(c: Ctx): Hit | null {
  if ((c.kf !== 0 && c.kf !== 7) || c.kr === 0 || c.kr === 7) return null
  const ch = singleChecker(c, 'r', 'a')
  if (ch === null || fileOf(ch) !== c.kf) return null
  const fi = c.kf === 0 ? 1 : 6
  if (!isOwn(c, sq(fi, c.kr))) return null
  const up = sq(fi, c.kr + 1), down = sq(fi, c.kr - 1)
  const knight = c.board.findIndex((p, s) => p?.color === c.attacker && p.type === 'h' && knightHits(s, up) && knightHits(s, down))
  if (knight < 0) return null
  return { attackerSquares: [ch, knight], keySquares: [c.king, sq(fi, c.kr), up, down], lines: [checkLine(c, ch), [knight, up], [knight, down]] }
}

// Hook mate: rook checks from an orthogonally adjacent square, guarded by a knight that is itself
// guarded by a pawn, and one of the king's own pawns blocks a flight square. (Corner = Arabian.)
function hook(c: Ctx): Hit | null {
  if (isCorner(c.king)) return null
  const r = singleChecker(c, 'r')
  if (r === null || cheb(r, c.king) !== 1 || (fileOf(r) !== c.kf && rankOf(r) !== c.kr)) return null
  for (const n of protectors(c, r)) {
    if (typeAt(c, n) !== 'h') continue
    const pawn = protectors(c, n).find((s) => typeAt(c, s) === 'p')
    if (pawn === undefined) continue
    const ownPawns = c.nbrs.filter((x) => x.state === 'own' && typeAt(c, x.s) === 'p').map((x) => x.s!)
    if (!ownPawns.length) return null
    return { attackerSquares: [r, n, pawn], keySquares: [c.king, ...ownPawns], lines: [checkLine(c, r), [n, r], [pawn, n]] }
  }
  return null
}

// Morphy's mate: king in a corner, a bishop checks along the long diagonal; of the two orthogonal
// neighbours one holds the king's own man and the other is covered by a rook (Bf6 + Rg1 vs Kh8, h7).
function morphy(c: Ctx): Hit | null {
  if (!isCorner(c.king)) return null
  const b = singleChecker(c, 'e')
  if (b === null) return null
  const orth = c.nbrs.filter((x) => x.s !== null && (x.df === 0 || x.dr === 0))
  if (orth.length !== 2) return null
  for (const [own, free] of [[orth[0], orth[1]], [orth[1], orth[0]]]) {
    if (own.state !== 'own' || free.state === 'own') continue
    const rook = free.coverers.find((s) => typeAt(c, s) === 'r')
    if (rook !== undefined) return { attackerSquares: [b, rook], keySquares: [c.king, own.s!, free.s!], lines: [checkLine(c, b), [rook, free.s!]] }
  }
  return null
}

// Pillsbury's mate: king next to a corner on the edge (g8), a rook checks along the line through the
// king perpendicular to that edge (g-file), a bishop covers the corner (h8) and the king's own man
// holds the other square along the edge (f8).
function pillsbury(c: Ctx): Hit | null {
  const r = singleChecker(c, 'r')
  if (r === null) return null
  for (const [u0, u1] of inwardDirs(c)) {
    // along-edge directions are perpendicular to u
    for (const v of [[u1, u0], [-u1, -u0]] as const) {
      const corner = at(c.kf + v[0], c.kr + v[1])
      if (corner === null || !isCorner(corner)) continue
      const otherSide = at(c.kf - v[0], c.kr - v[1])
      const dir = lineDir(c, r)
      if (!dir || dir[0] !== u0 || dir[1] !== u1 || otherSide === null || !isOwn(c, otherSide)) continue
      const n = c.nbrs.find((x) => x.s === corner)!
      if (n.state === 'own') continue
      const bishop = n.coverers.find((s) => typeAt(c, s) === 'e')
      if (bishop !== undefined) return { attackerSquares: [r, bishop], keySquares: [c.king, corner, otherSide], lines: [checkLine(c, r), [bishop, corner]] }
    }
  }
  return null
}

// Opera mate (Morphy, Paris 1858, Rd8#): rook checks from the adjacent square on the king's back rank,
// guarded by a bishop.
function opera(c: Ctx): Hit | null {
  const r = singleChecker(c, 'r')
  if (r === null || c.kr !== backRank(c) || rankOf(r) !== c.kr || cheb(r, c.king) !== 1) return null
  const bishop = protectors(c, r).find((s) => typeAt(c, s) === 'e')
  if (bishop === undefined) return null
  return { attackerSquares: [r, bishop], keySquares: [c.king, r, ...ownNbrs(c)], lines: [checkLine(c, r), [bishop, r]] }
}

// Two-bishop mates. Every free flight square is covered by the two bishops only.
// Boden's mate: the bishops work on CROSSING (perpendicular) diagonals and at least two flight
// squares hold the king's own men. Double-bishop mate: the second bishop works on the ADJACENT
// PARALLEL diagonal (not the checking diagonal itself).
function bishopPair(c: Ctx, crossing: boolean): Hit | null {
  const b1 = singleChecker(c, 'e')
  if (b1 === null) return null
  const d1 = lineDir(c, b1)!
  const free = c.nbrs.filter((x) => x.state === 'empty' || x.state === 'enemy')
  for (let b2 = 0; b2 < 64; b2++) {
    if (b2 === b1 || !isMine(c, b2, 'e')) continue
    if (!free.every((x) => x.coverers.length > 0 && x.coverers.every((s) => s === b1 || s === b2))) continue
    const byB2 = free.filter((x) => x.coverers.includes(b2))
    if (!byB2.length) continue
    const ok = byB2.every((x) => {
      const d = [sign(fileOf(b2) - fileOf(x.s!)), sign(rankOf(b2) - rankOf(x.s!))]
      return crossing ? d[0] * d1[0] + d[1] * d1[1] === 0 : d[0] * d1[1] - d[1] * d1[0] === 0
    })
    if (!ok) continue
    if (!crossing && lineDir(c, b2) !== null && (() => { const d = lineDir(c, b2)!; return d[0] * d1[1] - d[1] * d1[0] === 0 })()) continue
    const own = ownNbrs(c)
    if (own.length < (crossing ? 2 : 1)) continue
    return { attackerSquares: [b1, b2], keySquares: [c.king, ...own], lines: [checkLine(c, b1), ...byB2.map((x) => [b2, x.s!] as [Square, Square])] }
  }
  return null
}
const boden = (c: Ctx) => bishopPair(c, true)
const doubleBishop = (c: Ctx) => bishopPair(c, false)

// Damiano's mate: king on its back rank (g8), the queen mates from the diagonally adjacent edge-file
// square (h7), guarded by a pawn standing on the king's file two ranks up (g6).
function damiano(c: Ctx): Hit | null {
  if (c.kr !== backRank(c)) return null
  const q = singleChecker(c, 'a')
  if (q === null || relRank(c, q) !== 1 || Math.abs(fileOf(q) - c.kf) !== 1 || (fileOf(q) !== 0 && fileOf(q) !== 7)) return null
  const pawn = sq(c.kf, c.kr + 2 * c.fwd)
  if (!isMine(c, pawn, 'p') || !protectors(c, q).includes(pawn)) return null
  return { attackerSquares: [q, pawn], keySquares: [c.king, ...ownNbrs(c)], lines: [checkLine(c, q), [pawn, q]] }
}

// Lolli's mate: king on its back rank (g8), the queen mates from the square directly in front (g7),
// guarded by a pawn on an adjacent file two ranks up (f6).
function lolli(c: Ctx): Hit | null {
  if (c.kr !== backRank(c)) return null
  const q = singleChecker(c, 'a')
  if (q !== sq(c.kf, c.kr + c.fwd)) return null
  const pawn = protectors(c, q).find((s) => typeAt(c, s) === 'p' && relRank(c, s) === 2)
  if (pawn === undefined) return null
  return { attackerSquares: [q, pawn], keySquares: [c.king, ...ownNbrs(c)], lines: [checkLine(c, q), [pawn, q]] }
}

// Epaulette mate (肩章杀): king on an edge with its own men on both sides along that edge (the
// "epaulettes"), the queen checks from two squares straight in front.
function epaulette(c: Ctx): Hit | null {
  const q = singleChecker(c, 'a')
  if (q === null) return null
  for (const [u0, u1] of inwardDirs(c)) {
    if (q !== at(c.kf + 2 * u0, c.kr + 2 * u1)) continue
    const left = at(c.kf + u1, c.kr + u0), right = at(c.kf - u1, c.kr - u0)
    if (isOwn(c, left) && isOwn(c, right)) return { attackerSquares: [q], keySquares: [c.king, left!, right!], lines: [checkLine(c, q)] }
  }
  return null
}

// Swallow's tail (Guéridon) mate: a guarded queen checks from an orthogonally adjacent square and
// the two squares diagonally behind the king (away from the queen) hold its own men.
function swallowsTail(c: Ctx): Hit | null {
  const q = singleChecker(c, 'a')
  if (q === null || cheb(q, c.king) !== 1) return null
  const [u0, u1] = lineDir(c, q)!
  if (u0 !== 0 && u1 !== 0) return null
  const a = at(c.kf - u0 + u1, c.kr - u1 + u0), b = at(c.kf - u0 - u1, c.kr - u1 - u0)
  if (!isOwn(c, a) || !isOwn(c, b)) return null
  const guard = protectors(c, q)
  if (!guard.length) return null
  return { attackerSquares: [q, guard[0]], keySquares: [c.king, a!, b!], lines: [checkLine(c, q), [guard[0], q]] }
}

// Dovetail mate: a guarded queen checks from a diagonally adjacent square and the two orthogonal
// squares on the far side of the king (the only ones the queen cannot reach) hold its own men.
function dovetail(c: Ctx): Hit | null {
  const q = singleChecker(c, 'a')
  if (q === null || cheb(q, c.king) !== 1) return null
  const [dx, dy] = lineDir(c, q)!
  if (dx === 0 || dy === 0) return null
  const a = at(c.kf - dx, c.kr), b = at(c.kf, c.kr - dy)
  if (!isOwn(c, a) || !isOwn(c, b)) return null
  const guard = protectors(c, q)
  if (!guard.length) return null
  return { attackerSquares: [q, guard[0]], keySquares: [c.king, a!, b!], lines: [checkLine(c, q), [guard[0], q]] }
}

// Ladder mate / rook roller (双车杀 with two rooks): king on an edge, one heavy piece checks along the
// edge line and a second rook or queen on the adjacent parallel line covers every inward square.
function ladder(c: Ctx): Hit | null {
  const ch = singleChecker(c, 'r', 'a')
  if (ch === null) return null
  for (const [u0, u1] of inwardDirs(c)) {
    const dir = lineDir(c, ch)
    if (!dir || dir[0] * u0 + dir[1] * u1 !== 0 || (dir[0] === 0 && dir[1] === 0)) continue // check must run along the edge
    if ((fileOf(ch) - c.kf) * u0 + (rankOf(ch) - c.kr) * u1 !== 0) continue
    const inward = c.nbrs.filter((x) => x.s !== null && x.df * u0 + x.dr * u1 === 1)
    for (let h = 0; h < 64; h++) {
      if (h === ch || !(isMine(c, h, 'r') || isMine(c, h, 'a'))) continue
      if ((fileOf(h) - c.kf) * u0 + (rankOf(h) - c.kr) * u1 !== 1) continue
      if (inward.every((x) => x.state !== 'own' && x.coverers.includes(h))) {
        const rooks = typeAt(c, ch) === 'r' && typeAt(c, h) === 'r'
        return { ...(rooks ? {} : { nameZh: '梯子杀', nameEn: 'Ladder Mate' }), attackerSquares: [ch, h], keySquares: [c.king, ...inward.map((x) => x.s!)], lines: [checkLine(c, ch), ...inward.map((x) => [h, x.s!] as [Square, Square])] }
      }
    }
  }
  return null
}

// Back-rank mate (底线杀): king on its own back rank, a rook or queen checks along that rank, and the
// king is shut in by its own men on the rank in front: every square in front is the king's own man or
// covered by another attacker, with at least two of them its own men.
function backRankMate(c: Ctx): Hit | null {
  if (c.kr !== backRank(c)) return null
  const ch = singleChecker(c, 'r', 'a')
  if (ch === null || rankOf(ch) !== c.kr) return null
  const front = c.nbrs.filter((x) => x.s !== null && x.dr === c.fwd)
  if (!front.every((x) => x.state === 'own' || x.coverers.some((s) => s !== ch))) return null
  const own = front.filter((x) => x.state === 'own').map((x) => x.s!)
  if (own.length < 2) return null
  return { attackerSquares: [ch], keySquares: [c.king, ...own], lines: [checkLine(c, ch)] }
}

// Corridor mate: a rook or queen checks from at least two squares away along a rank or file and the
// king's own men wall it into that line: every neighbour off the line is off the board or its own
// man, except at most one covered by another attacker, and at least two are its own men.
// (King on its own back rank with a check along that rank is the back-rank mate instead.)
function corridor(c: Ctx): Hit | null {
  const ch = singleChecker(c, 'r', 'a')
  if (ch === null || cheb(ch, c.king) < 2) return null
  const [w0, w1] = lineDir(c, ch)!
  if (w0 !== 0 && w1 !== 0) return null
  if (c.kr === backRank(c) && w1 === 0) return null
  const side = c.nbrs.filter((x) => !((x.df === w0 && x.dr === w1) || (x.df === -w0 && x.dr === -w1)))
  let covered = 0
  for (const x of side) {
    if (x.state === 'off' || x.state === 'own') continue
    if (x.coverers.some((s) => s !== ch)) covered++
    else return null
  }
  const own = side.filter((x) => x.state === 'own').map((x) => x.s!)
  if (covered > 1 || own.length < 2) return null
  return { attackerSquares: [ch], keySquares: [c.king, ...own], lines: [checkLine(c, ch)] }
}

function material(c: Ctx, color: Color): string {
  return c.board.filter((p) => p?.color === color).map((p) => p!.type).sort().join('')
}

// Basic mate: king and queen against the bare king.
function kqMate(c: Ctx): Hit | null {
  if (material(c, c.defender) !== 'k' || material(c, c.attacker) !== 'ak') return null
  const q = c.board.findIndex((p) => p?.color === c.attacker && p.type === 'a')
  const k = findKing(c.board, c.attacker)
  return { attackerSquares: [q, k], keySquares: [c.king], lines: [[q, c.king]] }
}

// Basic mate: king and rook against the bare king (the "box" closes on the edge).
function krBox(c: Ctx): Hit | null {
  if (material(c, c.defender) !== 'k' || material(c, c.attacker) !== 'kr') return null
  const r = c.board.findIndex((p) => p?.color === c.attacker && p.type === 'r')
  const k = findKing(c.board, c.attacker)
  return { attackerSquares: [r, k], keySquares: [c.king], lines: [[r, c.king]] }
}

interface PatternDef { id: NamedMateId; nameZh: string; nameEn: string; descZh: string; descEn: string; test: (c: Ctx) => Hit | null }

export const NAMED_MATE_PATTERNS: readonly PatternDef[] = [
  { id: 'fools-mate', nameZh: '二步杀', nameEn: "Fool's Mate", test: foolsMate,
    descZh: '最快的将死：自己推开 f、g 兵，后从斜线直接将死原位的王。', descEn: 'The fastest mate: the f- and g-pawns open the diagonal and the queen mates the king on its home square.' },
  { id: 'scholars-mate', nameZh: '四步杀', nameEn: "Scholar's Mate", test: scholarsMate,
    descZh: '后在象的保护下吃掉 f7（f2）兵将死，那是开局时只有王保护的弱点。', descEn: 'The queen takes on f7 (f2), protected by the bishop: the square only the king defends at the start.' },
  { id: 'legals-mate', nameZh: '列加尔杀', nameEn: "Légal's Mate", test: legalsMate,
    descZh: '弃后后用象和两匹马将死：三个轻子封住所有出路。', descEn: 'After giving up the queen, a bishop and two knights cover every escape and mate.' },
  { id: 'smothered', nameZh: '闷杀', nameEn: 'Smothered Mate', test: smothered,
    descZh: '王被自己的子团团围住，马一将就无路可走。', descEn: 'The king is hemmed in by its own pieces, so a single knight check is mate.' },
  { id: 'arabian', nameZh: '阿拉伯杀', nameEn: 'Arabian Mate', test: arabian,
    descZh: '王在角落，车贴身将军，马同时保护车并封住另一格。', descEn: 'King in the corner: the rook checks from next door, the knight guards the rook and the last square.' },
  { id: 'anastasia', nameZh: '阿纳斯塔西娅杀', nameEn: "Anastasia's Mate", test: anastasia,
    descZh: '王在边线被自己的兵挡住，马封住两侧，车或后沿边线将死。', descEn: 'The king is pinned to the edge by its own pawn; the knight covers both sides and the rook or queen mates along the file.' },
  { id: 'hook', nameZh: '钩形杀', nameEn: 'Hook Mate', test: hook,
    descZh: '车贴身将军，马保护车、兵保护马，王被自己的兵挡住退路。', descEn: 'Rook checks at close range, knight guards rook, pawn guards knight, and the king\'s own pawn blocks the escape.' },
  { id: 'morphy', nameZh: '莫菲杀', nameEn: "Morphy's Mate", test: morphy,
    descZh: '王在角落，象沿长斜线将军，车封住旁边的线。', descEn: 'King in the corner: the bishop checks along the long diagonal while a rook seals the adjacent file.' },
  { id: 'pillsbury', nameZh: '皮尔斯伯里杀', nameEn: "Pillsbury's Mate", test: pillsbury,
    descZh: '车沿直线将军，象控制角格，王被自己的子挡住另一侧。', descEn: 'The rook checks down the file, the bishop controls the corner and the king\'s own piece blocks the other side.' },
  { id: 'opera', nameZh: '歌剧院杀', nameEn: 'Opera Mate', test: opera,
    descZh: '车在底线贴身将军，象从远处保护它（莫菲 1858 年歌剧院对局）。', descEn: 'The rook mates on the back rank next to the king, protected by a bishop (Morphy, Paris Opera 1858).' },
  { id: 'boden', nameZh: '博登杀', nameEn: "Boden's Mate", test: boden,
    descZh: '两只象在交叉的斜线上配合，将死被自己的子堵住的王。', descEn: 'Two bishops on criss-crossing diagonals mate a king blocked by its own pieces.' },
  { id: 'double-bishop', nameZh: '双象杀', nameEn: 'Double Bishop Mate', test: doubleBishop,
    descZh: '两只象沿相邻的平行斜线配合，一个将军，一个封住退路。', descEn: 'Two bishops on adjacent parallel diagonals: one checks, the other cuts off the escape.' },
  { id: 'damiano', nameZh: '达米亚诺杀', nameEn: "Damiano's Mate", test: damiano,
    descZh: '兵在 g6 保护后，后在 h7 将死底线上的王。', descEn: 'A pawn on g6 protects the queen as it mates on h7.' },
  { id: 'lolli', nameZh: '洛利杀', nameEn: "Lolli's Mate", test: lolli,
    descZh: '兵在 f6 保护后，后冲到 g7 将死王。', descEn: 'With a pawn on f6 for support, the queen mates on g7.' },
  { id: 'epaulette', nameZh: '肩章杀', nameEn: 'Epaulette Mate', test: epaulette,
    descZh: '王两侧被自己的子像肩章一样堵住，后从正前方隔一格将死。', descEn: 'The king\'s own pieces sit on both sides like epaulettes; the queen mates from two squares in front.' },
  { id: 'swallows-tail', nameZh: '燕尾杀', nameEn: "Swallow's Tail Mate", test: swallowsTail,
    descZh: '受保护的后正面贴身将军，王身后两个斜角被自己的子堵住。', descEn: 'A protected queen checks face to face; the two squares diagonally behind the king are blocked by its own pieces.' },
  { id: 'dovetail', nameZh: '鸽尾杀', nameEn: 'Dovetail Mate', test: dovetail,
    descZh: '受保护的后从斜角贴身将军，后够不到的两格被王自己的子堵住。', descEn: 'A protected queen checks diagonally next to the king; the two squares it cannot reach are blocked by the king\'s own pieces.' },
  // name is 双车杀 / "Ladder Mate (Two Rooks)" for two rooks; the hit overrides it to 梯子杀 / "Ladder Mate" when a queen takes part
  { id: 'ladder', nameZh: '双车杀', nameEn: 'Ladder Mate (Two Rooks)', test: ladder,
    descZh: '两个重子在相邻的两条线上交替推进，一个将军，一个封线，把王逼死在边线。', descEn: 'Two heavy pieces on neighbouring lines: one checks along the edge, the other seals the next line.' },
  { id: 'back-rank', nameZh: '底线杀', nameEn: 'Back-Rank Mate', test: backRankMate,
    descZh: '王被自己的兵挡在底线，车或后沿底线将死。', descEn: 'The king is shut in on its back rank by its own pawns and a rook or queen mates along the rank.' },
  { id: 'corridor', nameZh: '走廊杀', nameEn: 'Corridor Mate', test: corridor,
    descZh: '王被自己的子夹在一条“走廊”里，车或后顺着走廊将死。', descEn: 'The king\'s own pieces wall it into a corridor and a rook or queen mates along it.' },
  { id: 'kq-mate', nameZh: '王后杀王', nameEn: 'King and Queen Mate', test: kqMate,
    descZh: '基本杀法：王和后配合，把单王逼到边线将死。', descEn: 'Basic mate: king and queen drive the lone king to the edge.' },
  { id: 'kr-box', nameZh: '王车杀王', nameEn: 'King and Rook Box Mate', test: krBox,
    descZh: '基本杀法：车把王关进越来越小的方框，王来帮忙，在边线将死。', descEn: 'Basic mate: the rook shrinks the box, the king helps, and the lone king is mated on the edge.' },
]

/**
 * Course lessons that teach a pattern. The chess course in src/course/ still holds the xiangqi
 * mate lessons from the fork (白脸将, 重炮 … on 9x10 boards), so no chess lesson exists yet.
 * Fill this map when chess mate lessons ship.
 */
export const MATE_LESSON_IDS: Partial<Record<NamedMateId, string>> = {}

function toResult(def: PatternDef, hit: Hit): NamedMate {
  const lessonId = MATE_LESSON_IDS[def.id]
  return { id: def.id, nameZh: def.nameZh, nameEn: def.nameEn, descZh: def.descZh, descEn: def.descEn, ...hit, ...(lessonId ? { lessonId } : {}) }
}

/** The named pattern of a checkmate, or null (show plain 将死 / Checkmate). */
export function classifyNamedMate(before: Position, move: Move, after: Position, opts: NamedMateOptions = {}): NamedMate | null {
  const c = buildCtx(before, move, after, opts.ply)
  if (!c) return null
  for (const def of NAMED_MATE_PATTERNS) {
    const hit = def.test(c)
    if (hit) return toResult(def, hit)
  }
  return null
}

/** Every pattern whose predicate matches (for tests and debugging overlap). */
export function matchAllNamedMates(before: Position, move: Move, after: Position, opts: NamedMateOptions = {}): NamedMateId[] {
  const c = buildCtx(before, move, after, opts.ply)
  if (!c) return []
  return NAMED_MATE_PATTERNS.filter((def) => def.test(c) !== null).map((def) => def.id)
}

/** Convenience: classify the last move of a game given as positions + moves (positions[i+1] = positions[i] after moves[i]). */
export function classifyGameMate(positions: readonly Position[], moves: readonly Move[]): NamedMate | null {
  if (!moves.length || positions.length !== moves.length + 1) return null
  return classifyNamedMate(positions[moves.length - 1], moves[moves.length - 1], positions[moves.length], { ply: moves.length })
}
