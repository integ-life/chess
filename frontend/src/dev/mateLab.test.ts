import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove, gameStatus } from '../chess/movegen'
import { classifyGameMate, classifyMate } from '../chess/matePatterns'
import { moveFromICCS } from '../chess/notation'
import { isLegal } from '../chess/position'
import type { Position } from '../chess/types'
import { loadOpeningBook, traceOpening } from '../opening/book'
import { LAB_FIXTURES, LAB_REVIEW_MOVES } from './mateLab'

describe('mate lab fixtures', () => {
  for (const f of LAB_FIXTURES) {
    it(`${f.id}: the final move ends the game as stated`, () => {
      const before = fromFEN(f.fen)
      const move = moveFromICCS(f.finalMove)
      expect(isLegal(before, move)).toBe(true)
      const after = applyMove(before, move)
      expect(gameStatus(after)).toBe(f.expect)
      if (f.expect === 'checkmate') expect(classifyMate(before, move, after)?.id ?? null).toBe(f.pattern)
    })
    if (f.loser) {
      const loser = f.loser
      it(`${f.id}: loser setup leads to the same ending`, () => {
        const start = fromFEN(loser.fen)
        const pm = moveFromICCS(loser.playerMove)
        expect(isLegal(start, pm)).toBe(true)
        const mid = applyMove(start, pm)
        expect(gameStatus(mid)).toBe('ongoing')
        const fm = moveFromICCS(f.finalMove)
        expect(isLegal(mid, fm)).toBe(true)
        const end = applyMove(mid, fm)
        expect(gameStatus(end)).toBe(f.expect)
        expect(classifyMate(mid, fm, end)?.id ?? null).toBe(f.pattern)
      })
    }
  }

  it('review game: Légal mate, named in book, then out of book', async () => {
    const moves = LAB_REVIEW_MOVES.map(moveFromICCS)
    const positions: Position[] = [fromFEN(START_FEN)]
    for (const m of moves) {
      expect(isLegal(positions[positions.length - 1], m)).toBe(true)
      positions.push(applyMove(positions[positions.length - 1], m))
    }
    expect(gameStatus(positions[positions.length - 1])).toBe('checkmate')
    expect(classifyGameMate(positions, moves)?.id).toBe('legal')
    const book = await loadOpeningBook()
    const trace = traceOpening(START_FEN, moves, book)!
    expect(trace.plies.some((p) => p.opening)).toBe(true)
    expect(trace.firstExitPly).not.toBeNull()
    expect(trace.firstExitPly!).toBeGreaterThan(2)
    expect(trace.plies[trace.firstExitPly! - 1].bookMoves?.length ?? 0).toBeGreaterThan(0)
  })
})
