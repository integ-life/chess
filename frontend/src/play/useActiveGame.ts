import { useEffect, useState } from 'react'
import { useAuthStore } from '../auth'
import { usePlayStore } from '../stores/playStore'
import {
  browserStorage, loadSavedLocalGame, onSavedLocalGameChange, replaySavedGame, snapshotLocalGame, writeSavedLocalGame,
  type KeyValueStorage, type SavedLocalGame,
} from './activeGame'

function currentUserId(): number | null {
  return useAuthStore.getState().user?.id ?? null
}

let installed: (() => void) | null = null

/**
 * Mirror the running game vs the computer to localStorage on every change (App mounts this once).
 * Before the first game of this page load (gameId 0) nothing is written, so a reload never wipes the
 * entry it is about to offer.
 */
export function installLocalGamePersistence(storage: KeyValueStorage | null = browserStorage()): () => void {
  if (installed) return installed
  let last = ''
  const unsubscribe = usePlayStore.subscribe((state) => {
    if (state.gameId <= 0) return
    const snap = snapshotLocalGame(state)
    const key = snap ? `${state.gameId}:${snap.moves.join(' ')}:${snap.draftTitle}:${snap.draftNamed}:${snap.config.localBot}` : `${state.gameId}:none`
    if (key === last) return
    last = key
    writeSavedLocalGame(storage, currentUserId(), snap)
  })
  installed = () => {
    unsubscribe()
    installed = null
  }
  return installed
}

/** The saved game vs the computer of this account, kept up to date. */
export function useSavedLocalGame(userId: number | null | undefined): SavedLocalGame | null {
  const [game, setGame] = useState<SavedLocalGame | null>(() => loadSavedLocalGame(browserStorage(), userId))
  useEffect(() => {
    const refresh = () => setGame(loadSavedLocalGame(browserStorage(), userId))
    refresh()
    const off = onSavedLocalGameChange(refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      off()
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [userId])
  return game
}

/** Load the saved game into the play store, unless that very game is already on the board. */
export function resumeSavedLocalGame(game: SavedLocalGame): boolean {
  const state = usePlayStore.getState()
  if (state.gameId > 0 && game.draftGameId && state.draftGameId === game.draftGameId) return true
  const line = replaySavedGame(game)
  if (!line) {
    writeSavedLocalGame(browserStorage(), currentUserId(), null)
    return false
  }
  state.resume({
    config: game.config, initialFen: game.initialFen, positions: line.positions, moves: line.moves,
    draftGameId: game.draftGameId, draftTitle: game.draftTitle, draftCreatedAt: game.draftCreatedAt,
    draftNamed: game.draftNamed, draftPublic: game.draftPublic,
  })
  return true
}

/** Drop the saved game (the unfinished record stays in the library, as before). */
export function abandonSavedLocalGame(userId: number | null | undefined): void {
  writeSavedLocalGame(browserStorage(), userId, null)
}
