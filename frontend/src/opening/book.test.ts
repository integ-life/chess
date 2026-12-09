import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../chess/fen'
import { positionKey } from '../chess/epd'
import { applyMove } from '../chess/movegen'
import { moveFromICCS } from '../chess/notation'
import { moveFromSAN, sanTokens } from '../chess/san'
import type { Move } from '../chess/types'
import bookJson from './eco/eco-book.json'
import { OPENING_FAMILIES, familyOf } from './eco/families'
import { buildOpeningBook, openingAt, type EcoBookData } from './eco/matcher'
import { loadOpeningBook, toOpeningInfo, traceOpening } from './book'

const book = buildOpeningBook(bookJson as EcoBookData, OPENING_FAMILIES)

function san(pgn: string): Move[] {
  let pos = fromFEN(START_FEN)
  return sanTokens(pgn).map((s) => { const m = moveFromSAN(pos, s); pos = applyMove(pos, m); return m })
}

describe('traceOpening', () => {
  it('follows a game ply by ply: sticky deepening name, exit ply, book moves', () => {
    const moves = san('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. a4 a5 5. h4 h5')
    const t = traceOpening(START_FEN, moves, book)!
    expect(t.plies).toHaveLength(moves.length + 1)
    expect(t.plies[0]).toMatchObject({ inBook: true, opening: null })
    expect(t.plies[0].bookMoves).toContain('e2e4')
    expect(t.plies[1].opening?.nameEn).toBe("King's Pawn Game")
    expect(t.plies[5].opening).toMatchObject({ code: 'C50', nameEn: 'Italian Game', nameZh: '意大利开局' })
    expect(t.plies[5].opening?.blurbZh).toBeTruthy()
    expect(t.plies[5].opening?.planEn).toHaveLength(1)
    expect(t.plies[5].opening?.lessonId).toBeUndefined()
    expect(t.firstExitPly).not.toBeNull()
    expect(t.lastBookPly).toBe(t.firstExitPly! - 1)
    // once out of book the name stays
    expect(t.plies[moves.length].inBook).toBe(false)
    expect(t.plies[moves.length].opening?.nameEn).toMatch(/^Italian Game/)
  })

  it('variation names carry a zh family prefix and a family link', () => {
    const t = traceOpening(START_FEN, san('1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6'), book)!
    const o = t.plies[10].opening!
    expect(o).toMatchObject({ id: 'B90 Sicilian Defense: Najdorf Variation', code: 'B90', nameZh: '西西里防御 · Najdorf Variation', family: 'B20 Sicilian Defense' })
    expect(t.firstExitPly).toBeNull()
    expect(t.lastBookPly).toBe(10)
  })

  it('re-enters book by transposition and never falls back to a shallower name', () => {
    const t = traceOpening(START_FEN, san('1. c4 e6 2. Nc3 Nf6 3. d4 Bb4'), book)!
    expect(t.plies[6].opening?.nameEn).toMatch(/^Nimzo-Indian Defense/)
    const t2 = traceOpening(START_FEN, san('1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Rb1 Ra7'), book)!
    expect(t2.firstExitPly).toBe(11)
    expect(t2.plies[12].opening?.nameEn).toBe('Sicilian Defense: Najdorf Variation')
  })

  it('returns null for setup positions or an unloaded book; an illegal move ends the trace', async () => {
    expect(traceOpening('7k/8/8/8/8/8/8/K7 w - - 0 1', [], book)).toBeNull()
    const e4 = moveFromICCS('e2e4')
    const t = traceOpening(START_FEN, [e4, e4], book)!
    expect(t.plies.map((p) => p.inBook)).toEqual([true, true, false])
    expect(t.firstExitPly).toBe(2)
    await loadOpeningBook()
    expect(traceOpening(START_FEN, [e4])?.plies[1]).toMatchObject({ inBook: true, opening: { nameZh: '王兵开局' } })
  })

  it('gives every book entry a unique id', () => {
    const ids = new Set(book.data.lines.map((_, i) => toOpeningInfo(book, i).id))
    expect(ids.size).toBe(book.data.lines.length)
  })
})

describe('family notes', () => {
  it('every move sequence quoted at the start of a description is a book position of that family', () => {
    let checked = 0
    for (const [key, f] of Object.entries(OPENING_FAMILIES)) {
      for (const text of [f.descEn, f.descZh]) {
        // leading run of move tokens, e.g. "1.d4 Nf6 2.c4 c5 3.d5 e6" in "1.d4 Nf6 2.c4 c5 3.d5 e6: Black ..."
        const tokens: string[] = []
        for (const t of text.split(/[:：，,、\s]+/)) {
          if (/^(\d+\.)?([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?|O-O(-O)?)[+#]?$/.test(t)) tokens.push(t)
          else break
        }
        if (!tokens.length || !tokens[0].startsWith('1.')) continue
        const line = tokens.join(' ')
        let pos = fromFEN(START_FEN)
        for (const s of sanTokens(line)) pos = applyMove(pos, moveFromSAN(pos, s))
        const at = openingAt(book, pos)
        expect(at, `${key}: "${line}" ${positionKey(pos)}`).not.toBeNull()
        const fam = familyOf(at!.name)
        expect(OPENING_FAMILIES[fam]?.descEn ?? '', `${key}: "${line}" is named ${at!.name}`).toBe(f.descEn)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(50)
  })
})
