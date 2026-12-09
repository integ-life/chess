import { describe, expect, it } from 'vitest'
import { MAX_LEVEL, MIN_LEVEL, clampLevel, effectiveScore, goCommand, levelOptions, levelSettings, pickLine, type UciInfo } from './levels'

const lines = (...l: Array<[number, number, string]>) => new Map<number, UciInfo>(l.map(([multipv, cp, mv]) => [multipv, { depth: 3, multipv, cp, pv: [mv] }]))

describe('level mapping (on-device engine)', () => {
  it('covers 1-10 and clamps anything else', () => {
    expect(MIN_LEVEL).toBe(1)
    expect(MAX_LEVEL).toBe(10)
    expect(clampLevel(0)).toBe(1)
    expect(clampLevel(11)).toBe(10)
    expect(clampLevel(4.4)).toBe(4)
    expect(clampLevel(Number.NaN)).toBe(3)
    expect(levelSettings(42).level).toBe(10)
  })

  it('gets stronger with every level: less randomness, deeper or longer search', () => {
    for (let l = 2; l <= 10; l++) {
      const a = levelSettings(l - 1)
      const b = levelSettings(l)
      expect(b.margin, `margin ${l}`).toBeLessThanOrEqual(a.margin)
      expect(b.movetime, `movetime ${l}`).toBeGreaterThanOrEqual(a.movetime)
      if (a.depth && b.depth) expect(b.depth).toBeGreaterThan(a.depth)
    }
  })

  it('every level has a movetime cap of at most 2 s (a mid phone answers in time)', () => {
    for (let l = 1; l <= 10; l++) {
      const s = levelSettings(l)
      expect(s.movetime).toBeGreaterThan(0)
      expect(s.movetime).toBeLessThanOrEqual(2000)
      expect(goCommand(s)).toMatch(new RegExp(`movetime ${s.movetime}$`))
    }
  })

  it('level 1 is a 1-ply search with a wide random window (a beginner can win)', () => {
    const s = levelSettings(1)
    expect(goCommand(s)).toBe('go depth 1 movetime 300')
    expect(s.multiPV).toBeGreaterThanOrEqual(8)
    expect(s.margin).toBeGreaterThanOrEqual(500)
    expect(levelOptions(s)).toEqual(['setoption name MultiPV value 12', 'setoption name UCI_LimitStrength value false'])
  })

  it('levels 7-8 still pick within a small margin; 9-10 play at full strength', () => {
    expect(levelSettings(7).margin).toBeGreaterThan(0)
    expect(levelSettings(8).margin).toBeGreaterThan(0)
    for (const l of [9, 10]) {
      const s = levelSettings(l)
      expect(s.multiPV).toBe(1)
      expect(s.margin).toBe(0)
      expect(goCommand(s)).toBe(`go movetime ${s.movetime}`)
    }
  })
})

describe('pickLine', () => {
  it('full-strength levels take the engine’s bestmove', () => {
    expect(pickLine(lines([1, 30, 'e2e4']), 'e2e4', levelSettings(10)).move).toBe('e2e4')
  })

  it('picks only among lines within the margin of the best', () => {
    const l = lines([1, 100, 'e2e4'], [2, 0, 'd2d4'], [3, -300, 'a2a4'])
    const s = levelSettings(4) // margin 250
    const picks = new Set([0, 0.3, 0.6, 0.99].map((r) => pickLine(l, 'e2e4', s, () => r).move))
    expect(picks).toEqual(new Set(['e2e4', 'd2d4']))
  })

  it('a mate for us beats any centipawn line; being mated is the worst', () => {
    expect(effectiveScore({ mate: 3 })).toBeGreaterThan(effectiveScore({ cp: 5000 }))
    expect(effectiveScore({ mate: -3 })).toBeLessThan(effectiveScore({ cp: -5000 }))
    expect(effectiveScore({ mate: 1 })).toBeGreaterThan(effectiveScore({ mate: 4 }))
    const l = new Map<number, UciInfo>([
      [1, { depth: 2, multipv: 1, mate: 1, pv: ['d8h4'] }],
      [2, { depth: 2, multipv: 2, cp: 300, pv: ['e7e5'] }],
    ])
    expect(pickLine(l, 'd8h4', levelSettings(1), () => 0.99).move).toBe('d8h4')
  })

  it('falls back to bestmove when there are no lines', () => {
    expect(pickLine(new Map(), 'e2e4', levelSettings(1)).move).toBe('e2e4')
  })
})
