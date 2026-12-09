import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { fromFEN } from '../chess/fen'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import { moveToICCS } from '../chess/notation'
import type { Position } from '../chess/types'
import { languages } from '../i18n'
import { en } from './copy/en'
import type { LandingCopy } from './copy/en'
import { completeOrEnglish } from './copy'
import { PUZZLES } from './puzzles'
import { botMove } from './bot'
import { resultKey } from './GuestPlay'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const partials = { home: read('../../landing/home.html'), play: read('../../landing/play.html'), notfound: read('../../landing/notfound.html') }
const meta = JSON.parse(read('../../landing/meta.json'))
const decode = (text: string) => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>')

describe('static landing copy', () => {
  it('uses exactly the English master text for every data-i18n node', () => {
    let count = 0
    for (const html of Object.values(partials)) {
      for (const [, key, text] of html.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)</g)) {
        count++
        expect(en[key as keyof typeof en], key).toBe(decode(text))
      }
    }
    expect(count).toBeGreaterThan(40)
  })

  it('keeps titles and descriptions in sync with index.html and the /play/ build step', () => {
    const index = read('../../index.html')
    expect(meta.home.title).toBe(en['h.title'])
    expect(meta.home.description).toBe(en['h.desc'])
    expect(meta.play.title).toBe(en['p.title'])
    expect(meta.play.description).toBe(en['p.desc'])
    expect(index).toContain(`<title>${en['h.title']}</title>`)
    expect(index).toContain(`content="${en['h.desc']}"`)
    expect(index).toContain('<html lang="en">')
    expect(index).toContain('<!--landing-->')
  })

  it('has one h1 and a main landmark per page and never mentions courses or xiangqi', () => {
    for (const html of Object.values(partials)) {
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
      expect(html.startsWith('<main id="public"')).toBe(true)
      expect(html).not.toMatch(/course|lesson|课程|engine.?lab|xiangqi|cannon|elephant|palace|river/i)
    }
    expect(partials.home).not.toBe(partials.play)
  })

  it('ships every locale complete (or falls back to English as a whole)', async () => {
    const keys = Object.keys(en)
    for (const { code } of languages) {
      if (code === 'en') continue
      const table = (await import(`./copy/${code}.ts`)).default as LandingCopy
      expect(Object.keys(table).sort(), code).toEqual([...keys].sort())
      for (const key of keys) expect(table[key as keyof LandingCopy].length, `${code} ${key}`).toBeGreaterThan(0)
      expect(table['h.counter'], code).toContain('{n}')
      expect(completeOrEnglish(table)).toBe(table)
    }
    const partial = { ...en, 'h.h1': '' }
    expect(completeOrEnglish(partial)).toBe(en)
  })
})

describe('mate-in-one puzzles (app kernel)', () => {
  it.each(PUZZLES.map((p, i) => [i + 1, p.fen, p.hintFrom] as const))('puzzle %i has exactly one mating move and no promotions', (_n, fen, hintFrom) => {
    const pos = fromFEN(fen)
    expect(pos.turn).toBe('r')
    const moves = legalMoves(pos)
    expect(moves.some((m) => m.promotion)).toBe(false)
    const mates = moves.filter((m) => gameStatus(applyMove(pos, m)) === 'checkmate')
    expect(mates).toHaveLength(1)
    expect(moveToICCS(mates[0]).slice(0, 2)).toBe(hintFrom)
  })
})

describe('easy bot', () => {
  const sequence = (fen: string, uci: string[]): Position => uci.reduce((pos, text) => {
    const move = legalMoves(pos).find((m) => moveToICCS(m) === text)
    if (!move) throw new Error(`illegal ${text}`)
    return applyMove(pos, move)
  }, fromFEN(fen))

  it('plays a mate in one when there is one', () => {
    for (const { fen } of PUZZLES) {
      const pos = fromFEN(fen)
      const move = botMove(pos, { random: () => 0.99 })!
      expect(gameStatus(applyMove(pos, move))).toBe('checkmate')
    }
    // Black to move: fool's mate
    const fools = sequence('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['f2f3', 'e7e5', 'g2g4'])
    expect(moveToICCS(botMove(fools)!)).toBe('d8h4')
  })

  it('takes a free queen and does not leave its queen to a one-move capture', () => {
    const free = fromFEN('4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1')
    expect(moveToICCS(botMove(free)!)).toBe('d2d5')
    // The black queen on d5 is attacked by the rook on d1; the bot (Black) should not leave it there.
    const hanging = fromFEN('4k3/8/8/3q4/8/8/8/3RK3 b - - 0 1')
    const reply = applyMove(hanging, botMove(hanging)!)
    const stillAttacked = legalMoves(reply).some((m) => reply.board[m.to]?.type === 'a')
    expect(stillAttacked).toBe(false)
  })

  it('always returns a legal move and never throws without one', () => {
    let pos = fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    let seed = 1
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 60 && gameStatus(pos) === 'ongoing'; i++) {
      const move = botMove(pos, { random, depth: i % 2 ? 2 : 1 })!
      expect(legalMoves(pos).some((m) => m.from === move.from && m.to === move.to && m.promotion === move.promotion)).toBe(true)
      pos = applyMove(pos, move)
    }
    expect(botMove(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toBeNull() // stalemate
    expect(botMove(fromFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1'))).toBeNull() // checkmate
  })

  it('names game results for both modes', () => {
    const fools = sequence('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['f2f3', 'e7e5', 'g2g4', 'd8h4'])
    expect(resultKey(fools, 'two', 'r')).toBe('p.resBlack')
    expect(resultKey(fools, 'bot', 'r')).toBe('p.resLoss')
    expect(resultKey(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), 'two', 'r')).toBe('p.resStalemate')
    expect(resultKey(fromFEN('7k/8/6K1/8/8/8/8/8 b - - 0 1'), 'bot', 'r')).toBe('p.resKings')
  })

  it('names the automatic draws from the whole game', () => {
    expect(resultKey(fromFEN('7k/8/6K1/8/8/8/8/1N6 b - - 0 1'), 'bot', 'r')).toBe('p.resMaterial')
    expect(resultKey(fromFEN('7k/8/6K1/8/8/8/8/R7 b - - 100 90'), 'two', 'r')).toBe('p.resFifty')
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    const shuffle = ['g1f3', 'g8f6', 'f3g1', 'f6g8']
    const plies = [...shuffle, ...shuffle]
    const line = plies.map((_, i) => sequence(start, plies.slice(0, i + 1)))
    line.unshift(fromFEN(start))
    expect(resultKey(line, 'bot', 'r')).toBe('p.resRepetition')
    expect(resultKey(line.slice(0, -1), 'bot', 'r')).toBeNull()
  })

  it('the rules answer no longer says promotion is always a queen or that draws are not called', () => {
    expect(en['p.a4']).toMatch(/threefold repetition/)
    expect(en['p.a4']).not.toMatch(/always to a queen|does not call/)
    expect(en['p.how3']).toMatch(/rook, bishop or knight/)
    expect(read('../../landing/play.html')).not.toMatch(/become queens|always to a queen/)
  })
})
