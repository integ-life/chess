import { describe, expect, it } from 'vitest'
import { playMessages } from '../playI18n'
import { languages } from '../i18n'
import {
  botLevelFromName, categoryLabel, defaultGameTitle, displayGameTitle, displayPlayerName, formatScore,
  fullMoves, moveCountLabel, resultLabel, sideName,
} from './playLabels'

const en = playMessages.en
const zh = playMessages['zh-CN']
const CJK = /[㐀-鿿]/

describe('player names (audit P1-1, P1-4)', () => {
  it('renders the stored tokens in the reader’s language', () => {
    expect(displayPlayerName('电脑(3级)', en)).toBe('Stockfish level 3')
    expect(displayPlayerName('电脑(10级)', zh)).toBe('电脑 10 级')
    expect(displayPlayerName('玩家', en)).toBe('Player')
    expect(displayPlayerName('电脑(离线)', en)).toBe('Offline bot (easy)')
    expect(displayPlayerName('电脑', en)).toBe('Computer')
    expect(displayPlayerName('magnus', en)).toBe('magnus')
  })
  it('prefers the server’s botLevel field over the legacy name', () => {
    expect(displayPlayerName('Stockfish', en, 7)).toBe('Stockfish level 7')
    expect(displayPlayerName('电脑(3级)', en, null)).toBe('Stockfish level 3')
  })
  it('parses legacy names, including full-width brackets', () => {
    expect(botLevelFromName('电脑(4级)')).toBe(4)
    expect(botLevelFromName('电脑（4级）')).toBe(4)
    expect(botLevelFromName('电脑(离线)')).toBe(0)
    expect(botLevelFromName('玩家')).toBeNull()
  })
  it('falls back to White / Black, never 红方', () => {
    expect(sideName('', 'r', en)).toBe('White')
    expect(sideName(undefined, 'b', zh)).toBe('黑方')
    expect(sideName('', 'r', zh)).toBe('白方')
  })
  it('no stored token leaks Chinese into a non-CJK locale', () => {
    for (const { code } of languages) {
      if (code === 'zh-CN' || code === 'ja') continue // ja is written with kanji
      for (const name of ['玩家', '电脑(3级)', '电脑(离线)', '电脑', '对手']) {
        expect(displayPlayerName(name, playMessages[code]), `${code} ${name}`).not.toMatch(CJK)
      }
    }
  })
})

describe('move counts and results (audit P2-4)', () => {
  it('counts full moves, not plies', () => {
    expect(fullMoves(7)).toBe(4)
    expect(fullMoves(4)).toBe(2)
    expect(fullMoves(1)).toBe(1)
    expect(moveCountLabel(7, en)).toBe('4 moves')
    expect(moveCountLabel(2, en)).toBe('1 move')
    expect(moveCountLabel(7, zh)).toBe('4 回合')
  })
  it('labels unfinished games and uses typographic scores', () => {
    expect(resultLabel('*', en)).toBe('Unfinished')
    expect(resultLabel('1/2-1/2', en)).toBe('½–½')
    expect(resultLabel('0-1', en)).toBe('0–1')
  })
})

describe('titles (audit P1-5)', () => {
  const at = Date.UTC(2026, 11, 9, 12)
  it('writes the default title in the user’s language', () => {
    expect(defaultGameTitle({ mode: 'ai', aiLevel: 3, at, locale: 'en' }, en)).toMatch(/^vs Stockfish level 3 · /)
    expect(defaultGameTitle({ mode: 'ai', aiLevel: 3, at, locale: 'zh-CN' }, zh)).toMatch(/^对阵电脑 3 级 · /)
    expect(defaultGameTitle({ mode: 'hotseat', aiLevel: 3, at, locale: 'en' }, en)).toMatch(/^Game · /)
    expect(defaultGameTitle({ mode: 'ai', aiLevel: 3, localBot: true, at, locale: 'en' }, en)).toMatch(/^vs Offline bot/)
    expect(defaultGameTitle({ kind: 'continued', mode: 'ai', aiLevel: 3, at, locale: 'en' }, en)).toMatch(/^From analysis · /)
    for (const { code } of languages) {
      if (code === 'zh-CN' || code === 'ja') continue // ja is written with kanji
      expect(defaultGameTitle({ mode: 'ai', aiLevel: 2, at, locale: code }, playMessages[code])).not.toMatch(CJK)
    }
  })
  it('relocalises old Chinese auto titles, keeps user titles', () => {
    expect(displayGameTitle('对局 12/9/2026', at, 'en', en)).toMatch(/^Game · /)
    expect(displayGameTitle('在线对局 2026-12-09', at, 'en', en)).toMatch(/^Game · /)
    expect(displayGameTitle('推演续战 12/9/2026', at, 'en', en)).toMatch(/^From analysis · /)
    expect(displayGameTitle('对局 12/9/2026', at, 'zh-CN', zh)).toBe('对局 12/9/2026')
    expect(displayGameTitle('Sicilian practice', at, 'en', en)).toBe('Sicilian practice')
    expect(displayGameTitle('', at, 'en', en)).toBe('Untitled game')
  })
})

describe('engine score (audit P1-3)', () => {
  it('names the mating side White / Black', () => {
    expect(formatScore({ mate: 2 }, en)).toBe('White mates in 2')
    expect(formatScore({ mate: -1 }, zh)).toBe('黑方 1 步杀')
    expect(formatScore({ cp: 35 }, en)).toBe('+0.35')
    expect(formatScore(null, en)).toBeNull()
  })
  it('the evaluation label is White’s view', () => {
    expect(zh.evalLabel).toContain('白方')
    expect(zh.evalLabel).not.toContain('红')
  })
})

describe('history categories', () => {
  it('labels the stored Chinese values', () => {
    expect(categoryLabel('残局', en)).toBe('Endgame')
    expect(categoryLabel('残局', zh)).toBe('残局')
    expect(categoryLabel('unknown', en)).toBe('unknown')
  })
})

describe('non-Chinese locales carry no Chinese in Play strings', () => {
  it('every play string outside zh-CN is free of CJK ideographs (ja uses kanji, so it is skipped)', () => {
    for (const { code } of languages) {
      if (code === 'zh-CN' || code === 'ja') continue
      for (const [k, v] of Object.entries(playMessages[code])) expect(v, `${code}.${k}`).not.toMatch(CJK)
    }
  })
})
