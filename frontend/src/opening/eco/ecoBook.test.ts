import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../../chess/fen'
import { positionKey } from '../../chess/epd'
import { applyMove } from '../../chess/movegen'
import { moveFromICCS, moveToICCS } from '../../chess/notation'
import { isLegal } from '../../chess/position'
import { moveFromSAN, sanTokens } from '../../chess/san'
import type { Position } from '../../chess/types'
import bookJson from './eco-book.json'
import { OPENING_FAMILIES, familyOf } from './families'
import { buildOpeningBook, loadOpeningBook, matchOpening, openingAt, type EcoBookData } from './matcher'

const data = bookJson as EcoBookData
const book = buildOpeningBook(data, OPENING_FAMILIES)

function sanLine(pgn: string): string[] {
  let pos = fromFEN(START_FEN)
  return sanTokens(pgn).map((san) => {
    const m = moveFromSAN(pos, san)
    pos = applyMove(pos, m)
    return moveToICCS(m)
  })
}

describe('eco book data', () => {
  it('records source and CC0 license', () => {
    expect(data.source).toBe('https://github.com/lichess-org/chess-openings')
    expect(data.license).toMatch(/^CC0-1\.0/)
    expect(data.commit).toMatch(/^[0-9a-f]{40}$/)
  })

  it(`replays all ${data.lines.length} lines legally through the move generator, each naming a unique position`, () => {
    expect(data.lines.length).toBeGreaterThan(3000)
    const finals = new Set<string>()
    data.lines.forEach(([eco, name, moves], index) => {
      expect(eco, name).toMatch(/^[A-E]\d\d$/)
      let pos: Position = fromFEN(START_FEN)
      for (const uci of moves.split(' ')) {
        const m = moveFromICCS(uci)
        if (!isLegal(pos, m)) throw new Error(`illegal ${uci} in ${eco} ${name}`)
        pos = applyMove(pos, m)
      }
      const key = positionKey(pos)
      expect(finals.has(key), `duplicate final position: ${name}`).toBe(false)
      finals.add(key)
      expect(book.named.get(key)).toBe(index)
    })
  })

  it('has zh notes for at least 60 families, every key an exact family in the book', () => {
    const families = new Set(data.lines.map(([, name]) => familyOf(name)))
    const keys = Object.keys(OPENING_FAMILIES)
    expect(keys.length).toBeGreaterThanOrEqual(60)
    for (const key of keys) {
      expect(families.has(key), key).toBe(true)
      const f = OPENING_FAMILIES[key]
      for (const text of [f.nameZh, f.descZh, f.descEn, f.planZh, f.planEn]) expect(text.length, key).toBeGreaterThan(1)
    }
    const required: Record<string, string> = {
      'Sicilian Defense': '西西里防御', 'French Defense': '法兰西防御', 'Caro-Kann Defense': '卡罗-康恩防御',
      'Ruy Lopez': '西班牙开局', 'Italian Game': '意大利开局', "Queen's Gambit": '后翼弃兵',
      "King's Indian Defense": '古印度防御', 'English Opening': '英国式开局',
    }
    for (const [en, zh] of Object.entries(required)) expect(OPENING_FAMILIES[en]?.nameZh).toBe(zh)
  })
})

describe('matchOpening', () => {
  it('names the Najdorf and keeps the shallower hits in history', () => {
    const r = matchOpening(book, sanLine('1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6'))
    expect(r.current?.name).toBe('Sicilian Defense: Najdorf Variation')
    expect(r.current?.eco).toBe('B90')
    expect(r.current?.familyZh).toBe('西西里防御')
    expect(r.current?.variation).toBe('Najdorf Variation')
    expect(r.deepestPly).toBe(10)
    expect(r.leftBookAtPly).toBeNull()
    expect(r.history[0]).toMatchObject({ ply: 1, name: "King's Pawn Game" })
    expect(r.history.map((h) => h.ply)).toEqual([...r.history.map((h) => h.ply)].sort((a, b) => a - b))
  })

  it('hits through transpositions (different move order, same position)', () => {
    const a = matchOpening(book, sanLine('1. d4 Nf6 2. c4 e6 3. Nc3 Bb4'))
    const b = matchOpening(book, sanLine('1. c4 e6 2. Nc3 Nf6 3. d4 Bb4'))
    expect(a.current?.family).toBe('Nimzo-Indian Defense')
    expect(b.current?.name).toBe(a.current?.name)
    expect(b.deepestPly).toBe(6)
  })

  it('ignores an en-passant square that no pawn can use', () => {
    const a = matchOpening(book, sanLine('1. e4 e5 2. Nf3'))
    const b = matchOpening(book, sanLine('1. Nf3 e5 2. e4'))
    expect(b.current?.name).toBe(a.current?.name)
    expect(b.current?.ply).toBe(3)
  })

  it('reports where the game left the book', () => {
    const moves = sanLine('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. a4 a5 5. h4 h5')
    const r = matchOpening(book, moves)
    expect(r.current?.family).toBe('Italian Game')
    expect(r.leftBookAtPly).not.toBeNull()
    expect(r.leftBookAtPly!).toBeGreaterThan(6)
    expect(r.deepestPly).toBeLessThan(r.leftBookAtPly!)
  })

  it('accepts Move objects, stops at an illegal move, and handles no-book input', () => {
    const moves = sanLine('1. e4 e6').map(moveFromICCS)
    expect(matchOpening(book, moves).current?.family).toBe('French Defense')
    expect(matchOpening(book, ['e2e4', 'e2e4', 'e7e6']).deepestPly).toBe(1)
    expect(matchOpening(book, []).current).toBeNull()
    expect(matchOpening(book, [], '7k/8/8/8/8/8/8/K7 w - - 0 1').leftBookAtPly).toBe(0)
  })

  it('looks up a single position', () => {
    let pos = fromFEN(START_FEN)
    for (const uci of sanLine('1. e4 e5 2. Nf3 Nc6 3. Bb5')) pos = applyMove(pos, moveFromICCS(uci))
    expect(openingAt(book, pos)?.familyZh).toBe('西班牙开局')
  })

  it('loads the book lazily', async () => {
    const lazy = await loadOpeningBook()
    expect(lazy.named.size).toBe(data.lines.length)
    expect(await loadOpeningBook()).toBe(lazy)
  })
})
