import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Exploration } from '../api/client'
import { START_FEN } from '../chess/fen'
import type { QipuRecord } from '../qipu/format'
import type { VariationTree } from './exploreStore'

const saved: Exploration[] = []
const store = new Map<string, Exploration | Promise<Exploration | undefined>>()
vi.mock('../offline/repo', () => ({
  getExploration: vi.fn(async (id: string) => store.get(id)),
  saveExploration: vi.fn(async (e: Exploration) => { saved.push(e) }),
}))

const { checkTree, useExploreStore } = await import('./exploreStore')

function exploration(id: string, title: string, moves: string[]): Exploration {
  let node = { id: `${id}-root`, move: null as string | null, note: '', children: [] as VariationTree['root'][] }
  const root = node
  moves.forEach((move, i) => {
    const child = { id: `${id}-${i}`, move, note: '', children: [] }
    node.children.push(child)
    node = child
  })
  const tree: VariationTree = { rootFen: START_FEN, root }
  return { id, title, rootFen: START_FEN, tree, createdAt: 1, updatedAt: 2, deleted: false } as Exploration
}

const state = () => useExploreStore.getState()

describe('Analysis store: no leftover state', () => {
  beforeEach(() => {
    store.clear()
    saved.length = 0
    store.set('ruy', exploration('ruy', 'Ruy Lopez', ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5']))
  })

  it('loads a saved analysis', async () => {
    await state().load('ruy')
    expect(state()).toMatchObject({ id: 'ruy', title: 'Ruy Lopez', persisted: true, loadError: null })
  })

  it('a missing analysis does not keep the previous one on screen', async () => {
    await state().load('ruy')
    await state().load('missing')
    expect(state().loadError).toBe('not-found')
    expect(state().id).not.toBe('ruy')
    expect(state().title).toBe('')
    expect(state().tree.root.children).toHaveLength(0)
    expect(state().persisted).toBe(false)
  })

  it('an unreadable analysis (illegal or non-UCI move) resets to a blank board with an error', async () => {
    store.set('bad', exploration('bad', 'Broken', ['e2e4', 'h9g7']))
    store.set('illegal', exploration('illegal', 'Illegal', ['e2e5']))
    await state().load('ruy')
    await state().load('bad')
    expect(state()).toMatchObject({ loadError: 'unreadable', title: '', persisted: false })
    expect(state().tree.root.children).toHaveLength(0)
    await state().load('illegal')
    expect(state().loadError).toBe('unreadable')
  })

  it('a slow load that finishes after a newer one is dropped', async () => {
    let release!: (e: Exploration) => void
    store.set('slow', new Promise<Exploration>((r) => { release = r }))
    const slow = state().load('slow')
    await state().load('ruy')
    release(exploration('slow', 'Slow one', ['d2d4']))
    await slow
    expect(state().id).toBe('ruy')
    expect(state().loading).toBe(false)
  })

  it('a successful load clears an earlier error', async () => {
    await state().load('missing')
    await state().load('ruy')
    expect(state().loadError).toBeNull()
    expect(state().loadErrorDetail).toBeNull()
  })

  it('a bad ?fen= opens a blank analysis with an error instead of crashing', () => {
    state().fresh('not a fen')
    expect(state().loadError).toBe('unreadable')
    expect(state().tree.rootFen).toBe(START_FEN)
    state().fresh(START_FEN)
    expect(state().loadError).toBeNull()
    state().fresh('8/8/8/8/8/8/8/8 w - - 0 1')
    expect(state().loadError).toBe('unreadable')
  })

  it('a library record that fails to load does not keep the previous analysis', async () => {
    await state().load('ruy')
    const broken = { format: 'xiangqi-study-v1', id: 'q', title: 'Old record', summary: '', tags: [], rootFen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1', line: [{ move: 'h2e2' }] } as QipuRecord
    state().loadQipu(broken)
    expect(state().loadError).toBe('unreadable')
    expect(state().id).not.toBe('ruy')
    expect(state().title).toBe('')
  })

  it('saves an empty title as the localized default', async () => {
    state().fresh()
    await state().save('未命名分析')
    expect(saved.at(-1)!.title).toBe('未命名分析')
    expect(state().title).toBe('未命名分析')
  })

  it('checkTree accepts real chess and rejects xiangqi moves', () => {
    expect(() => checkTree(exploration('ok', '', ['e2e4', 'e7e5']).tree as VariationTree)).not.toThrow()
    expect(() => checkTree(exploration('x', '', ['h2e2']).tree as VariationTree)).toThrow()
  })
})
