import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN, toFEN } from '../chess/fen'
import { gameStatus } from '../chess/movegen'
import { moveFromSAN, moveToICCS } from '../chess/notation'
import { makeMove } from '../chess/position'
import type { Position } from '../chess/types'
import { reviewMessages } from '../reviewI18n'
import type { ChipState } from '../opening/chipState'
import type { VariationNode, VariationTree } from '../stores/exploreStore'
import { chipDisplayName, engineStatus, evalLabel, moveText, variationLabels, whiteShare } from './labels'

/** Build a tree from SAN lines; each line is replayed from the root with moveFromSAN. */
function treeFrom(rootFen: string, lines: string[][]): VariationTree {
  const root: VariationNode = { id: 'root', move: null, note: '', children: [] }
  for (const line of lines) {
    let node = root
    let pos: Position = fromFEN(rootFen)
    for (const san of line) {
      const m = moveFromSAN(pos, san)
      const uci = moveToICCS(m)
      let child = node.children.find((c) => c.move === uci)
      if (!child) {
        child = { id: `${node.id}/${san}`, move: uci, note: '', children: [] }
        node.children.push(child)
      }
      node = child
      pos = makeMove(pos, m)
    }
  }
  return { rootFen, root }
}

describe('variation tree labels', () => {
  it('shows SAN with move numbers, never raw UCI', () => {
    const tree = treeFrom(START_FEN, [['e4', 'e5', 'Nf3', 'Nc6'], ['e4', 'e5', 'Bc4']])
    const labels = variationLabels(tree)
    const text = (id: string, opens = false) => moveText(labels.get(id)!, opens)
    expect(text('root/e4', true)).toBe('1. e4')
    expect(text('root/e4/e5')).toBe('e5')
    expect(text('root/e4/e5/Nf3')).toBe('2. Nf3')
    expect(text('root/e4/e5/Bc4', true)).toBe('2. Bc4')
    // Black's reply after a variation repeats its number
    expect(text('root/e4/e5/Nf3/Nc6', true)).toBe('2… Nc6')
    for (const l of labels.values()) expect(l.san).not.toMatch(/^[a-h][1-8][a-h][1-8]/)
  })

  it('writes promotion and mate in standard notation', () => {
    const fen = 'k7/4P3/8/8/8/8/8/4K2R w K - 0 40'
    const tree = treeFrom(fen, [['e8=Q+', 'Kb7', 'O-O']])
    const labels = variationLabels(tree)
    expect(tree.root.children[0].move).toBe('e7e8q')
    expect(labels.get('root/e8=Q+')).toEqual({ san: 'e8=Q+', number: 40, white: true })
    expect(labels.get('root/e8=Q+/Kb7')!.san).toBe('Kb7')
    expect(moveText(labels.get('root/e8=Q+/Kb7/O-O')!, false)).toBe('41. O-O')
  })

  it('keeps the game move numbers when Analysis starts mid-game with Black to move', () => {
    let pos = fromFEN(START_FEN)
    for (const san of ['e4', 'e5', 'Nf3']) pos = makeMove(pos, moveFromSAN(pos, san))
    const tree = treeFrom(toFEN(pos), [['Nc6', 'Bb5']])
    const labels = variationLabels(tree)
    expect(moveText(labels.get('root/Nc6')!, true)).toBe('2… Nc6')
    expect(moveText(labels.get('root/Nc6/Bb5')!, false)).toBe('3. Bb5')
  })

  it("replays Scholar's mate to checkmate and labels the mate with #", () => {
    const line = ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']
    const tree = treeFrom(START_FEN, [line])
    let node = tree.root
    let pos = fromFEN(START_FEN)
    for (const san of line) {
      pos = makeMove(pos, moveFromSAN(pos, san))
      node = node.children[0]
    }
    expect(gameStatus(pos)).toBe('checkmate')
    expect(variationLabels(tree).get(node.id)!.san).toBe('Qxf7#')
  })
})

describe('engine score and status', () => {
  const en = reviewMessages.en
  it("labels scores from White's view, mates as #N / #-N", () => {
    expect(evalLabel(35)).toBe('+0.3')
    expect(evalLabel(-120)).toBe('-1.2')
    expect(evalLabel(undefined, 3)).toBe('#3')
    expect(evalLabel(undefined, -2)).toBe('#-2')
    expect(evalLabel()).toBe('—')
    expect(whiteShare(0)).toBe(0.5)
    expect(whiteShare(undefined, 1)).toBe(1)
    expect(whiteShare(undefined, -1)).toBe(0)
    expect(whiteShare(400)).toBeGreaterThan(0.7)
  })

  it('says "Analysing…" until the first depth arrives, then the depth', () => {
    expect(engineStatus({ pending: true, depth: 0, error: false }, en)).toEqual({ text: 'Analysing…', busy: true, error: false })
    expect(engineStatus({ pending: true, depth: 12, error: false }, en).text).toBe('Analysing · depth 12')
    expect(engineStatus({ pending: false, depth: 19, error: false }, en)).toEqual({ text: 'Depth 19', busy: false, error: false })
    expect(engineStatus({ pending: false, depth: 0, error: true }, en).error).toBe(true)
    expect(engineStatus({ pending: true, depth: 0, error: false }, reviewMessages['zh-CN']).text).toBe('分析中…')
  })
})

describe('opening chip name', () => {
  const state = (nameZh?: string): ChipState => ({
    info: { id: 'C20 King\'s Pawn Game: Wayward Queen Attack', code: 'C20', nameEn: "King's Pawn Game: Wayward Queen Attack", nameZh },
    name: nameZh ?? "King's Pawn Game: Wayward Queen Attack",
    code: 'C20', inBook: true, exitPly: null, exitMove: null, exitSide: null, nameOnly: false,
  })
  it('does not mix Chinese and English in one name', () => {
    expect(chipDisplayName(state('王兵开局 · Wayward Queen Attack'), 'zh-CN')).toBe('王兵开局')
    expect(chipDisplayName(state('意大利开局'), 'zh-CN')).toBe('意大利开局')
    expect(chipDisplayName(state(), 'zh-CN')).toBe("King's Pawn Game: Wayward Queen Attack")
    expect(chipDisplayName({ ...state('王兵开局 · Wayward Queen Attack'), name: "King's Pawn Game: Wayward Queen Attack" }, 'en')).toBe("King's Pawn Game: Wayward Queen Attack")
  })
})
