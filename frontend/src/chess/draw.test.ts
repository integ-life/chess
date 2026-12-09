import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from './fen'
import { applyMove } from './movegen'
import { moveFromICCS } from './notation'
import { drawReason, isFiftyMove, isInsufficientMaterial, isThreefold, positionKey } from './draw'
import { lineStatus, resultFromLine } from './gameEnd'
import type { Position } from './types'

function line(fen: string, uci: string[]): Position[] {
  const out = [fromFEN(fen)]
  for (const u of uci) out.push(applyMove(out[out.length - 1], moveFromICCS(u)))
  return out
}

const SHUFFLE = ['g1f3', 'g8f6', 'f3g1', 'f6g8']

describe('insufficient material', () => {
  const draw = (fen: string) => isInsufficientMaterial(fromFEN(fen))
  it('K v K, K+B v K, K+N v K are draws', () => {
    expect(draw('4k3/8/8/8/8/8/8/4K3 w - - 0 1')).toBe(true)
    expect(draw('4k3/8/8/8/8/8/8/2B1K3 w - - 0 1')).toBe(true)
    expect(draw('4k3/8/8/8/8/8/8/1N2K3 b - - 0 1')).toBe(true)
    expect(draw('4k3/8/8/8/8/8/8/1n2K3 w - - 0 1')).toBe(true)
  })
  it('bishops all on one square colour are a draw, whichever side owns them', () => {
    expect(draw('4k3/8/8/8/8/8/8/2B1Kb2 w - - 0 1')).toBe(false) // c1 dark, f1 light
    expect(draw('4k3/8/8/8/8/8/8/2B1K1b1 w - - 0 1')).toBe(true) // c1 and g1 both dark
    expect(draw('4k3/8/8/8/8/2b5/8/B3K3 w - - 0 1')).toBe(true) // a1 and c3 both dark
    expect(draw('4k3/8/8/8/8/1b6/8/B3K3 w - - 0 1')).toBe(false) // a1 dark, b3 light
  })
  it('K+N+N v K, K+N v K+N, K+B v K+N and anything with a pawn, rook or queen play on', () => {
    expect(draw('4k3/8/8/8/8/8/8/1NN1K3 w - - 0 1')).toBe(false)
    expect(draw('4k3/8/8/8/8/8/8/1Nn1K3 w - - 0 1')).toBe(false)
    expect(draw('4k3/8/8/8/8/8/8/1Bn1K3 w - - 0 1')).toBe(false)
    expect(draw('4k3/8/8/8/8/8/P7/4K3 w - - 0 1')).toBe(false)
    expect(draw('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')).toBe(false)
    expect(draw('4k3/8/8/8/8/8/8/3QK3 w - - 0 1')).toBe(false)
    expect(draw(START_FEN)).toBe(false)
  })
})

describe('fifty-move rule', () => {
  it('needs 100 half-moves without a capture or pawn move', () => {
    expect(isFiftyMove(fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 99 80'))).toBe(false)
    expect(isFiftyMove(fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 100 80'))).toBe(true)
  })
  it('the move that reaches 100 ends the game; a capture or pawn move resets the clock', () => {
    const l = line('4k3/8/8/8/8/8/8/R3K3 w - - 99 80', ['a1a2'])
    expect(drawReason(l)).toBe('fifty-move')
    expect(drawReason(line('4k3/8/8/8/8/8/P7/R3K3 w - - 99 80', ['a2a3']))).toBeNull()
  })
  it('checkmate on the 100th half-move stands', () => {
    const l = line('k7/8/1K6/8/8/8/8/7R w - - 99 80', ['h1h8'])
    expect(lineStatus(l)).toBe('checkmate')
    expect(drawReason(l)).toBeNull()
    expect(resultFromLine(l)).toBe('1-0')
  })
})

describe('threefold repetition', () => {
  it('the start position after two knight shuffles is the third occurrence', () => {
    const twice = line(START_FEN, SHUFFLE)
    expect(isThreefold(twice)).toBe(false)
    const thrice = line(START_FEN, [...SHUFFLE, ...SHUFFLE])
    expect(isThreefold(thrice)).toBe(true)
    expect(drawReason(thrice)).toBe('threefold')
    expect(lineStatus(thrice)).toBe('threefold')
    expect(resultFromLine(thrice)).toBe('1/2-1/2')
  })
  it('undo reopens the game: the line one ply shorter is ongoing', () => {
    const thrice = line(START_FEN, [...SHUFFLE, ...SHUFFLE])
    expect(lineStatus(thrice.slice(0, -1))).toBe('ongoing')
  })
  it('a repetition in the middle of the line does not end the game once play moves on', () => {
    const l = line(START_FEN, [...SHUFFLE, ...SHUFFLE, 'e2e4'])
    expect(drawReason(l)).toBeNull()
  })
  it('lost castling rights make the "same" placement a different position', () => {
    // the rooks go h1-h2-h1 and a8-b8-a8: the first return has the start placement but not the start rights
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPP1/R3K2R w KQkq - 0 1'
    const l = line(fen, ['h1h2', 'a8b8', 'h2h1', 'b8a8', 'h1h2', 'a8b8', 'h2h1', 'b8a8'])
    // positions 4 and 8 match (both without K and without q); position 0 still had K and q
    expect(isThreefold(l)).toBe(false)
    const more = line(fen, ['h1h2', 'a8b8', 'h2h1', 'b8a8', 'h1h2', 'a8b8', 'h2h1', 'b8a8', 'h1h2', 'a8b8', 'h2h1', 'b8a8'])
    expect(isThreefold(more)).toBe(true)
  })
  it('an en-passant square counts only when the capture is legal', () => {
    // after e2e4 with no black pawn on d4/f4 the ep square is irrelevant
    const a = applyMove(fromFEN(START_FEN), moveFromICCS('e2e4'))
    expect(positionKey(a)).toBe(positionKey(fromFEN('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')))
    // with a black pawn on d4 the capture d4xe3 exists, so the ep square is part of the key
    const b = fromFEN('4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1')
    expect(positionKey(b)).not.toBe(positionKey(fromFEN('4k3/8/8/8/3pP3/8/8/4K3 b - - 0 1')))
  })
  it('the side to move is part of the position', () => {
    expect(positionKey(fromFEN(START_FEN))).not.toBe(positionKey(fromFEN(START_FEN.replace(' w ', ' b '))))
  })
})

describe('drawReason order', () => {
  it('stalemate is not a drawReason (gameStatus covers it) and bare kings beat repetition', () => {
    expect(drawReason([fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')])).toBeNull()
    expect(lineStatus([fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')])).toBe('stalemate')
    expect(drawReason(line('4k3/8/8/8/8/8/3q4/4K3 w - - 0 1', ['e1d2']))).toBe('insufficient-material')
  })
  it('the start position is ongoing', () => {
    expect(drawReason([fromFEN(START_FEN)])).toBeNull()
    expect(resultFromLine([fromFEN(START_FEN)])).toBe('*')
  })
})
