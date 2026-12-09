import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from './fen'
import { applyMove } from './movegen'
import { moveFromSAN, moveToSAN, sanTokens } from './san'
import { classifyGameEnd, classifyPosition, resultFromPosition } from './endReason'

const MATE = fromFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1') // black is mated
const STALEMATE = fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
const ONGOING = fromFEN(START_FEN)

describe('end reason classifier', () => {
  it('kernel: checkmate is a win, stalemate is a draw, otherwise ongoing', () => {
    expect(classifyPosition(MATE)).toEqual({ reason: 'checkmate', kind: 'checkmate', winner: 'r', result: '1-0' })
    expect(classifyPosition(STALEMATE)).toEqual({ reason: 'stalemate', kind: 'stalemate', winner: null, result: '1/2-1/2' })
    expect(classifyPosition(ONGOING)).toBeNull()
    expect(resultFromPosition(STALEMATE)).toBe('1/2-1/2')
    expect(resultFromPosition(MATE)).toBe('1-0')
    expect(resultFromPosition(ONGOING)).toBe('*')
  })

  it('stalemate stays a draw even when the server result claims a win (current backend bug)', () => {
    expect(classifyGameEnd({ position: STALEMATE, serverReason: 'stalemate', serverResult: '1-0' })).toMatchObject({ kind: 'stalemate', winner: null, result: '1/2-1/2' })
    expect(classifyGameEnd({ serverReason: 'stalemate', serverResult: '0-1' })).toMatchObject({ kind: 'stalemate', winner: null, result: '1/2-1/2' })
  })

  it('resign / timeout / draw agreement are never checkmate', () => {
    expect(classifyGameEnd({ position: ONGOING, serverReason: 'resign', serverResult: '0-1' })).toEqual({ reason: 'resign', kind: 'other', winner: 'b', result: '0-1' })
    expect(classifyGameEnd({ position: ONGOING, serverReason: 'timeout', serverResult: '1-0' })).toEqual({ reason: 'timeout', kind: 'other', winner: 'r', result: '1-0' })
    expect(classifyGameEnd({ serverReason: 'draw', serverResult: '1/2-1/2' })).toMatchObject({ reason: 'draw-agreement', kind: 'other', winner: null })
  })

  it('a server "checkmate" is only believed when the board agrees or no board is known', () => {
    expect(classifyGameEnd({ position: MATE, serverReason: 'checkmate', serverResult: '1-0' })?.kind).toBe('checkmate')
    expect(classifyGameEnd({ position: ONGOING, serverReason: 'checkmate', serverResult: '1-0' })?.kind).toBe('other')
    expect(classifyGameEnd({ serverReason: 'checkmate', serverResult: '0-1' })).toMatchObject({ kind: 'checkmate', winner: 'b' })
  })

  it('a mated board wins over any server reason, and unknown reasons are "other"', () => {
    expect(classifyGameEnd({ position: MATE })?.kind).toBe('checkmate')
    expect(classifyGameEnd({ position: ONGOING })).toBeNull()
    expect(classifyGameEnd({ position: ONGOING, serverReason: 'aborted', serverResult: '*', finished: true })).toEqual({ reason: 'other', kind: 'other', winner: null, result: null })
    expect(classifyGameEnd({ position: ONGOING, serverReason: '', serverResult: '*', finished: false })).toBeNull()
  })
})

describe('SAN', () => {
  it('round-trips a game with castling, disambiguation, en passant, promotion and mate', () => {
    let pos = fromFEN(START_FEN)
    const sans = sanTokens('1. e4 Nf6 2. e5 d5 3. exd6 Nbd7 4. dxc7 Ne5 5. cxd8=Q+ Kxd8 6. Nf3 Nfd7 7. Bc4 Nxc4 8. O-O')
    for (const san of sans) {
      const m = moveFromSAN(pos, san)
      expect(moveToSAN(pos, m)).toBe(san)
      pos = applyMove(pos, m)
    }
    expect(() => moveFromSAN(fromFEN(START_FEN), 'Nd2')).toThrow()
    const mate = fromFEN('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')
    expect(moveToSAN(mate, moveFromSAN(mate, 'Ra8'))).toBe('Ra8#')
  })
})
