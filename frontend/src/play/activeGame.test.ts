import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Game } from '../api/client'

const saved = new Map<string, Game>()
const engine = vi.fn()

vi.mock('../offline/repo', () => ({
  saveGame: vi.fn(async (g: Game) => { saved.set(g.id, structuredClone(g)) }),
  removeGame: vi.fn(async (id: string) => { saved.delete(id) }),
}))
vi.mock('../api/client', () => ({ requestEngineMove: (...a: unknown[]) => engine(...a) }))
vi.mock('../analytics', () => ({ gameStart: vi.fn(), gameComplete: vi.fn() }))

const { usePlayStore } = await import('../stores/playStore')
const { useAuthStore } = await import('../auth')
const { moveFromICCS } = await import('../chess/notation')
const {
  ACTIVE_GAME_KEY, activeGameKey, loadSavedLocalGame, moveNumber, parseSavedLocalGame, writeSavedLocalGame,
} = await import('./activeGame')
const { installLocalGamePersistence, resumeSavedLocalGame } = await import('./useActiveGame')

class MemoryStorage {
  data = new Map<string, string>()
  getItem(k: string) { return this.data.get(k) ?? null }
  setItem(k: string, v: string) { this.data.set(k, v) }
  removeItem(k: string) { this.data.delete(k) }
}

const flush = () => new Promise((r) => setTimeout(r, 0))
const play = async (uci: string) => { usePlayStore.getState().playUser(moveFromICCS(uci)); await flush() }

beforeEach(() => {
  saved.clear()
  engine.mockReset()
  useAuthStore.setState({ user: { id: 42, username: 'p', createdAt: 0 } })
})

describe('active game storage', () => {
  it('keys the entry per account, guests unscoped', () => {
    expect(activeGameKey(7)).toBe(`${ACTIVE_GAME_KEY}.u7`)
    expect(activeGameKey(null)).toBe(ACTIVE_GAME_KEY)
  })

  it('move N is the move number reached', () => {
    expect(moveNumber(0)).toBe(1)
    expect(moveNumber(1)).toBe(1)
    expect(moveNumber(2)).toBe(2)
    expect(moveNumber(44)).toBe(23)
  })

  it('rejects junk, illegal lines and finished games', () => {
    expect(parseSavedLocalGame('nope')).toBeNull()
    const base = { v: 1, config: { mode: 'ai', aiLevel: 3, playerColor: 'r' }, initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', draftGameId: 'g', draftTitle: '', draftCreatedAt: 1, updatedAt: 1 }
    expect(parseSavedLocalGame(JSON.stringify({ ...base, moves: ['e2e5'] }))).toBeNull()
    expect(parseSavedLocalGame(JSON.stringify({ ...base, moves: ['f2f3', 'e7e5', 'g2g4', 'd8h4'] }))).toBeNull() // fool's mate: over
    expect(parseSavedLocalGame(JSON.stringify({ ...base, config: { mode: 'hotseat', aiLevel: 1, playerColor: 'r' }, moves: ['e2e4'] }))).toBeNull()
    expect(parseSavedLocalGame(JSON.stringify({ ...base, moves: ['e2e4', 'e7e5'] }))?.moves).toEqual(['e2e4', 'e7e5'])
  })
})

describe('a game vs the computer survives a reload', () => {
  it('mirrors every move, resumes the same game, clears on a new game', async () => {
    const storage = new MemoryStorage()
    const uninstall = installLocalGamePersistence(storage)
    try {
      engine.mockResolvedValueOnce({ bestMove: 'e7e5' })
      usePlayStore.getState().start({ mode: 'ai', aiLevel: 5, playerColor: 'r' }, { draftTitle: 'vs Stockfish level 5' })
      const id = usePlayStore.getState().draftGameId
      await play('e2e4')
      await flush()
      const entry = loadSavedLocalGame(storage, 42)
      expect(entry).toMatchObject({ moves: ['e2e4', 'e7e5'], draftGameId: id, config: { aiLevel: 5, playerColor: 'r' } })
      expect(storage.getItem(activeGameKey(43))).toBeNull() // another account sees nothing

      // "reload": a fresh store would be empty; simulate by starting a hotseat game, then restore
      const copy = loadSavedLocalGame(storage, 42)!
      usePlayStore.setState({ gameId: 0 })
      expect(resumeSavedLocalGame(copy)).toBe(true)
      const s = usePlayStore.getState()
      expect(s.moves).toHaveLength(2)
      expect(s.draftGameId).toBe(id) // the same library record continues
      expect(s.config.aiLevel).toBe(5)

      // a new game replaces the saved one
      usePlayStore.getState().start({ mode: 'hotseat', aiLevel: 1, playerColor: 'r' })
      expect(loadSavedLocalGame(storage, 42)).toBeNull()
    } finally {
      uninstall()
    }
  })

  it('re-asks the engine when it was the computer to move', async () => {
    const storage = new MemoryStorage()
    usePlayStore.setState({ gameId: 0 })
    writeSavedLocalGame(storage, 42, parseSavedLocalGame(JSON.stringify({ v: 1, config: { mode: 'ai', aiLevel: 2, playerColor: 'r' }, initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['e2e4'], draftGameId: 'g1', draftTitle: 't', draftCreatedAt: 1, updatedAt: 1 })))
    engine.mockResolvedValueOnce({ bestMove: 'c7c5' })
    resumeSavedLocalGame(loadSavedLocalGame(storage, 42)!)
    await flush()
    await flush()
    expect(engine).toHaveBeenCalledTimes(1)
    expect(usePlayStore.getState().moves.map((m) => m.to)).toHaveLength(2)
  })

  it('clears the entry when the game ends', async () => {
    const storage = new MemoryStorage()
    const uninstall = installLocalGamePersistence(storage)
    try {
      engine.mockResolvedValueOnce({ bestMove: 'e7e5' }).mockResolvedValueOnce({ bestMove: 'b8c6' }).mockResolvedValueOnce({ bestMove: 'g8f6' })
      usePlayStore.getState().start({ mode: 'ai', aiLevel: 1, playerColor: 'r' })
      await play('e2e4')
      await flush()
      await play('f1c4')
      await flush()
      await play('d1h5')
      await flush()
      expect(loadSavedLocalGame(storage, 42)?.moves).toHaveLength(6)
      await play('h5f7') // Scholar's mate
      await flush()
      expect(loadSavedLocalGame(storage, 42)).toBeNull()
    } finally {
      uninstall()
    }
  })
})
