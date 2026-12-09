import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import { moveFromICCS } from '../chess/notation'
import type { Position } from '../chess/types'
import { LAB_REVIEW_MOVES } from '../dev/mateLab'
import { loadOpeningBook, traceOpening } from './book'
import { bookAlternatives, openingChipState } from './chipState'

describe('openingChipState', () => {
  it('is hidden without a trace and before the first named position', async () => {
    expect(openingChipState(null, 3, 'en')).toBeNull()
    const book = await loadOpeningBook()
    const trace = traceOpening(START_FEN, [], book)
    expect(openingChipState(trace, 0, 'en')).toBeNull()
  })

  it('names, deepens, goes out of book with the move number, and lists SAN book moves at the exit', async () => {
    const book = await loadOpeningBook()
    const moves = LAB_REVIEW_MOVES.map(moveFromICCS)
    const positions: Position[] = [fromFEN(START_FEN)]
    for (const m of moves) positions.push(applyMove(positions[positions.length - 1], m))
    const trace = traceOpening(START_FEN, moves, book)!
    const exit = trace.firstExitPly!
    const named = trace.plies.findIndex((p) => p.opening)
    const early = openingChipState(trace, named, 'en')!
    expect(early.inBook).toBe(true)
    expect(early.name).toBe(early.info.nameEn)
    const out = openingChipState(trace, exit, 'en')!
    expect(out.inBook).toBe(false)
    expect(out.exitPly).toBe(exit)
    expect(out.exitMove).toBe(Math.ceil(exit / 2))
    expect(out.exitSide).toBe(exit % 2 === 1 ? 'r' : 'b')
    // later plies keep pointing at the same exit while out of book
    expect(openingChipState(trace, moves.length, 'en')!.exitPly).toBe(exit)
    const alts = bookAlternatives(trace, positions, exit)
    expect(alts.length).toBeGreaterThan(0)
    expect(alts.length).toBeLessThanOrEqual(3)
    for (const a of alts) expect(a).toMatch(/^([KQRBN][a-h1-8]?x?[a-h][1-8]|[a-h](x[a-h])?[1-8](=[QRBN])?|O-O(-O)?)[+#]?$/)
    expect(openingChipState(trace, exit, 'en', { nameOnly: true })!.nameOnly).toBe(true)
  })
})
