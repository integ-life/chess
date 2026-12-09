import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Game } from '../api/client'

const saved = new Map<string, Game>()
const removed: string[] = []
const engine = vi.fn()

vi.mock('../offline/repo', () => ({
  saveGame: vi.fn(async (g: Game) => { saved.set(g.id, structuredClone(g)) }),
  removeGame: vi.fn(async (id: string) => { removed.push(id); saved.delete(id) }),
}))
vi.mock('../api/client', () => ({ requestEngineMove: (...a: unknown[]) => engine(...a) }))
vi.mock('../analytics', () => ({ gameStart: vi.fn(), gameComplete: vi.fn() }))

const { usePlayStore, shouldPersistDraft } = await import('./playStore')
const { moveFromICCS } = await import('../chess/notation')

const flush = () => new Promise((r) => setTimeout(r, 0))
const play = async (uci: string) => { usePlayStore.getState().playUser(moveFromICCS(uci)); await flush() }

beforeEach(() => {
  saved.clear()
  removed.length = 0
  engine.mockReset()
})

describe('playStore saving (audit P0-5, P2-5)', () => {
  it('defaults to vs computer, level 3, White', () => {
    expect(usePlayStore.getState().config).toEqual({ mode: 'ai', aiLevel: 3, playerColor: 'r' })
  })

  it('auto-saves from the second half-move, one record per game, private by default', async () => {
    engine.mockResolvedValueOnce({ bestMove: 'e7e5' }).mockResolvedValueOnce({ bestMove: 'b8c6' })
    usePlayStore.getState().start({ mode: 'ai', aiLevel: 3, playerColor: 'r' }, { draftTitle: 'vs Stockfish level 3 · 12/9/2026' })
    const id = usePlayStore.getState().draftGameId!
    await play('e2e4')
    await flush()
    expect(usePlayStore.getState().moves).toHaveLength(2)
    expect([...saved.keys()]).toEqual([id])
    expect(saved.get(id)).toMatchObject({ title: 'vs Stockfish level 3 · 12/9/2026', isPublic: false, redPlayer: '玩家', blackPlayer: '电脑(3级)', moves: ['e2e4', 'e7e5'] })
  })

  it('saving from the sheet updates the auto-saved record instead of creating a second one', async () => {
    engine.mockResolvedValueOnce({ bestMove: 'e7e5' }).mockResolvedValueOnce({ bestMove: 'g8f6' })
    usePlayStore.getState().start({ mode: 'ai', aiLevel: 5, playerColor: 'r' }, { draftTitle: 'auto' })
    const { draftGameId: id, draftCreatedAt } = usePlayStore.getState()
    await play('e2e4'); await flush()
    const returned = await usePlayStore.getState().saveDraft({ title: 'My game', isPublic: false })
    expect(returned).toBe(id)
    expect(saved.size).toBe(1)
    expect(saved.get(id!)).toMatchObject({ title: 'My game', isPublic: false, createdAt: draftCreatedAt })
    // share it, then play on: the next auto-save keeps the title and the public flag
    await usePlayStore.getState().saveDraft({ title: 'My game', isPublic: true })
    await play('g1f3'); await flush()
    expect(saved.size).toBe(1)
    expect(saved.get(id!)).toMatchObject({ title: 'My game', isPublic: true, moves: ['e2e4', 'e7e5', 'g1f3', 'g8f6'] })
  })

  it('auto-saves two-player games too, and drops the stub when undone below two half-moves', async () => {
    usePlayStore.getState().start({ mode: 'hotseat', aiLevel: 3, playerColor: 'r' }, { draftTitle: 'Game' })
    const id = usePlayStore.getState().draftGameId!
    await play('e2e4')
    expect(saved.size).toBe(0)
    await play('e7e5')
    expect(saved.get(id)).toMatchObject({ redPlayer: '玩家', blackPlayer: '玩家', isPublic: false })
    usePlayStore.getState().undo(); await flush()
    expect(saved.size).toBe(0)
    expect(removed).toEqual([id])
    expect(usePlayStore.getState().draftPersisted).toBe(false)
  })

  it('a game saved explicitly stays saved even with one half-move', async () => {
    usePlayStore.getState().start({ mode: 'hotseat', aiLevel: 3, playerColor: 'r' })
    await play('d2d4')
    const id = await usePlayStore.getState().saveDraft({ title: 'Opening idea', isPublic: false })
    expect(saved.get(id!)).toMatchObject({ title: 'Opening idea', moves: ['d2d4'] })
    expect(shouldPersistDraft(1, true)).toBe(true)
    expect(shouldPersistDraft(1, false)).toBe(false)
  })
})

describe('offline bot (audit P1-13)', () => {
  it('the local bot answers without the server engine', async () => {
    usePlayStore.getState().start({ mode: 'ai', aiLevel: 3, playerColor: 'r', localBot: true })
    await play('e2e4')
    expect(usePlayStore.getState().thinking).toBe(true)
    await new Promise((r) => setTimeout(r, 500))
    const s = usePlayStore.getState()
    expect(engine).not.toHaveBeenCalled()
    expect(s.thinking).toBe(false)
    expect(s.moves).toHaveLength(2)
    expect(saved.get(s.draftGameId!)).toMatchObject({ blackPlayer: '电脑(离线)' })
  })

  it('when the engine request fails because the connection dropped, the local bot takes over', async () => {
    const nav = globalThis.navigator
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true })
    try {
      engine.mockRejectedValue(new Error('Failed to fetch'))
      usePlayStore.getState().start({ mode: 'ai', aiLevel: 3, playerColor: 'r' })
      await play('d2d4')
      await new Promise((r) => setTimeout(r, 500))
      const s = usePlayStore.getState()
      expect(s.engineError).toBeNull()
      expect(s.config.localBot).toBe(true)
      expect(s.moves).toHaveLength(2)
    } finally {
      Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true })
    }
  })
})

describe('takeBack (blunder warning undo)', () => {
  it('cancels the pending engine reply and returns to before the player move', async () => {
    let resolve!: (v: { bestMove: string; engine: { name: string; protocol: string } }) => void
    engine.mockReturnValueOnce(new Promise((r) => { resolve = r }))
    usePlayStore.getState().start({ mode: 'ai', aiLevel: 1, playerColor: 'r' })
    usePlayStore.getState().playUser(moveFromICCS('e2e4'))
    expect(usePlayStore.getState().thinking).toBe(true)
    usePlayStore.getState().takeBack()
    expect(usePlayStore.getState().moves).toHaveLength(0)
    expect(usePlayStore.getState().thinking).toBe(false)
    resolve({ bestMove: 'e7e5', engine: { name: 'test', protocol: 'uci' } })
    await flush()
    expect(usePlayStore.getState().moves).toHaveLength(0)
  })

  it('cancels the offline bot too', async () => {
    usePlayStore.getState().start({ mode: 'ai', aiLevel: 1, playerColor: 'r', localBot: true })
    usePlayStore.getState().playUser(moveFromICCS('e2e4'))
    usePlayStore.getState().takeBack()
    await new Promise((r) => setTimeout(r, 450))
    expect(usePlayStore.getState().moves).toHaveLength(0)
    expect(usePlayStore.getState().thinking).toBe(false)
  })

  it('undoes one half-move in a two-player game', async () => {
    usePlayStore.getState().start({ mode: 'hotseat', aiLevel: 1, playerColor: 'r' })
    await play('e2e4')
    await play('e7e5')
    usePlayStore.getState().takeBack()
    expect(usePlayStore.getState().moves).toHaveLength(1)
  })
})
