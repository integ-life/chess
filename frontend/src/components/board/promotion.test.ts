import { describe, expect, it } from 'vitest'
import { fromFEN } from '../../chess/fen'
import { legalMoves } from '../../chess/movegen'
import { moveFromICCS, moveToICCS } from '../../chess/notation'
import { languages } from '../../i18n'
import { PROMOTION_ORDER, movesTo, promotionCells, promotionLabel } from './promotion'

const at = (s: string) => moveFromICCS(s + s).from

describe('movesTo (what a tap on a target square means)', () => {
  const pos = fromFEN('1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1')
  const options = legalMoves(pos, at('a7'))

  it('a promotion push opens the picker with queen, knight, rook, bishop in that order', () => {
    const hit = movesTo(options, at('a8'))
    expect(hit && 'choose' in hit && hit.choose.map(moveToICCS)).toEqual(['a7a8q', 'a7a8n', 'a7a8r', 'a7a8b'])
  })
  it('a promotion capture opens the picker too', () => {
    const hit = movesTo(options, at('b8'))
    expect(hit && 'choose' in hit && hit.choose.map((m) => m.promotion)).toEqual([...PROMOTION_ORDER])
  })
  it('an ordinary move plays at once; a non-target does nothing', () => {
    const start = fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    const hit = movesTo(legalMoves(start, at('e2')), at('e4'))
    expect(hit && 'play' in hit && moveToICCS(hit.play)).toBe('e2e4')
    expect(movesTo(options, at('h1'))).toBeNull()
  })
  it('every picked move is legal and sends q/r/b/n over UCI (online games)', () => {
    const hit = movesTo(options, at('a8'))
    if (!hit || !('choose' in hit)) throw new Error('no picker')
    expect(hit.choose.map(moveToICCS).map((u) => u[4])).toEqual(['q', 'n', 'r', 'b'])
  })
})

describe('promotionCells (where the picker sits)', () => {
  it('White promoting on an unflipped board: starts on the top square and grows down', () => {
    expect(promotionCells(at('c8'), false)).toEqual([{ col: 2, row: 0 }, { col: 2, row: 1 }, { col: 2, row: 2 }, { col: 2, row: 3 }])
  })
  it('Black promoting on an unflipped board (hotseat): starts on the bottom square and grows up', () => {
    expect(promotionCells(at('g1'), false)).toEqual([{ col: 6, row: 7 }, { col: 6, row: 6 }, { col: 6, row: 5 }, { col: 6, row: 4 }])
  })
  it('Black on a flipped board promotes at the top, mirrored file', () => {
    expect(promotionCells(at('g1'), true)).toEqual([{ col: 1, row: 0 }, { col: 1, row: 1 }, { col: 1, row: 2 }, { col: 1, row: 3 }])
    expect(promotionCells(at('c8'), true)[0]).toEqual({ col: 5, row: 7 })
  })
  it('the first cell (queen) is the promotion square itself, so a second tap there takes a queen', () => {
    for (const [sq, flipped] of [['a8', false], ['h1', false], ['d1', true], ['e8', true]] as const) {
      const { col, row } = promotionCells(at(sq), flipped)[0]
      const file = flipped ? 7 - col : col, rank = flipped ? row : 7 - row
      expect(String.fromCharCode(97 + file) + (rank + 1)).toBe(sq)
    }
  })
})

describe('promotionLabel', () => {
  it('names the piece in every locale', () => {
    expect(promotionLabel('en', 'h')).toBe('Promote to Knight')
    expect(promotionLabel('zh-CN', 'a')).toBe('升变为后')
    for (const { code } of languages) {
      const labels = PROMOTION_ORDER.map((p) => promotionLabel(code, p))
      expect(new Set(labels).size, code).toBe(4)
      for (const l of labels) expect(l, code).not.toContain('{piece}')
    }
  })
})
