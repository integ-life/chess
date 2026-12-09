import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../../chess/fen'
import { applyMove } from '../../chess/movegen'
import { moveFromICCS } from '../../chess/notation'
import { sq } from '../../chess/types'
import type { Position } from '../../chess/types'
import { deriveSlide, plateFontSize, platePlacement, slideDuration, squareXY } from './geometry'
import { arrowGeometry, onCheckLine, patternFocus } from './annotations'

const S = (name: string) => sq(name.charCodeAt(0) - 97, Number(name[1]) - 1)
function play(fen: string, ...uci: string[]): Position[] {
  const out = [fromFEN(fen)]
  for (const u of uci) out.push(applyMove(out[out.length - 1], moveFromICCS(u)))
  return out
}

describe('squareXY', () => {
  it('maps a1 to the bottom-left and h8 to the top-right, and flips', () => {
    expect(squareXY(S('a1'))).toEqual({ x: 0, y: 700 })
    expect(squareXY(S('h8'))).toEqual({ x: 700, y: 0 })
    expect(squareXY(S('a1'), true)).toEqual({ x: 700, y: 0 })
    expect(squareXY(S('e4'), true)).toEqual({ x: 300, y: 300 })
  })
})

describe('deriveSlide', () => {
  it('slides one forward ply with the right duration', () => {
    const [a, b] = play(START_FEN, 'e2e4')
    const s = deriveSlide(a, null, b, moveFromICCS('e2e4'))!
    expect(s.parts).toEqual([{ square: S('e4'), from: S('e2') }])
    expect(s.reverse).toBe(false)
    expect(s.ghost).toBeNull()
    expect(s.durationMs).toBe(slideDuration(S('e2'), S('e4')))
    expect(slideDuration(S('e2'), S('e3'))).toBe(140)
    expect(slideDuration(S('a1'), S('h8'))).toBe(240)
  })
  it('leaves a capture ghost on the taken square', () => {
    const p = play(START_FEN, 'e2e4', 'd7d5', 'e4d5')
    const s = deriveSlide(p[2], moveFromICCS('d7d5'), p[3], moveFromICCS('e4d5'))!
    expect(s.ghost).toEqual({ piece: { color: 'b', type: 'p' }, square: S('d5') })
  })
  it('ghosts the en-passant pawn, not the empty target', () => {
    const p = play(START_FEN, 'e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6')
    const s = deriveSlide(p[4], moveFromICCS('d7d5'), p[5], moveFromICCS('e5d6'))!
    expect(s.ghost?.square).toBe(S('d5'))
  })
  it('slides king and rook together when castling', () => {
    const p = play(START_FEN, 'e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'e1g1')
    const s = deriveSlide(p[6], moveFromICCS('g8f6'), p[7], moveFromICCS('e1g1'))!
    expect(s.parts).toEqual([{ square: S('g1'), from: S('e1') }, { square: S('f1'), from: S('h1') }])
  })
  it('marks a promotion so the glyph swaps on landing', () => {
    const p = play('8/P6k/8/8/8/8/8/K7 w - - 0 1', 'a7a8q')
    const s = deriveSlide(p[0], null, p[1], moveFromICCS('a7a8q'))!
    expect(s.promotedFrom).toEqual({ color: 'r', type: 'p' })
  })
  it('slides in reverse for one step back in review', () => {
    const p = play(START_FEN, 'e2e4', 'e7e5')
    const s = deriveSlide(p[2], moveFromICCS('e7e5'), p[1], moveFromICCS('e2e4'))!
    expect(s.reverse).toBe(true)
    expect(s.parts).toEqual([{ square: S('e7'), from: S('e5') }])
  })
  it('renders instantly on a jump, a new game or the first render', () => {
    const p = play(START_FEN, 'e2e4', 'e7e5', 'g1f3')
    expect(deriveSlide(p[0], null, p[3], moveFromICCS('g1f3'))).toBeNull()
    expect(deriveSlide(p[3], moveFromICCS('g1f3'), p[0], null)).toBeNull()
    expect(deriveSlide(null, null, p[1], moveFromICCS('e2e4'))).toBeNull()
    expect(deriveSlide(p[1], moveFromICCS('e2e4'), p[1], moveFromICCS('e2e4'))).toBeNull()
  })
})

describe('platePlacement', () => {
  it('uses the board centre when the net is clear of it', () => {
    expect(platePlacement(S('e8'), [S('f7')])).toBe(400)
    // Scholar's mate net includes c4 (y 400..500): the band moves one rank away from the king (up, as in the prototype)
    expect(platePlacement(S('e8'), [S('f7'), S('c4')])).toBe(300)
  })
  it('steps away from the king when the centre band covers the net', () => {
    // net on rank 5 and 4 (y 300..500): centre band 338..462 is blocked
    const y = platePlacement(S('h8'), [S('h5'), S('d4')])
    expect([200, 600]).toContain(y)
    for (const s of [S('h8'), S('h5'), S('d4')]) {
      const top = squareXY(s).y
      expect(top + 100 <= y - 62 || top >= y + 62).toBe(true)
    }
  })
})

describe('pattern geometry', () => {
  const match = {
    id: 'back-rank' as const, king: S('g8'),
    pieces: [{ square: S('a8'), role: 'checker' as const }],
    lines: [{ kind: 'check' as const, from: S('a8'), to: S('g8') }],
    escapes: [{ square: S('f8'), reason: 'line' as const }, { square: S('h8'), reason: 'line' as const }, { square: S('f7'), reason: 'own' as const }],
  }
  it('skips a cross on a square the check line already crosses', () => {
    expect(onCheckLine(match, S('f8'))).toBe(true)
    expect(onCheckLine(match, S('h8'))).toBe(false)
  })
  it('keeps the king, pattern pieces and own blockers in focus', () => {
    expect([...patternFocus(match)].sort()).toEqual([S('a8'), S('g8'), S('f7')].sort())
  })
  it('draws arrows in board units and mirrors with the board', () => {
    const a = arrowGeometry(S('a8'), S('g8'), false, 'check')
    expect(a.d.startsWith('M84 50')).toBe(true)
    const b = arrowGeometry(S('a8'), S('g8'), true, 'check')
    expect(b.d.startsWith('M716 750')).toBe(true)
  })
  it('fits the plate text', () => {
    expect(plateFontSize('CHECKMATE')).toBe(56)
    expect(plateFontSize('ÉCHEC ET MAT')).toBeLessThan(56)
    expect(plateFontSize('将死')).toBe(72)
  })
})
