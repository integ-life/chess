// A game vs the computer survives a reload, a closed tab or a sleeping phone (2026-12-09).
// The in-progress game is mirrored to localStorage on every move, one entry per account
// (chess.play.active.v1.u<userId>; guests use the bare key). Play and the app shell offer
// "Continue your game vs … · move N"; leaving never counts as a loss. The entry is dropped when
// the game ends, when the player abandons it, or when a new game replaces it.
import { lineStatus } from '../chess/gameEnd'
import { fromFEN } from '../chess/fen'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import { isLegal, makeMove } from '../chess/position'
import type { Move, Position } from '../chess/types'
import type { PlayConfig } from '../stores/playStore'
import { fillMessage, type PlayText } from '../playI18n'

export const ACTIVE_GAME_KEY = 'chess.play.active.v1'

export interface SavedLocalGame {
  v: 1
  config: PlayConfig
  initialFen: string
  /** ICCS moves of the game so far */
  moves: string[]
  draftGameId: string | null
  draftTitle: string
  draftCreatedAt: number | null
  draftNamed: boolean
  draftPublic: boolean
  updatedAt: number
}

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function browserStorage(): KeyValueStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function activeGameKey(userId: number | null | undefined): string {
  return userId == null ? ACTIVE_GAME_KEY : `${ACTIVE_GAME_KEY}.u${userId}`
}

/** The computer's name for the card: "Stockfish level 3", or the offline bot. */
export function savedGameOpponent(game: SavedLocalGame, text: PlayText): string {
  return game.config.localBot ? text.offlineBot : fillMessage(text.computerLevel, { n: game.config.aiLevel })
}

/** "move N": the move number the game has reached (1 before any move, 2 after 1.e4 e5, …). */
export function moveNumber(plies: number): number {
  return Math.floor(plies / 2) + 1
}

interface PlaySnapshotSource {
  gameId: number
  config: PlayConfig
  initialFen: string
  positions: readonly Position[]
  moves: readonly Move[]
  draftGameId: string | null
  draftTitle: string
  draftCreatedAt: number | null
  draftNamed: boolean
  draftPublic: boolean
}

/** What to keep for the current play state: a running game vs the computer, or null (nothing to resume). */
export function snapshotLocalGame(state: PlaySnapshotSource, now = Date.now()): SavedLocalGame | null {
  if (state.gameId <= 0 || state.config.mode !== 'ai' || state.moves.length === 0) return null
  if (lineStatus(state.positions) !== 'ongoing') return null
  return {
    v: 1,
    config: { ...state.config },
    initialFen: state.initialFen,
    moves: state.moves.map(moveToICCS),
    draftGameId: state.draftGameId,
    draftTitle: state.draftTitle,
    draftCreatedAt: state.draftCreatedAt,
    draftNamed: state.draftNamed,
    draftPublic: state.draftPublic,
    updatedAt: now,
  }
}

/** The saved line replayed; null if it is not a legal, still-running game. */
export function replaySavedGame(game: SavedLocalGame): { positions: Position[]; moves: Move[] } | null {
  try {
    const positions = [fromFEN(game.initialFen)]
    const moves: Move[] = []
    for (const iccs of game.moves) {
      const move = moveFromICCS(iccs)
      const before = positions[positions.length - 1]
      if (!isLegal(before, move)) return null
      moves.push(move)
      positions.push(makeMove(before, move))
    }
    if (lineStatus(positions) !== 'ongoing') return null
    return { positions, moves }
  } catch {
    return null
  }
}

export function parseSavedLocalGame(raw: string | null): SavedLocalGame | null {
  if (!raw) return null
  try {
    const o = JSON.parse(raw) as Partial<SavedLocalGame> | null
    if (!o || o.v !== 1 || typeof o.initialFen !== 'string' || !Array.isArray(o.moves) || o.moves.length === 0) return null
    if (!o.moves.every((m) => typeof m === 'string')) return null
    const c = o.config
    if (!c || c.mode !== 'ai' || typeof c.aiLevel !== 'number' || (c.playerColor !== 'r' && c.playerColor !== 'b')) return null
    const game: SavedLocalGame = {
      v: 1,
      config: { mode: 'ai', aiLevel: c.aiLevel, playerColor: c.playerColor, localBot: !!c.localBot },
      initialFen: o.initialFen,
      moves: o.moves,
      draftGameId: typeof o.draftGameId === 'string' ? o.draftGameId : null,
      draftTitle: typeof o.draftTitle === 'string' ? o.draftTitle : '',
      draftCreatedAt: typeof o.draftCreatedAt === 'number' ? o.draftCreatedAt : null,
      draftNamed: o.draftNamed === true,
      draftPublic: o.draftPublic === true,
      updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : 0,
    }
    return replaySavedGame(game) ? game : null
  } catch {
    return null
  }
}

export function loadSavedLocalGame(storage: KeyValueStorage | null, userId: number | null | undefined): SavedLocalGame | null {
  if (!storage) return null
  try {
    return parseSavedLocalGame(storage.getItem(activeGameKey(userId)))
  } catch {
    return null
  }
}

export function writeSavedLocalGame(storage: KeyValueStorage | null, userId: number | null | undefined, game: SavedLocalGame | null): void {
  if (!storage) return
  try {
    const key = activeGameKey(userId)
    if (game) storage.setItem(key, JSON.stringify(game))
    else storage.removeItem(key)
  } catch {
    // quota / private mode: the game just won't survive a reload
  }
  notifySavedGameListeners()
}

// Same-tab listeners (the storage event only fires in other tabs).
const listeners = new Set<() => void>()
export function onSavedLocalGameChange(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
function notifySavedGameListeners() {
  for (const listener of listeners) listener()
}
