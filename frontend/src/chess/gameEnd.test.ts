import { afterEach, describe, expect, it, vi } from 'vitest'
import { START_FEN, fromFEN } from './fen'
import { applyMove, gameStatus } from './movegen'
import { moveFromICCS } from './notation'
import { moveFromSAN, moveToSAN, sanTokens } from './san'
import { moveToSAN as notationMoveToSAN } from './notation'
import { resolveGameEnd, resolveGameEndAt, resolveGameEndLine, resultFromPosition } from './gameEnd'

const MATE = fromFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1') // black is mated
const STALEMATE = fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
const ONGOING = fromFEN(START_FEN)
const finished = (result: string, resultReason?: string) => ({ status: 'finished', result, resultReason })

afterEach(() => vi.restoreAllMocks())

describe('resolveGameEnd', () => {
  it('rule 1: local checkmate wins for the side not to move, with viewer perspective', () => {
    const m = moveFromICCS('g6g7')
    expect(resolveGameEnd('checkmate', 'b', 41, m, null, 'r')).toEqual({ kind: 'checkmate', winner: 'r', viewer: 'winner', finalPly: 41, finalMove: m })
    expect(resolveGameEnd('checkmate', 'b', 41, m, null, 'b')?.viewer).toBe('loser')
    expect(resolveGameEnd('checkmate', 'b', 41, m, null, null)?.viewer).toBe('neutral')
    expect(resolveGameEndAt(MATE, 41, m, null, null)?.kind).toBe('checkmate')
  })

  it('rule 2: chess stalemate is a draw even if the server result says 1-0', () => {
    const end = resolveGameEnd('stalemate', 'b', 30, null, finished('1-0', 'stalemate'), 'r')
    expect(end).toMatchObject({ kind: 'stalemate', winner: null, viewer: 'neutral' })
    expect(resolveGameEndAt(STALEMATE, 30, null, null, 'r')?.kind).toBe('stalemate')
  })

  it('rule 3: finished match reasons map one to one, winner from the result', () => {
    expect(resolveGameEnd('ongoing', 'r', 10, null, finished('0-1', 'resign'), 'r')).toMatchObject({ kind: 'resign', winner: 'b', viewer: 'loser' })
    expect(resolveGameEnd('ongoing', 'r', 10, null, finished('1-0', 'timeout'), 'r')).toMatchObject({ kind: 'timeout', winner: 'r', viewer: 'winner' })
    expect(resolveGameEnd('ongoing', 'r', 10, null, finished('1/2-1/2', 'draw-agreement'), 'r')).toMatchObject({ kind: 'draw-agreement', winner: null, viewer: 'neutral' })
    expect(resolveGameEnd('ongoing', 'r', 10, null, finished('0-1', 'mystery'), 'r')).toMatchObject({ kind: 'unknown', winner: null })
    expect(resolveGameEnd('ongoing', 'r', 10, null, finished('*'), 'r')?.kind).toBe('unknown')
  })

  it('rule 4: server says checkmate/stalemate, local says ongoing -> unknown, never stamped', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(resolveGameEnd('ongoing', 'b', 10, null, finished('1-0', 'checkmate'), 'r')).toMatchObject({ kind: 'unknown', winner: null })
    expect(resolveGameEnd('ongoing', 'b', 10, null, finished('1-0', 'stalemate'), 'r')?.kind).toBe('unknown')
    expect(warn).toHaveBeenCalledTimes(2)
  })

  it('returns null while running', () => {
    expect(resolveGameEnd('ongoing', 'r', 0, null, null, null)).toBeNull()
    expect(resolveGameEnd('ongoing', 'r', 4, null, { status: 'active', result: '*' }, 'r')).toBeNull()
  })

  it('automatic draws end a local game as a draw, viewer neutral', () => {
    for (const kind of ['threefold', 'fifty-move', 'insufficient-material'] as const) {
      expect(resolveGameEnd(kind, 'r', 60, null, null, 'r')).toMatchObject({ kind, winner: null, viewer: 'neutral', finalPly: 60 })
    }
  })

  it('a local draw reason does not end an online game the server still runs', () => {
    expect(resolveGameEnd('threefold', 'r', 60, null, { status: 'active', result: '*' }, 'r')).toBeNull()
  })

  it('server draw reasons (A2 contract) map to the draw kinds', () => {
    expect(resolveGameEnd('ongoing', 'r', 60, null, finished('1/2-1/2', 'threefold'), 'r')?.kind).toBe('threefold')
    expect(resolveGameEnd('ongoing', 'r', 60, null, finished('1/2-1/2', 'repetition'), 'r')?.kind).toBe('threefold')
    expect(resolveGameEnd('ongoing', 'r', 60, null, finished('1/2-1/2', 'fifty-move'), 'r')?.kind).toBe('fifty-move')
    expect(resolveGameEnd('ongoing', 'r', 60, null, finished('1/2-1/2', 'insufficient-material'), 'r')).toMatchObject({ kind: 'insufficient-material', winner: null })
    expect(resolveGameEnd('ongoing', 'r', 60, null, finished('1/2-1/2', 'agreement'), 'r')?.kind).toBe('draw-agreement')
    expect(resolveGameEnd('ongoing', 'r', 0, null, finished('*', 'aborted'), 'r')).toMatchObject({ kind: 'aborted', winner: null, viewer: 'neutral' })
  })

  it('resolveGameEndLine reads repetition from the whole line', () => {
    let pos = fromFEN(START_FEN)
    const line = [pos]
    for (const u of ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8']) line.push(pos = applyMove(pos, moveFromICCS(u)))
    expect(resolveGameEndLine(line, null, 'b')).toMatchObject({ kind: 'threefold', winner: null, finalPly: 8 })
    expect(resolveGameEndLine(line.slice(0, -1), null, 'b')).toBeNull()
    expect(resolveGameEndLine([MATE], null, 'r')?.kind).toBe('checkmate')
  })

  it('resultFromPosition saves stalemate as a draw', () => {
    expect(resultFromPosition(STALEMATE)).toBe('1/2-1/2')
    expect(resultFromPosition(MATE)).toBe('1-0')
    expect(resultFromPosition(ONGOING)).toBe('*')
  })
})

describe('SAN', () => {
  it('round-trips a game with disambiguation, en passant capture, promotion, check and castling', () => {
    let pos = fromFEN(START_FEN)
    const sans = sanTokens('1. e4 Nf6 2. e5 d5 3. exd6 Nbd7 4. dxc7 Ne5 5. cxd8=Q+ Kxd8 6. Nf3 Nfd7 7. Bc4 Nxc4 8. O-O')
    for (const san of sans) {
      const m = moveFromSAN(pos, san)
      expect(moveToSAN(pos, m)).toBe(san)
      pos = applyMove(pos, m)
    }
    expect(() => moveFromSAN(fromFEN(START_FEN), 'Nd2')).toThrow()
  })

  it('marks mate with # and is re-exported from notation', () => {
    const p = fromFEN('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')
    expect(notationMoveToSAN(p, moveFromICCS('a1a8'))).toBe('Ra8#')
    const after = applyMove(p, moveFromICCS('a1a8'))
    expect(gameStatus(after)).toBe('checkmate')
    const q = fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    expect(moveToSAN(q, moveFromICCS('e1c1'))).toBe('O-O-O')
    const rooks = fromFEN('7k/8/8/8/8/8/8/R4RK1 w - - 0 1')
    expect(moveToSAN(rooks, moveFromICCS('a1d1'))).toBe('Rad1')
    const files = fromFEN('7k/8/8/R7/8/8/8/R5K1 w - - 0 1')
    expect(moveToSAN(files, moveFromICCS('a1a3'))).toBe('R1a3')
  })
})
