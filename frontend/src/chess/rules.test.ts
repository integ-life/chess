// Chess rules of the kernel (replaces the xiangqi-era rules tests). Draw rules live in draw.test.ts.
import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN, toFEN } from './fen'
import { applyMove, gameStatus, inCheck, legalMoves } from './movegen'
import { isLegal, makeMove } from './position'
import { moveFromICCS, moveFromSAN, moveToICCS, moveToSAN } from './notation'

function movesFrom(fen: string, from: string): string[] {
  const pos = fromFEN(fen)
  return legalMoves(pos, moveFromICCS(from + from).from).map(moveToICCS).sort()
}

function play(fen: string, ...uci: string[]) {
  let pos = fromFEN(fen)
  for (const u of uci) {
    const m = moveFromICCS(u)
    expect(isLegal(pos, m), u).toBe(true)
    pos = makeMove(pos, m)
  }
  return pos
}

describe('fen', () => {
  it('round-trips the start position and a position with ep, clocks and partial castling', () => {
    expect(toFEN(fromFEN(START_FEN))).toBe(START_FEN)
    const fen = 'r3k2r/8/8/3pP3/8/8/8/R3K2R w Kq d6 7 31'
    expect(toFEN(fromFEN(fen))).toBe(fen)
    expect(fromFEN(fen).halfmove).toBe(7)
  })
  it('has 20 legal moves from the start', () => {
    expect(legalMoves(fromFEN(START_FEN))).toHaveLength(20)
  })
})

describe('piece moves', () => {
  it('knight jumps over pieces', () => {
    expect(movesFrom(START_FEN, 'g1')).toEqual(['g1f3', 'g1h3'])
  })
  it('bishop slides until blocked and captures the first enemy piece', () => {
    expect(movesFrom('4k3/8/8/8/3p4/8/1B6/4K3 w - - 0 1', 'b2')).toEqual(['b2a1', 'b2a3', 'b2c1', 'b2c3', 'b2d4'])
  })
  it('a pinned piece cannot leave the pin line', () => {
    expect(movesFrom('4r1k1/8/8/8/8/8/4N3/4K3 w - - 0 1', 'e2')).toEqual([])
  })
  it('pawn: double step only from the start rank, and not through a piece', () => {
    expect(movesFrom(START_FEN, 'e2')).toEqual(['e2e3', 'e2e4'])
    expect(movesFrom('4k3/8/8/8/8/4n3/4P3/4K3 w - - 0 1', 'e2')).toEqual([])
  })
})

describe('special moves', () => {
  it('castles both sides, moving the rook too', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
    expect(movesFrom(fen, 'e1')).toEqual(expect.arrayContaining(['e1g1', 'e1c1']))
    const after = play(fen, 'e1g1')
    expect(toFEN(after).split(' ')[0]).toBe('r3k2r/8/8/8/8/8/8/R4RK1')
    expect(after.castling).toBe('kq')
  })
  it('cannot castle out of, through or into check', () => {
    expect(movesFrom('4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).not.toEqual(expect.arrayContaining(['e1g1']))
    expect(movesFrom('5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).not.toContain('e1g1')
    expect(movesFrom('5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).toContain('e1c1')
    expect(movesFrom('3r2k1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).not.toContain('e1c1')
  })
  it('captures en passant only right after the double step', () => {
    const pos = play(START_FEN, 'e2e4', 'a7a6', 'e4e5', 'd7d5')
    expect(legalMoves(pos, moveFromICCS('e5e5').from).map(moveToICCS)).toContain('e5d6')
    const after = makeMove(pos, moveFromICCS('e5d6'))
    expect(toFEN(after).split(' ')[0]).toBe('rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR')
    const late = play(START_FEN, 'e2e4', 'a7a6', 'e4e5', 'd7d5', 'h2h3', 'h7h6')
    expect(legalMoves(late, moveFromICCS('e5e5').from).map(moveToICCS)).not.toContain('e5d6')
  })
  it('promotion offers queen, rook, bishop and knight, on a push and on a capture', () => {
    const fen = '1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1'
    expect(movesFrom(fen, 'a7')).toEqual(['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r', 'a7b8b', 'a7b8n', 'a7b8q', 'a7b8r'])
  })
  it('the chosen piece is placed: underpromotion to a knight gives check', () => {
    const pos = play('4k3/2P5/8/8/8/8/8/4K3 w - - 0 1', 'c7c8n')
    expect(pos.board[moveFromICCS('c8c8').from]).toEqual({ color: 'r', type: 'h' })
    expect(inCheck(pos, 'b')).toBe(false)
    const fork = play('8/2P1k3/8/8/8/8/8/4K3 w - - 0 1', 'c7c8n')
    expect(inCheck(fork, 'b')).toBe(true)
  })
  it('a black pawn promotes on the first rank', () => {
    expect(movesFrom('4k3/8/8/8/8/8/6p1/4K3 b - - 0 1', 'g2')).toEqual(['g2g1b', 'g2g1n', 'g2g1q', 'g2g1r'])
  })
})

describe('game status', () => {
  it("fool's mate is checkmate", () => {
    expect(gameStatus(play(START_FEN, 'f2f3', 'e7e5', 'g2g4', 'd8h4'))).toBe('checkmate')
  })
  it('stalemate: not in check and no legal move', () => {
    const pos = fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
    expect(inCheck(pos, 'b')).toBe(false)
    expect(gameStatus(pos)).toBe('stalemate')
  })
  it('underpromotion avoids stalemate where a queen would stalemate', () => {
    const before = fromFEN('8/k1P5/8/K7/8/8/8/8 w - - 0 1')
    expect(gameStatus(applyMove(before, moveFromICCS('c7c8q')))).toBe('stalemate')
    expect(gameStatus(applyMove(before, moveFromICCS('c7c8r')))).toBe('ongoing')
  })
})

describe('notation', () => {
  it('UCI round-trips every promotion piece as q/r/b/n (what online games send)', () => {
    for (const u of ['a7a8q', 'a7a8r', 'a7a8b', 'a7a8n', 'e2e4', 'e1g1']) expect(moveToICCS(moveFromICCS(u))).toBe(u)
    expect(moveFromICCS('a7a8n').promotion).toBe('h')
    expect(moveFromICCS('a7a8b').promotion).toBe('e')
  })
  it('SAN reads and writes underpromotions', () => {
    const pos = fromFEN('1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1')
    expect(moveToICCS(moveFromSAN(pos, 'a8=N'))).toBe('a7a8n')
    expect(moveToICCS(moveFromSAN(pos, 'axb8=R+'))).toBe('a7b8r')
    expect(moveToSAN(pos, moveFromICCS('a7b8q'))).toBe('axb8=Q+')
    expect(moveToSAN(pos, moveFromICCS('a7a8b'))).toBe('a8=B')
  })
})
