import { describe, expect, it } from 'vitest'
import { qipuToVariationTree, type QipuRecord } from './format'

const record = (line: QipuRecord['line']): QipuRecord => ({ format: 'chess-study-v1', id: 't', title: 't', summary: 'summary', tags: [], line })

describe('study format', () => {
  it('builds a tree whose root note is the summary and whose moves carry their notes', () => {
    const tree = qipuToVariationTree(record([{ move: 'e2e4', note: 'centre' }, { move: 'e7e5' }]))
    expect(tree.root.note).toBe('summary')
    expect(tree.root.children.map((n) => n.move)).toEqual(['e2e4'])
    expect(tree.root.children[0].note).toBe('centre')
    expect(tree.currentNodeId).toBe(tree.root.id)
  })

  it('imports a variation on move k as a sibling of move k + 1', () => {
    const tree = qipuToVariationTree(record([
      { move: 'e2e4', variations: [[{ move: 'c7c5', note: 'Sicilian' }]] },
      { move: 'e7e5' },
    ]))
    const replies = tree.root.children[0].children
    expect(replies.map((n) => n.move)).toEqual(['e7e5', 'c7c5'])
    expect(replies[1].note).toBe('Sicilian')
  })

  it('rejects a move with no piece on its from-square', () => {
    expect(() => qipuToVariationTree(record([{ move: 'e4e5' }]))).toThrow('no piece on its from-square')
  })

  it('rejects an illegal move instead of building a broken tree', () => {
    expect(() => qipuToVariationTree(record([{ move: 'e2e5' }]))).toThrow('illegal')
    // the xiangqi residue (an ICCS cannon move) is not a chess move at all
    expect(() => qipuToVariationTree(record([{ move: 'h2e2' }]))).toThrow()
  })
})
