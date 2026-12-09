// A failed load must clear the previous analysis (P0-4: the Library used to show the last board after
// "invalid FEN"), so nothing stale can be saved over it.
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../offline/repo', () => ({
  getExploration: vi.fn(async () => undefined),
  saveExploration: vi.fn(async () => undefined),
}))

const { useExploreStore } = await import('./exploreStore')
const { getPublicQipu } = await import('../qipu/publicQipu')
const { START_FEN } = await import('../chess/fen')

function loadGood() {
  useExploreStore.getState().loadQipu(getPublicQipu('classic-opera-1858')!)
  const s = useExploreStore.getState()
  expect(s.loadError).toBeNull()
  expect(s.tree.root.children).toHaveLength(1)
  return s.id
}

function expectReset(previousId: string) {
  const s = useExploreStore.getState()
  expect(s.loadError).toBeTruthy()
  expect(s.tree.rootFen).toBe(START_FEN)
  expect(s.tree.root.children).toHaveLength(0)
  expect(s.currentNodeId).toBe(s.tree.root.id)
  expect(s.title).toBe('')
  expect(s.id).not.toBe(previousId)
  expect(s.persisted).toBe(false)
  expect(s.dirty).toBe(false)
  expect(s.loading).toBe(false)
}

describe('explore store: failed loads clear the previous analysis', () => {
  beforeEach(() => useExploreStore.getState().fresh())

  it('an invalid study (e.g. the old xiangqi records) resets the board', () => {
    const before = loadGood()
    useExploreStore.getState().loadQipu({ format: 'xiangqi-study-v1', id: 'x', title: 'old', summary: 's', tags: [], rootFen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1', line: [{ move: 'h2e2' }] })
    expectReset(before)
  })

  it('an unknown study id resets the board with the given message', () => {
    const before = loadGood()
    useExploreStore.getState().failLoad('not found')
    expectReset(before)
    expect(useExploreStore.getState().loadErrorDetail).toBe('not found')
  })

  it('a saved analysis that cannot be loaded resets the board', async () => {
    const before = loadGood()
    await useExploreStore.getState().load('missing-id')
    expectReset(before)
  })
})
