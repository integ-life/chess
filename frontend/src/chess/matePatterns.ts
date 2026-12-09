// Named checkmate patterns, detected with strict geometric predicates on the final position.
// Contract: /tmp/agent-tasks/xq-mate-openings/design.md §0.2 B and §4.3.
// A wrong name is worse than none on a learning site: every predicate is the NARROWEST common
// definition (noted per pattern, checked against Wikipedia "Checkmate pattern" archetypes and the
// lichess puzzle tagger where it has one), and anything that does not match returns null, so the UI
// shows plain 将死 / Checkmate. Input must be a verified checkmate (checked again here).
//
// Board conventions follow ./types: color 'r' = White, 'b' = Black; piece codes a = queen,
// e = bishop, h = knight; square = rank * 8 + file with rank 0 = rank 1.
import { START_FEN, fromFEN } from './fen'
import { applyMove, findKing, gameStatus } from './movegen'
import type { Color, Move, Piece, PieceType, Position, Square } from './types'
import { fileOf, onBoard, opposite, rankOf, sq } from './types'

export type MatePatternId =
  | 'fools' | 'scholars' | 'legal' | 'smothered' | 'arabian' | 'anastasia' | 'hook'
  | 'morphy' | 'pillsbury' | 'opera' | 'boden' | 'double-bishop' | 'damiano' | 'lolli' | 'epaulette'
  | 'swallows-tail' | 'dovetail' | 'ladder' | 'queen-ladder' | 'back-rank' | 'corridor' | 'kq-mate' | 'kr-box'

export type MateRole = 'checker' | 'mount' | 'guard' | 'pinner' | 'general'

export interface MateLine {
  kind: 'check' | 'control' | 'face' | 'pin'
  from: Square
  /** check: the mated king. control: a flight square (or the guarded checker next to the king). */
  to: Square
  via?: Square
}

export interface MateEscape {
  /** an on-board square next to the mated king */
  square: Square
  /** line: on a checking line (incl. the square behind the king); guarded: covered by `by`; own: the mated side's own man */
  reason: 'line' | 'guarded' | 'own' | 'face'
  by?: Square
}

export interface MatePatternMatch {
  id: MatePatternId
  king: Square
  /** checker(s) first, then guards; at most 5 */
  pieces: { square: Square; role: MateRole }[]
  /** draw order: check lines first, then control lines */
  lines: MateLine[]
  /** every on-board neighbour of the king, each with the reason it is unavailable */
  escapes: MateEscape[]
}

export interface MateOptions {
  /** Half-moves played including the mating move. Opening mates (Fool's, Scholar's, Légal) use it when given. */
  ply?: number
}

/** internal predicate result: attacking pieces of the pattern (checker first); `id` overrides the pattern id */
interface Hit { attackerSquares: Square[]; keySquares: Square[]; lines: [Square, Square][]; id?: MatePatternId }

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

// Légal's mate: the queen-sacrifice trap finished by three minor pieces (B + N + N). Narrow form
// (Wikipedia archetype): the king on e7 (e2), the bishop on f7 (f2), a knight gives mate, every
// attacker piece that checks or guards a flight square is exactly {B, N, N}, the attacker has no
// queen left, ply (if given) <= 20.
function legalsMate(c: Ctx): Hit | null {
  if (typeAt(c, c.move.to) !== 'h' || !c.checkers.includes(c.move.to)) return null
  if (c.ply !== undefined && c.ply > 20) return null
  const home = backRank(c)
  if (c.king !== sq(4, home + c.fwd) || !isMine(c, sq(5, home + c.fwd), 'e')) return null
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

// Hook mate (Wikipedia archetype Re8 + Nf6 + Pe5 vs Ke7, pawn f7; lichess tagger): rook checks from
// an orthogonally adjacent square, guarded by a knight that stands NEXT TO the king and is itself
// guarded by a pawn which also covers one of the king's flight squares; one of the king's own pawns
// blocks a flight square. (Corner = Arabian.)
function hook(c: Ctx): Hit | null {
  if (isCorner(c.king)) return null
  const r = singleChecker(c, 'r')
  if (r === null || cheb(r, c.king) !== 1 || (fileOf(r) !== c.kf && rankOf(r) !== c.kr)) return null
  for (const n of protectors(c, r)) {
    if (typeAt(c, n) !== 'h' || cheb(n, c.king) !== 1) continue
    const pawn = protectors(c, n).find((s) => typeAt(c, s) === 'p' && c.nbrs.some((x) => x.coverers.includes(s) && x.s !== n))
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

// Opera mate (Morphy, Paris 1858, Rd8#): an UNCASTLED king (still on e1/e8) is mated by a rook on the
// adjacent back-rank square, guarded by a bishop. The corner version with the rook on h8 guarded from
// the long diagonal is Mayet's mate, which we do not name (null).
function opera(c: Ctx): Hit | null {
  const r = singleChecker(c, 'r')
  if (r === null || c.king !== sq(4, backRank(c)) || rankOf(r) !== c.kr || cheb(r, c.king) !== 1 || isCorner(r)) return null
  const bishop = protectors(c, r).find((s) => typeAt(c, s) === 'e')
  if (bishop === undefined) return null
  return { attackerSquares: [r, bishop], keySquares: [c.king, r, ...ownNbrs(c)], lines: [checkLine(c, r), [bishop, r]] }
}

// Two-bishop mates (lichess tagger rule): every attack on the king and on every neighbouring square,
// occupied or not, comes from the two bishops only.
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
    const onlyBishops = (target: Square) => attackersOf(c.open, target, c.attacker).every((s) => s === b1 || s === b2)
    if (!c.nbrs.every((x) => x.s === null || onlyBishops(x.s)) || !onlyBishops(c.king)) continue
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
        return { ...(rooks ? {} : { id: 'queen-ladder' as const }), attackerSquares: [ch, h], keySquares: [c.king, ...inward.map((x) => x.s!)], lines: [checkLine(c, ch), ...inward.map((x) => [h, x.s!] as [Square, Square])] }
      }
    }
  }
  return null
}

// Back-rank mate (底线杀), lichess tagger rule: king on its own back rank, a rook or queen checks
// along that rank, and EVERY square on the rank in front holds the king's own man, none of them
// attacked (the king is shut in purely by its own men).
function backRankMate(c: Ctx): Hit | null {
  if (c.kr !== backRank(c)) return null
  const ch = singleChecker(c, 'r', 'a')
  if (ch === null || rankOf(ch) !== c.kr) return null
  const front = c.nbrs.filter((x) => x.s !== null && x.dr === c.fwd)
  if (!front.every((x) => x.state === 'own' && attackersOf(c.open, x.s!, c.attacker).length === 0)) return null
  const own = front.map((x) => x.s!)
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

/** Predicates in priority order: the first match wins (more specific patterns first). */
const MATE_PATTERN_ORDER: readonly { id: MatePatternId; test: (c: Ctx) => Hit | null }[] = [
  { id: 'fools', test: foolsMate },
  { id: 'scholars', test: scholarsMate },
  { id: 'legal', test: legalsMate },
  { id: 'smothered', test: smothered },
  { id: 'arabian', test: arabian },
  { id: 'anastasia', test: anastasia },
  { id: 'hook', test: hook },
  { id: 'morphy', test: morphy },
  { id: 'pillsbury', test: pillsbury },
  { id: 'opera', test: opera },
  { id: 'boden', test: boden },
  { id: 'double-bishop', test: doubleBishop },
  { id: 'damiano', test: damiano },
  { id: 'lolli', test: lolli },
  { id: 'epaulette', test: epaulette },
  { id: 'swallows-tail', test: swallowsTail },
  { id: 'dovetail', test: dovetail },
  { id: 'ladder', test: ladder }, // returns id 'queen-ladder' when a queen is one of the two pieces
  { id: 'back-rank', test: backRankMate },
  { id: 'corridor', test: corridor },
  { id: 'kq-mate', test: kqMate },
  { id: 'kr-box', test: krBox },
]

export interface MatePatternInfo {
  nameZh: string; nameEn: string
  /** one sentence, <= 40 Han characters / <= 110 Latin characters */
  blurbZh: string; blurbEn: string
  /** optional, winner card only */
  quipZh?: string; quipEn?: string
  /** loser card quip (design: only Scholar's has one) */
  loserQuipZh?: string; loserQuipEn?: string
  /** Mates course lesson that teaches this pattern (course/mates.ts); absent when no lesson covers it. */
  lessonId?: string
}

/** Names and one-liners. Each blurb describes what the predicate actually checks. */
export const MATE_PATTERNS: Record<MatePatternId, MatePatternInfo> = {
  fools: { lessonId: 'scholars', nameZh: '二步杀', nameEn: "Fool's Mate",
    blurbZh: '自己推开 f、g 兵，后从斜线直接将死还在原位的王。', blurbEn: 'The f- and g-pawns open the diagonal to the king, and the queen mates on h4 (h5).',
    quipZh: '两步棋，不可能更快了。', quipEn: 'Two moves. No game can end sooner.' },
  scholars: { lessonId: 'scholars', nameZh: '四步杀', nameEn: "Scholar's Mate",
    blurbZh: '后在象的保护下吃掉 f7（f2）兵，王还没离开原位。', blurbEn: 'Queen and bishop meet on f7 (f2) before the defender has developed.',
    quipZh: '谁都会中一次这招。', quipEn: 'Four moves. Everyone falls for it once.',
    loserQuipZh: '谁都会中一次，这次轮到你了。', loserQuipEn: 'Everyone falls for it once. That was yours.' },
  legal: { lessonId: 'legal', nameZh: '莱加尔杀', nameEn: "Légal's Mate",
    blurbZh: '先弃掉后，再用两匹马和一只象把 e7（e2）的王将死。', blurbEn: 'A queen is given up, then two knights and a bishop mate the king on e7 (e2).' },
  smothered: { lessonId: 'smothered', nameZh: '闷杀', nameEn: 'Smothered Mate',
    blurbZh: '王四周全是自己的子，马一将军就无路可走。', blurbEn: 'A knight gives check and every square around the king is taken by its own pieces.' },
  arabian: { lessonId: 'arabian', nameZh: '阿拉伯杀', nameEn: 'Arabian Mate',
    blurbZh: '王在角落，车贴身将军，马保护车并封住最后一格。', blurbEn: 'Rook next to the cornered king, protected by a knight that also takes the last flight square.' },
  anastasia: { lessonId: 'anastasia', nameZh: '安娜斯塔西娅杀', nameEn: "Anastasia's Mate",
    blurbZh: '马封住王旁边的两格，车或后沿边线将死。', blurbEn: 'A knight takes the two flight squares next to the king, and a rook or queen mates on the edge file.' },
  hook: { lessonId: 'hook', nameZh: '钩形杀', nameEn: 'Hook Mate',
    blurbZh: '车贴身将军，马护车、兵护马，王被自己的兵挡住。', blurbEn: "Rook checks next to the king, knight guards rook, pawn guards knight; the king's own pawn blocks it." },
  morphy: { lessonId: 'morphy', nameZh: '莫菲杀', nameEn: "Morphy's Mate",
    blurbZh: '王在角落，象沿长斜线将军，车封住旁边的线。', blurbEn: 'King in the corner: the bishop checks on the long diagonal while a rook seals the next file.' },
  pillsbury: { lessonId: 'morphy', nameZh: '皮尔斯伯里杀', nameEn: "Pillsbury's Mate",
    blurbZh: '车沿直线将军，象控制角格，王被自己的子堵住另一侧。', blurbEn: "The rook checks down the file, a bishop holds the corner, the king's own piece blocks the other side." },
  opera: { lessonId: 'opera', nameZh: '歌剧院杀', nameEn: 'Opera Mate',
    blurbZh: '车在底线贴着王将军，象从远处保护它。', blurbEn: 'A rook mates next to the king on its back rank, protected from afar by a bishop.' },
  boden: { lessonId: 'boden', nameZh: '博登杀', nameEn: "Boden's Mate",
    blurbZh: '两只象在交叉的斜线上，将死被自己的子堵住的王。', blurbEn: 'Two bishops on crossing diagonals mate a king hemmed in by its own pieces.' },
  'double-bishop': { lessonId: 'boden', nameZh: '双象杀', nameEn: 'Double Bishop Mate',
    blurbZh: '两只象在相邻的平行斜线上，一个将军，一个封退路。', blurbEn: 'Two bishops on neighbouring parallel diagonals: one checks, the other cuts off the escape.' },
  damiano: { lessonId: 'damiano', nameZh: '达米亚诺杀', nameEn: "Damiano's Mate",
    blurbZh: '兵站在王的正前方第二格护住后，后从边线斜角贴身将死。', blurbEn: 'A pawn two squares in front of the king protects the queen as it mates from the edge file beside it.' },
  lolli: { lessonId: 'damiano', nameZh: '洛利杀', nameEn: "Lolli's Mate",
    blurbZh: '兵从斜后方护住后，后冲到王的正前方将死。', blurbEn: 'With a pawn diagonally behind it for support, the queen mates on the square right in front of the king.' },
  epaulette: { lessonId: 'epaulette', nameZh: '肩章杀', nameEn: 'Epaulette Mate',
    blurbZh: '王两侧被自己的子像肩章一样堵住，后从正前方将死。', blurbEn: "The king's own pieces stand on both sides of it like epaulettes, and the queen mates from the front." },
  'swallows-tail': { lessonId: 'dovetail', nameZh: '燕尾杀', nameEn: "Swallow's Tail Mate",
    blurbZh: '受保护的后正面贴身将军，王身后两个斜角被自己的子堵住。', blurbEn: "A protected queen checks face to face; the two squares diagonally behind the king hold its own men." },
  dovetail: { lessonId: 'dovetail', nameZh: '鸽尾杀', nameEn: 'Dovetail Mate',
    blurbZh: '受保护的后斜着贴身将军，后够不到的两格被王自己的子堵住。', blurbEn: "A protected queen checks from a diagonal; the two squares it can't reach hold the king's own men." },
  ladder: { lessonId: 'ladder', nameZh: '双车杀', nameEn: 'Ladder Mate (Two Rooks)',
    blurbZh: '两辆车在相邻两条线上，一个将军一个封线，把王逼死在边上。', blurbEn: 'Two rooks on neighbouring lines: one checks along the edge, the other seals the next line.' },
  'queen-ladder': { lessonId: 'ladder', nameZh: '梯子杀', nameEn: 'Ladder Mate',
    blurbZh: '后和另一个重子在相邻两条线上，一个将军一个封线，把王逼死在边上。', blurbEn: 'A queen and another heavy piece on neighbouring lines: one checks along the edge, one seals the next line.' },
  'back-rank': { lessonId: 'back-rank', nameZh: '底线杀', nameEn: 'Back-Rank Mate',
    blurbZh: '王被自己的兵挡在底线，车或后沿底线将死。', blurbEn: 'The king is walled in by its own pawns, and a rook or queen mates along the back rank.',
    quipEn: 'Players call the missing escape square "luft": air.' },
  corridor: { lessonId: 'back-rank', nameZh: '走廊杀', nameEn: 'Corridor Mate',
    blurbZh: '王被自己的子夹在一条走廊里，车或后顺着走廊将死。', blurbEn: "The king's own pieces wall it into a corridor and a rook or queen mates along it." },
  'kq-mate': { lessonId: 'kq-mate', nameZh: '王后杀王', nameEn: 'King and Queen Mate',
    blurbZh: '基本杀法：王和后配合，把单王逼到边上将死。', blurbEn: 'Basic mate: king and queen drive the lone king to the edge.' },
  'kr-box': { lessonId: 'kr-box', nameZh: '王车杀王', nameEn: 'King and Rook Box Mate',
    blurbZh: '基本杀法：车把王关进越来越小的方框，王来帮忙。', blurbEn: 'Basic mate: the rook shrinks the box, the king helps, and the lone king is mated on the edge.' },
}

const SLIDERS: readonly PieceType[] = ['r', 'e', 'a']

/** Every on-board neighbour of the king with the reason it is unavailable. Prefers pattern pieces as `by`. */
function escapesFor(c: Ctx, patternPieces: Square[]): MateEscape[] {
  const out: MateEscape[] = []
  for (const n of c.nbrs) {
    if (n.s === null) continue
    if (n.state === 'own') { out.push({ square: n.s, reason: 'own' }); continue }
    const onLine = c.checkers.some((ch) => {
      if (!SLIDERS.includes(typeAt(c, ch)!)) return false
      const d = lineDir(c, ch)
      if (!d) return false
      const behind = n.df === -d[0] && n.dr === -d[1]
      const between = n.df === d[0] && n.dr === d[1] && n.s !== ch
      return behind || between
    })
    if (onLine) { out.push({ square: n.s, reason: 'line' }); continue }
    const by = n.coverers.find((s) => patternPieces.includes(s) && !c.checkers.includes(s)) ?? n.coverers.find((s) => patternPieces.includes(s)) ?? n.coverers[0]
    out.push({ square: n.s, reason: 'guarded', by })
  }
  return out
}

function toMatch(c: Ctx, id: MatePatternId, hit: Hit): MatePatternMatch {
  const pieceSquares = [...new Set([...c.checkers, ...hit.attackerSquares])].slice(0, 5)
  const pieces = pieceSquares.map((square) => ({ square, role: (c.checkers.includes(square) ? 'checker' : 'guard') as MateRole }))
  const escapes = escapesFor(c, pieceSquares)
  const lines: MateLine[] = c.checkers.map((from) => ({ kind: 'check' as const, from, to: c.king }))
  for (const e of escapes) {
    if (e.reason === 'guarded' && e.by !== undefined && pieceSquares.includes(e.by) && !c.checkers.includes(e.by)) lines.push({ kind: 'control', from: e.by, to: e.square })
  }
  return { id, king: c.king, pieces, lines, escapes }
}

/** The named pattern of a checkmate, or null (show plain 将死 / Checkmate). */
export function classifyMate(before: Position, move: Move, after: Position, opts: MateOptions = {}): MatePatternMatch | null {
  const c = buildCtx(before, move, after, opts.ply)
  if (!c) return null
  for (const def of MATE_PATTERN_ORDER) {
    const hit = def.test(c)
    if (hit) return toMatch(c, hit.id ?? def.id, hit)
  }
  return null
}

/** Every pattern whose predicate matches (for tests and debugging overlap). */
export function matchAllMates(before: Position, move: Move, after: Position, opts: MateOptions = {}): MatePatternId[] {
  const c = buildCtx(before, move, after, opts.ply)
  if (!c) return []
  return MATE_PATTERN_ORDER.flatMap((def) => { const hit = def.test(c); return hit ? [hit.id ?? def.id] : [] })
}

/** Convenience: classify the last move of a game (positions[i+1] = positions[i] after moves[i]); passes ply = moves.length. */
export function classifyGameMate(positions: readonly Position[], moves: readonly Move[]): MatePatternMatch | null {
  if (!moves.length || positions.length !== moves.length + 1) return null
  return classifyMate(positions[moves.length - 1], moves[moves.length - 1], positions[moves.length], { ply: moves.length })
}
