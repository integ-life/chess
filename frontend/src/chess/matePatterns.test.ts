import { describe, expect, it } from 'vitest'
import { PUZZLES } from '../landing/puzzles'
import { START_FEN, fromFEN, toFEN } from './fen'
import { applyMove, findKing, gameStatus, inCheck } from './movegen'
import { moveFromICCS } from './notation'
import { isLegal } from './position'
import { MATE_PATTERNS, classifyGameMate, classifyMate, matchAllMates, type MatePatternId, type MatePatternMatch } from './matePatterns'
import type { Move, Piece, Position } from './types'
import { fileOf, onBoard, rankOf, sq } from './types'

// A fixture is a real checkmate: either a FEN before the mating move + that move, or a move list from
// the start (for the opening mates, whose definition depends on the opening position).
// "W:" fixtures reproduce the archetype diagram of that pattern on Wikipedia's "Checkmate pattern" page.
// variants: true = also mirrored, colour-swapped and both; 'colour' = colour-swapped only (patterns tied to the e-file king).
interface Fixture { name: string; fen?: string; uci?: string; moves?: string; expect: MatePatternId | null; not?: MatePatternId; variants?: boolean | 'colour' }

const POSITIVE: Fixture[] = [
  { name: "Fool's mate 1.f3 e5 2.g4 Qh4#", moves: 'f2f3 e7e5 g2g4 d8h4', expect: 'fools' },
  { name: "Fool's mate, White mates: 1.e4 g5 2.d4 f6 3.Qh5#", moves: 'e2e4 g7g5 d2d4 f7f6 d1h5', expect: 'fools' },
  { name: "Scholar's mate 4.Qxf7#", moves: 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7', expect: 'scholars' },
  { name: "Scholar's mate (landing puzzle 4)", fen: PUZZLES[3].fen, uci: 'h5f7', expect: 'scholars' },
  { name: "Scholar's mate by Black ...Qxf2#", moves: 'e2e4 e7e5 a2a3 f8c5 b1c3 d8h4 d2d3 h4f2', expect: 'scholars' },
  { name: "W: Légal's mate 7.Nd5#", moves: 'e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 g7g6 f3e5 g4d1 c4f7 e8e7 c3d5', expect: 'legal' },
  { name: 'Smothered mate (landing puzzle 5) Nf7#', fen: PUZZLES[4].fen, uci: 'g5f7', expect: 'smothered', variants: true },
  { name: 'Smothered mate Nf2# against a castled white king', fen: '6k1/8/8/8/4n3/8/6PP/6RK b - - 0 1', uci: 'e4f2', expect: 'smothered', variants: true },
  { name: 'W: Arabian mate Rh7#', fen: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', uci: 'b7h7', expect: 'arabian', variants: true },
  { name: "W: Anastasia's mate Rh5#", fen: '8/4N1pk/8/3R4/8/8/8/6K1 w - - 0 1', uci: 'd5h5', expect: 'anastasia', variants: true },
  { name: 'W: Hook mate Re8# (Nf6, Pe5 vs Ke7, f7)', fen: 'R7/4kp2/5N2/4P3/8/8/8/7K w - - 0 1', uci: 'a8e8', expect: 'hook', variants: true },
  { name: "W: Morphy's mate Bf6#", fen: '3B3k/7p/8/8/8/8/8/6RK w - - 0 1', uci: 'd8f6', expect: 'morphy', variants: true },
  { name: "Pillsbury's mate Rg3# (bishop on the long diagonal)", fen: '5rk1/5p1p/8/8/8/R7/1B6/6K1 w - - 0 1', uci: 'a3g3', expect: 'pillsbury', variants: true },
  { name: "W: Pillsbury's mate Rg1# (Bf6)", fen: '5rk1/5p1p/5B2/8/8/8/7K/R7 w - - 0 1', uci: 'a1g1', expect: 'pillsbury', variants: true },
  { name: 'W: Opera mate Rd8#', fen: '4kb2/5p2/8/6B1/8/8/8/3R2K1 w - - 0 1', uci: 'd1d8', expect: 'opera', variants: 'colour' },
  { name: 'Arabian mate with the rook on g8: Rg8#', fen: '7k/8/5N2/8/8/8/8/K5R1 w - - 0 1', uci: 'g1g8', expect: 'arabian', variants: true },
  { name: "Pillsbury's mate with the king on the h-file: Ra7#", fen: '8/7k/6pp/8/2B5/8/1B6/R3K3 w - - 0 1', uci: 'a1a7', expect: 'pillsbury', variants: true },
  { name: 'Epaulette mate with the king on the h-file: Qf5#', fen: '8/8/7r/7k/7r/8/2Q5/K7 w - - 0 1', uci: 'c2f5', expect: 'epaulette', variants: true },
  { name: "W: Boden's mate Ba6#", fen: '2kr4/3p4/8/8/5B2/8/4B3/6K1 w - - 0 1', uci: 'e2a6', expect: 'boden', variants: true },
  { name: 'Double bishop mate Bb2#', fen: '7k/7p/8/3B4/8/8/8/2B3K1 w - - 0 1', uci: 'c1b2', expect: 'double-bishop', variants: true },
  { name: 'W: Double bishop mate Bc3#', fen: '7k/7p/8/3B4/8/8/8/4B1K1 w - - 0 1', uci: 'e1c3', expect: 'double-bishop', variants: true },
  { name: "Damiano's mate Qh7#", fen: '5rk1/8/6P1/8/8/8/8/6KQ w - - 0 1', uci: 'h1h7', expect: 'damiano', variants: true },
  { name: "W: Damiano's mate Qh7# (pawn g7)", fen: '5rk1/6p1/6P1/8/8/8/8/6KQ w - - 0 1', uci: 'h1h7', expect: 'damiano', variants: true },
  { name: "Lolli's mate Qg7#", fen: '6k1/5p1p/5P1Q/8/8/8/8/6K1 w - - 0 1', uci: 'h6g7', expect: 'lolli', variants: true },
  { name: "W: Lolli's mate Qg7# (pawn g6)", fen: '6k1/5p2/5PpQ/8/8/8/8/6K1 w - - 0 1', uci: 'h6g7', expect: 'lolli', variants: true },
  { name: 'Epaulette mate Qe6#', fen: '3rkr2/8/8/8/8/7Q/8/6K1 w - - 0 1', uci: 'h3e6', expect: 'epaulette', variants: true },
  { name: 'W: Epaulette mate Qg6# (Polgár No. 193)', fen: '5rkr/8/8/8/8/8/8/1Q4K1 w - - 0 1', uci: 'b1g6', expect: 'epaulette', variants: true },
  { name: "Swallow's tail mate Qe6# (pawn support)", fen: '3r1r2/4k3/8/3P4/8/7Q/8/6K1 w - - 0 1', uci: 'h3e6', expect: 'swallows-tail', variants: true },
  { name: "W: Swallow's tail mate Qe6# (Ra6)", fen: '3r1r2/4k3/R7/8/8/7Q/8/6K1 w - - 0 1', uci: 'h3e6', expect: 'swallows-tail', variants: true },
  { name: 'Dovetail mate Qd6#', fen: '2b5/1pk5/8/4P3/8/8/8/3Q2K1 w - - 0 1', uci: 'd1d6', expect: 'dovetail', variants: true },
  { name: 'W: Dovetail mate Qh2# (Cozio)', fen: '8/8/7Q/8/6p1/5qk1/8/6K1 w - - 0 1', uci: 'h6h2', expect: 'dovetail', variants: true },
  { name: 'Ladder mate, two rooks (landing puzzle 2) Rb8#', fen: PUZZLES[1].fen, uci: 'b1b8', expect: 'ladder', variants: true },
  { name: 'W: Ladder mate, two rooks Ra8#', fen: '6k1/1R6/8/8/8/8/8/R5K1 w - - 0 1', uci: 'a1a8', expect: 'ladder', variants: true },
  { name: 'Ladder mate on the h-file: Rh7# with Rg1, rook guarded by a bishop', fen: '7k/1R6/8/8/8/8/8/1B4RK w - - 0 1', uci: 'b7h7', expect: 'ladder', variants: true },
  { name: 'W: Ladder mate, queen and rook Qb8#', fen: '7k/R7/8/8/8/8/8/1Q4K1 w - - 0 1', uci: 'b1b8', expect: 'queen-ladder', variants: true },
  { name: 'W: Back-rank mate (landing puzzle 1) Ra8#', fen: PUZZLES[0].fen, uci: 'a1a8', expect: 'back-rank', variants: true },
  { name: 'Back-rank mate in the corner Re8#', fen: '7k/6pp/8/8/8/8/8/4R1K1 w - - 0 1', uci: 'e1e8', expect: 'back-rank', variants: true },
  { name: 'Corridor mate on the h-file Rh1#', fen: '8/8/6p1/6pk/6p1/K7/8/R7 w - - 0 1', uci: 'a1h1', expect: 'corridor', variants: true },
  { name: 'King and queen mate Qb8#', fen: '7k/8/6K1/8/8/1Q6/8/8 w - - 0 1', uci: 'b3b8', expect: 'kq-mate', variants: true },
  { name: 'King and queen mate, kiss Qg7#', fen: '7k/8/5K2/8/8/8/6Q1/8 w - - 0 1', uci: 'g2g7', expect: 'kq-mate', variants: true },
  { name: 'King and rook box mate Ra8#', fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', uci: 'a1a8', expect: 'kr-box', variants: true },
]

// Near misses: real checkmates with one defining element changed. `not` is the pattern they imitate.
const NEGATIVE: Fixture[] = [
  { name: "Fool's-mate diagonal but a defender pawn was lost", fen: 'rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', uci: 'd8h4', not: 'fools', expect: null },
  { name: "Spare-tempo Fool's mate 1.f3 e5 2.a3 a6 3.g4 Qh4#: narrow definition says no", moves: 'f2f3 e7e5 a2a3 a7a6 g2g4 d8h4', not: 'fools', expect: null },
  { name: 'Qxf7# supported by a knight, not the bishop', moves: 'e2e4 e7e5 d1h5 a7a6 g1h3 a6a5 h3g5 a8a6 h5f7', not: 'scholars', expect: null },
  { name: 'Légal geometry but White still has the queen', moves: 'e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 g7g6 f3e5 g4h5 c4f7 e8e7 c3d5', not: 'legal', expect: null },
  { name: 'Knight mate with h7 covered by a bishop, not smothered', fen: '6rk/6p1/8/6N1/8/3B4/8/6K1 w - - 0 1', uci: 'g5f7', not: 'smothered', expect: null, variants: true },
  { name: 'Corner rook mate guarded by a bishop, not a knight', fen: '7k/1R6/8/8/8/8/8/1B4RK w - - 0 1', uci: 'b7h7', not: 'arabian', expect: 'ladder', variants: true },
  { name: 'Anastasia shape but g7 is covered, not blocked by an own pawn', fen: '8/4N2k/8/3R4/8/8/1B6/6K1 w - - 0 1', uci: 'd5h5', not: 'anastasia', expect: null, variants: true },
  { name: 'Hook shape but the knight is two squares from the king', fen: '1R3bk1/5p1p/4N3/3P4/8/8/8/6K1 w - - 0 1', uci: 'b8f8', not: 'hook', expect: null, variants: true },
  { name: 'Hook shape but the knight is guarded by a bishop, not a pawn', fen: 'R7/4kp2/5N2/2P5/7B/8/8/7K w - - 0 1', uci: 'a8e8', not: 'hook', expect: null, variants: true },
  { name: 'Morphy shape but g8 is covered by a queen, not a rook', fen: '3B3k/7p/8/8/8/8/8/6QK w - - 0 1', uci: 'd8f6', not: 'morphy', expect: null, variants: true },
  { name: 'Double-bishop shape but g8 is covered by a rook: Morphy', fen: '7k/7p/8/8/8/8/8/2B3RK w - - 0 1', uci: 'c1b2', not: 'double-bishop', expect: 'morphy', variants: true },
  { name: 'Pillsbury shape but the corner is covered by a queen', fen: '5rk1/5p1p/8/8/8/R7/1Q6/6K1 w - - 0 1', uci: 'a3g3', not: 'pillsbury', expect: 'corridor', variants: true },
  { name: 'Opera shape but the rook is guarded by a knight', fen: '4kb2/5p2/2N5/8/8/8/8/3R2K1 w - - 0 1', uci: 'd1d8', not: 'opera', expect: null, variants: true },
  // Wikipedia patterns we do not name, placed next to the ones we do: all must stay unnamed (null)
  { name: "W: Mayet's mate Rh8# (corner rook guarded from the long diagonal)", fen: '6k1/5p2/8/8/8/8/1B6/K6R w - - 0 1', uci: 'h1h8', not: 'opera', expect: null, variants: true },
  { name: 'W: Kill box mate Ra6#', fen: '8/8/7R/k7/2Q5/8/8/7K w - - 0 1', uci: 'h6a6', not: 'queen-ladder', expect: null, variants: true },
  { name: "W: Vuković's mate Re7#", fen: '4k3/R7/4NK2/8/8/8/8/8 w - - 0 1', uci: 'a7e7', not: 'hook', expect: null, variants: true },
  { name: "W: Anderssen's mate Rh8#", fen: '6k1/6P1/5K2/8/8/8/8/7R w - - 0 1', uci: 'h1h8', not: 'back-rank', expect: null, variants: true },
  { name: "W: Greco's mate Qh5#", fen: '7k/6p1/8/8/2B5/8/4Q3/K7 w - - 0 1', uci: 'e2h5', not: 'anastasia', expect: null, variants: true },
  { name: 'W: Blind swine mate Rbg7#', fen: '5rk1/1R5R/8/8/8/8/8/K7 w - - 0 1', uci: 'b7g7', not: 'ladder', expect: null, variants: true },
  { name: 'W: Triangle mate Qd6#', fen: '3R4/4kp2/8/8/8/8/8/3Q2K1 w - - 0 1', uci: 'd1d6', not: 'dovetail', expect: null, variants: true },
  { name: "W: Max Lange's mate Qg8#", fen: '4Q3/5Bpk/7p/8/8/8/8/K7 w - - 0 1', uci: 'e8g8', not: 'dovetail', expect: null, variants: true },
  { name: "W: Réti's mate Bd8#", fen: '1nb5/1pk5/2p5/6B1/8/8/8/3R2K1 w - - 0 1', uci: 'g5d8', not: 'double-bishop', expect: null, variants: true },
  { name: 'W: Suffocation mate Ne7#', fen: '5rk1/5p1p/8/3N4/8/2B5/8/K7 w - - 0 1', uci: 'd5e7', not: 'smothered', expect: null, variants: true },
  { name: 'W: Corner mate Nf7#', fen: '7k/7p/3N4/8/8/8/8/K5R1 w - - 0 1', uci: 'd6f7', not: 'smothered', expect: null, variants: true },
  { name: "W: Blackburne's mate Bh7#", fen: '5rk1/8/8/6N1/8/3B4/1B6/K7 w - - 0 1', uci: 'd3h7', not: 'double-bishop', expect: null, variants: true },
  { name: 'W: Balestra mate Be6#', fen: '6k1/8/7Q/8/6B1/8/8/K7 w - - 0 1', uci: 'g4e6', not: 'double-bishop', expect: null, variants: true },
  { name: "W: Damiano's bishop mate Qf7#", fen: '5k2/8/6B1/8/8/8/Q7/K7 w - - 0 1', uci: 'a2f7', not: 'lolli', expect: null, variants: true },
  { name: 'W: Double knight mate Nc7#', fen: 'k1n5/pp1N4/4N3/8/8/8/8/K7 w - - 0 1', uci: 'e6c7', not: 'smothered', expect: null, variants: true },
  { name: 'Boden shape but b8 is covered by a rook', fen: '2kr4/2pp4/8/8/8/8/4B3/1R4K1 w - - 0 1', uci: 'e2a6', not: 'boden', expect: null, variants: true },
  { name: "Damiano shape but the queen is guarded by a bishop", fen: '5rk1/8/8/8/8/3B4/8/6KQ w - - 0 1', uci: 'h1h7', not: 'damiano', expect: null, variants: true },
  { name: 'Qxg7# guarded by a bishop (landing puzzle 3), not Lolli', fen: PUZZLES[2].fen, uci: 'g4g7', not: 'lolli', expect: null, variants: true },
  { name: 'Epaulette shape but one side is covered, not blocked', fen: '3rk3/8/8/2B5/8/7Q/8/6K1 w - - 0 1', uci: 'h3e6', not: 'epaulette', expect: null, variants: true },
  { name: "Swallow's tail shape but d8 is covered, not blocked", fen: '5r2/4k3/1B6/3P4/8/7Q/8/6K1 w - - 0 1', uci: 'h3e6', not: 'swallows-tail', expect: null, variants: true },
  { name: 'Dovetail shape but c8 is covered, not blocked', fen: '8/1pk1N3/8/4P3/8/8/8/3Q2K1 w - - 0 1', uci: 'd1d6', not: 'dovetail', expect: null, variants: true },
  { name: 'Edge rook mate where the king, not a second rook, covers the next rank', fen: '7k/8/6K1/8/8/8/8/R3N3 w - - 0 1', uci: 'a1a8', not: 'ladder', expect: null, variants: true },
  { name: 'Edge queen mate where the king, not a rook, covers the next rank', fen: '7k/8/6K1/8/8/8/8/1Q2N3 w - - 0 1', uci: 'b1b8', not: 'queen-ladder', expect: null, variants: true },
  { name: 'Back-rank shape with only one own pawn in front', fen: '7k/7p/8/5N2/8/8/8/R5K1 w - - 0 1', uci: 'a1a8', not: 'back-rank', expect: null, variants: true },
  { name: 'Back-rank shape but f7 is covered by a knight, not blocked', fen: '6k1/6pp/3N4/8/8/8/8/R5K1 w - - 0 1', uci: 'a1a8', not: 'back-rank', expect: null, variants: true },
  { name: 'Corridor shape but two side squares are only covered', fen: '8/8/6p1/7k/4N3/K7/5N2/R7 w - - 0 1', uci: 'a1h1', not: 'corridor', expect: null, variants: true },
  { name: 'King and queen mate but the defender still has a pawn', fen: '7k/p7/6K1/8/8/1Q6/8/8 w - - 0 1', uci: 'b3b8', not: 'kq-mate', expect: null, variants: true },
]

// ---- variants: mirror files, and swap colours (flip ranks) ----
type Xform = (s: number) => number
const mirror: Xform = (s) => sq(7 - fileOf(s), rankOf(s))
const flip: Xform = (s) => sq(fileOf(s), 7 - rankOf(s))

function transform(pos: Position, f: Xform, swapColors: boolean): Position {
  const board: (Piece | null)[] = new Array(64).fill(null)
  pos.board.forEach((p, s) => { if (p) board[f(s)] = swapColors ? { ...p, color: p.color === 'r' ? 'b' : 'r' } : p })
  return { board, turn: swapColors ? (pos.turn === 'r' ? 'b' : 'r') : pos.turn, castling: '', enPassant: pos.enPassant == null ? null : f(pos.enPassant), halfmove: 0, fullmove: 1 }
}
const xMove = (m: Move, f: Xform): Move => ({ ...m, from: f(m.from), to: f(m.to) })

interface Case { label: string; before: Position; move: Move; ply?: number }

function cases(fx: Fixture): Case[] {
  if (fx.moves) {
    const moves = fx.moves.split(' ').map(moveFromICCS)
    let pos = fromFEN(START_FEN)
    for (const m of moves.slice(0, -1)) { expect(isLegal(pos, m)).toBe(true); pos = applyMove(pos, m) }
    return [{ label: fx.name, before: pos, move: moves[moves.length - 1], ply: moves.length }]
  }
  const before = fromFEN(fx.fen!), move = moveFromICCS(fx.uci!)
  const out: Case[] = [{ label: fx.name, before, move }]
  if (fx.variants) {
    out.push({ label: `${fx.name} [colours swapped]`, before: transform(before, flip, true), move: xMove(move, flip) })
  }
  if (fx.variants === true) {
    out.push({ label: `${fx.name} [mirrored]`, before: transform(before, mirror, false), move: xMove(move, mirror) })
    const both: Xform = (s) => flip(mirror(s))
    out.push({ label: `${fx.name} [both]`, before: transform(before, both, true), move: xMove(move, both) })
  }
  return out
}

function run(c: Case) {
  expect(isLegal(c.before, c.move), `${c.label}: legal move in ${toFEN(c.before)}`).toBe(true)
  const after = applyMove(c.before, c.move)
  expect(gameStatus(after), `${c.label}: is checkmate`).toBe('checkmate')
  return { after, hit: classifyMate(c.before, c.move, after, { ply: c.ply }), all: matchAllMates(c.before, c.move, after, { ply: c.ply }) }
}

/** Contract check for the drawing data, using the repo's movegen as the referee. */
function checkDrawing(label: string, after: Position, m: MatePatternMatch) {
  const defender = after.turn
  const king = findKing(after.board, defender)
  expect(m.king, label).toBe(king)
  expect(m.pieces.length, label).toBeLessThanOrEqual(5)
  expect(m.pieces[0].role, label).toBe('checker')
  expect(m.lines[0], label).toMatchObject({ kind: 'check', to: king })
  for (const p of m.pieces) expect(after.board[p.square]?.color, `${label}: piece on ${p.square}`).not.toBe(defender)
  // escapes = exactly the on-board neighbours of the king
  const nbrs: number[] = []
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if ((df || dr) && onBoard(fileOf(king) + df, rankOf(king) + dr)) nbrs.push(sq(fileOf(king) + df, rankOf(king) + dr))
  }
  expect(m.escapes.map((e) => e.square).sort((a, b) => a - b), label).toEqual(nbrs.sort((a, b) => a - b))
  for (const e of m.escapes) {
    if (e.reason === 'own') { expect(after.board[e.square]?.color, `${label}: own ${e.square}`).toBe(defender); continue }
    // the king standing on that square would be in check (movegen referee)
    const moved = after.board.slice(); moved[king] = null; moved[e.square] = { color: defender, type: 'k' }
    expect(inCheck({ ...after, board: moved }, defender), `${label}: ${e.reason} ${e.square}`).toBe(true)
    if (e.reason === 'guarded') {
      // and `by` alone (all other attacking men removed) still attacks it
      expect(e.by, label).toBeDefined()
      const alone = moved.map((p, s) => (p && p.color !== defender && s !== e.by ? null : p))
      expect(inCheck({ ...after, board: alone }, defender), `${label}: guarded ${e.square} by ${e.by}`).toBe(true)
    }
    if (e.reason === 'line') {
      expect(m.pieces.some((p) => p.role === 'checker' && ['r', 'e', 'a'].includes(after.board[p.square]!.type)), label).toBe(true)
    }
  }
  for (const l of m.lines.filter((x) => x.kind === 'control')) {
    expect(m.escapes.some((e) => e.square === l.to && e.by === l.from), `${label}: control line ${l.from}->${l.to}`).toBe(true)
  }
}

describe('mate patterns: positive fixtures', () => {
  for (const fx of POSITIVE) {
    for (const c of cases(fx)) {
      it(c.label, () => {
        const { hit, after } = run(c)
        expect(hit?.id ?? null).toBe(fx.expect)
        checkDrawing(c.label, after, hit!)
      })
    }
  }
})

describe('mate patterns: near-miss negatives (real mates, one element changed)', () => {
  for (const fx of NEGATIVE) {
    for (const c of cases(fx)) {
      it(c.label, () => {
        const { hit, all, after } = run(c)
        expect(all).not.toContain(fx.not)
        expect(hit?.id ?? null).toBe(fx.expect)
        if (hit) checkDrawing(c.label, after, hit)
      })
    }
  }
})

describe('mate patterns: table, coverage and overlaps', () => {
  it('every pattern has names, a short blurb, a well-formed lesson link when present, and positive + negative fixtures', () => {
    const han = (s: string) => (s.match(/\p{Script=Han}/gu) ?? []).length
    for (const [id, info] of Object.entries(MATE_PATTERNS) as [MatePatternId, (typeof MATE_PATTERNS)[MatePatternId]][]) {
      expect(info.nameZh && info.nameEn, id).toBeTruthy()
      expect(han(info.blurbZh), `${id} blurbZh`).toBeLessThanOrEqual(40)
      expect(info.blurbEn.length, `${id} blurbEn`).toBeLessThanOrEqual(110)
      if (info.lessonId !== undefined) expect(info.lessonId, id).toMatch(/^[a-z][a-z-]*$/) // resolved against course/mates.ts in mates.test.ts
      expect(POSITIVE.some((f) => f.expect === id), `positive ${id}`).toBe(true)
      if (id !== 'kr-box') expect(NEGATIVE.some((f) => f.not === id), `negative ${id}`).toBe(true) // its material rule is shared with kq-mate
    }
  })

  it('records every overlap between predicates explicitly', () => {
    // pattern -> other predicates that also hold on its positive fixtures (priority order resolves them)
    const allowed: Partial<Record<MatePatternId, MatePatternId[]>> = {
      pillsbury: ['corridor'],
    }
    const seen: Record<string, Set<string>> = {}
    for (const fx of POSITIVE) {
      for (const c of cases(fx)) {
        const { all } = run(c)
        expect(all[0], c.label).toBe(fx.expect)
        for (const id of all.slice(1)) (seen[fx.expect!] ??= new Set()).add(id)
      }
    }
    const actual = Object.fromEntries(Object.entries(seen).map(([id, set]) => [id, [...set].sort()]))
    expect(actual).toEqual(allowed)
  })

  it('returns null for a non-mate or a move that does not lead to the given position', () => {
    const start = fromFEN(START_FEN)
    const e4 = moveFromICCS('e2e4')
    expect(classifyMate(start, e4, applyMove(start, e4))).toBeNull()
    const before = fromFEN(PUZZLES[4].fen), mate = moveFromICCS('g5f7')
    expect(classifyMate(before, moveFromICCS('g5e6'), applyMove(before, mate))).toBeNull()
    const stalemate = fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
    expect(classifyMate(stalemate, e4, stalemate)).toBeNull()
  })

  it('Légal without ply: the archetype is named, the same mate shifted off e7 is not', () => {
    const moves = 'e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 g7g6 f3e5 g4d1 c4f7 e8e7 c3d5'.split(' ').map(moveFromICCS)
    let before = fromFEN(START_FEN)
    for (const m of moves.slice(0, -1)) before = applyMove(before, m)
    const last = moves[moves.length - 1]
    expect(classifyMate(before, last, applyMove(before, last))?.id).toBe('legal')
    const mirrored = transform(before, mirror, false), mm = xMove(last, mirror)
    const after = applyMove(mirrored, mm)
    expect(gameStatus(after)).toBe('checkmate')
    expect(matchAllMates(mirrored, mm, after)).not.toContain('legal')
  })

  it('opening mates respect the ply limit when given', () => {
    const moves = 'f2f3 e7e5 g2g4 d8h4'.split(' ').map(moveFromICCS)
    const positions = [fromFEN(START_FEN)]
    for (const m of moves) positions.push(applyMove(positions[positions.length - 1], m))
    expect(classifyGameMate(positions, moves)?.id).toBe('fools')
    expect(classifyMate(positions[3], moves[3], positions[4], { ply: 40 })).toBeNull()
  })
})
