import { create } from 'zustand'
import type { Color, Move, Position } from '../chess/types'
import { opposite } from '../chess/types'
import { START_FEN, fromFEN, toFEN } from '../chess/fen'
import { isLegal, makeMove } from '../chess/position'
import { lineStatus, resultFromLine } from '../chess/gameEnd'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import { requestEngineMove } from '../api/client'
import type { EngineConfig } from '../api/client'
import { removeGame, saveGame as persistGame } from '../offline/repo'
import { lineToVariationTree } from '../qipu/tree'
import { gameComplete, gameStart } from '../analytics'
import { botMove } from '../landing/bot'
import { STORED_OFFLINE_BOT, STORED_PLAYER, storedBotName } from '../play/playLabels'
import { cancelDeviceSearch, deviceMove } from '../engine/localEngine'
import { EngineCancelled } from '../engine/uci'

export type PlayMode = 'hotseat' | 'ai'

/**
 * Who plays the computer's moves in a local game (2026-12-09):
 * device = Stockfish WASM in a Web Worker (default, works offline); server = chess-api's engine
 * (only when the device engine cannot start); easy = the small in-browser bot (landing/bot.ts),
 * when neither is available. Rated / online games never come through here.
 */
export type EngineKind = 'device' | 'server' | 'easy'

/** Why the game is not on the device engine, for the UI note. */
export type EngineNote = 'fallbackServer' | 'fallbackEasy' | null

export interface PlayConfig {
  mode: PlayMode
  aiLevel: number
  playerColor: Color
  /** the easy bot plays (landing/bot.ts); kept in step with `engine === 'easy'` for saved games and labels */
  localBot?: boolean
  /** absent (older saved games): the device engine, or the easy bot when `localBot` is set */
  engine?: EngineKind
}

export function engineOf(config: Pick<PlayConfig, 'engine' | 'localBot'>): EngineKind {
  return config.engine ?? (config.localBot ? 'easy' : 'device')
}

/** The config with its computer opponent switched to `engine` (localBot follows). */
export function withEngine(config: PlayConfig, engine: EngineKind): PlayConfig {
  return { ...config, engine, localBot: engine === 'easy' }
}


export interface PlayStartOptions {
  initialFen?: string
  /** default title, already in the user's language (play/playLabels.ts defaultGameTitle) */
  draftTitle?: string
}

export interface Score {
  cp?: number
  mate?: number
  engine?: EngineConfig
}

/** An interrupted game vs the computer, replayed (play/activeGame.ts). */
export interface ResumableGame {
  config: PlayConfig
  initialFen: string
  positions: Position[]
  moves: Move[]
  draftGameId: string | null
  draftTitle: string
  draftCreatedAt: number | null
  draftNamed: boolean
  draftPublic: boolean
}

/** Local games are auto-saved from the second half-move on, or at once when the player saves them. */
export const AUTO_SAVE_MIN_PLIES = 2

export function shouldPersistDraft(plies: number, named: boolean): boolean {
  return named || plies >= AUTO_SAVE_MIN_PLIES
}

/** Delay before the offline bot answers, so its move does not land in the same frame as the player's. */
const LOCAL_BOT_DELAY_MS = 350

interface PlayState {
  // positions[i] is the position before move i; the last entry is the current position
  positions: Position[]
  moves: Move[]
  initialFen: string
  /** id of this game's record in the library; every local game has one */
  draftGameId: string | null
  draftTitle: string
  draftCreatedAt: number | null
  draftPublic: boolean
  /** the player saved (named) the game explicitly: it stays saved even below AUTO_SAVE_MIN_PLIES */
  draftNamed: boolean
  /** the record currently exists in the library */
  draftPersisted: boolean
  config: PlayConfig
  thinking: boolean
  engineError: string | null
  /** the game left the device engine (it could not start): shown as a note */
  engineNote: EngineNote
  // the engine's latest evaluation, from White's side
  lastScore: Score | null
  // game counter, used to drop stale engine replies
  gameId: number
  start: (config: PlayConfig, options?: PlayStartOptions) => void
  playUser: (m: Move) => void
  undo: () => void
  /** Continue a game vs the computer that was interrupted (reload, closed tab): play/activeGame.ts. */
  resume: (game: ResumableGame) => void
  /** Undo from the blunder warning: works while the computer is still thinking (its reply is dropped). */
  takeBack: () => void
  /** Save (or rename / share) this game's single library record. Returns its id. */
  saveDraft: (opts: { title: string; isPublic: boolean }) => Promise<string | null>
}

function initial(initialFen = START_FEN) {
  return {
    positions: [fromFEN(initialFen)],
    moves: [] as Move[],
    initialFen,
    draftGameId: null as string | null,
    draftTitle: '',
    draftCreatedAt: null as number | null,
    draftPublic: false,
    draftNamed: false,
    draftPersisted: false,
    thinking: false,
    engineError: null as string | null,
    engineNote: null as EngineNote,
    lastScore: null as Score | null,
  }
}

export function playersForConfig(config: PlayConfig) {
  if (config.mode !== 'ai') {
    return { redPlayer: STORED_PLAYER, blackPlayer: STORED_PLAYER }
  }
  const ai = config.localBot ? STORED_OFFLINE_BOT : storedBotName(config.aiLevel)
  return config.playerColor === 'r'
    ? { redPlayer: STORED_PLAYER, blackPlayer: ai }
    : { redPlayer: ai, blackPlayer: STORED_PLAYER }
}

function offlineNow(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

// Family game_start / game_complete (analytics.ts → GTM), at most once each per local game (gameId).
// Start = the player's first move of a fresh game (not a move after undoing back to the start);
// end = the first checkmate or stalemate of a game whose start was reported. value = half-moves played.
let reportedStart = -1
let reportedEnd = -1

function reportStart(gameId: number, config: PlayConfig, movesBefore: number) {
  if (reportedStart === gameId || movesBefore > 1) return
  reportedStart = gameId
  gameStart(config.mode === 'ai' ? 'vs_ai' : 'two_player')
}

function reportEnd(gameId: number, config: PlayConfig, positions: readonly Position[], moveCount: number) {
  const pos = positions[positions.length - 1]
  const status = lineStatus(positions)
  if (status === 'ongoing' || reportedStart !== gameId || reportedEnd === gameId) return
  reportedEnd = gameId
  if (config.mode !== 'ai') return gameComplete('two_player', undefined, moveCount)
  // checkmate: the side to move has lost; stalemate, repetition, fifty moves, bare material: draw
  const result = status !== 'checkmate' ? 'draw' : opposite(pos.turn) === config.playerColor ? 'win' : 'lose'
  gameComplete('vs_ai', result, moveCount)
}

export const usePlayStore = create<PlayState>((set, get) => {
  // +1 for every computer move request, and again when takeBack cancels one: stale replies are dropped
  let aiRequest = 0

  function current(): Position {
    const { positions } = get()
    return positions[positions.length - 1]
  }

  function aiTurn(): boolean {
    const { config } = get()
    return config.mode === 'ai' && current().turn === opposite(config.playerColor)
  }

  /** Write (or drop) this game's single library record to match the current line. */
  async function syncDraft() {
    const s = get()
    const { config, draftGameId, draftCreatedAt, initialFen, moves, positions, draftNamed } = s
    if (!draftGameId) return
    if (!shouldPersistDraft(moves.length, draftNamed)) {
      // undone back below the auto-save threshold: an abandoned stub is not worth a library row
      if (s.draftPersisted) {
        set({ draftPersisted: false })
        await removeGame(draftGameId)
      }
      return
    }
    const now = Date.now()
    const { redPlayer, blackPlayer } = playersForConfig(config)
    const iccsMoves = moves.map(moveToICCS)
    set({ draftPersisted: true })
    await persistGame({
      id: draftGameId,
      title: s.draftTitle || new Date(draftCreatedAt ?? now).toLocaleDateString(),
      redPlayer,
      blackPlayer,
      result: resultFromLine(positions), // stalemate and the automatic draws are saved as 1/2-1/2
      initialFen,
      moves: iccsMoves,
      tree: lineToVariationTree(iccsMoves, initialFen, { nodeIdPrefix: draftGameId }),
      source: 'play',
      isPublic: s.draftPublic,
      createdAt: draftCreatedAt ?? now,
      updatedAt: now,
      deleted: false,
    })
  }

  function applyBotMove(gameId: number, m: Move, score: Score | null) {
    const nextPos = makeMove(current(), m)
    set((s) => ({
      positions: [...s.positions, nextPos],
      moves: [...s.moves, m],
      thinking: false,
      lastScore: score,
    }))
    void syncDraft()
    reportEnd(gameId, get().config, get().positions, get().moves.length)
  }

  async function localBotTurn(gameId: number, request: number, waitMs = LOCAL_BOT_DELAY_MS) {
    if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs))
    if (get().gameId !== gameId || request !== aiRequest || !aiTurn()) return
    const m = botMove(current())
    if (!m) {
      set({ thinking: false })
      return
    }
    applyBotMove(gameId, m, null)
  }

  const stale = (gameId: number, request: number) => get().gameId !== gameId || request !== aiRequest

  function switchEngine(engine: EngineKind, note: EngineNote) {
    set((s) => ({ config: withEngine(s.config, engine), engineNote: note }))
  }

  async function deviceTurn(gameId: number, request: number) {
    const t0 = Date.now()
    const { initialFen, moves, config } = get()
    try {
      const res = await deviceMove(initialFen, moves.map(moveToICCS), config.aiLevel)
      if (stale(gameId, request)) return
      const m = moveFromICCS(res.bestMove)
      if (!isLegal(current(), m)) throw new Error(`illegal engine move ${res.bestMove}`)
      // shallow levels answer at once: keep a short pause so the move does not land in the player's frame
      const wait = LOCAL_BOT_DELAY_MS - (Date.now() - t0)
      if (wait > 0) await new Promise((r) => setTimeout(r, wait))
      if (stale(gameId, request) || !aiTurn()) return
      applyBotMove(gameId, m, { cp: res.scoreCp, mate: res.scoreMate })
    } catch (err) {
      if (err instanceof EngineCancelled || stale(gameId, request)) return
      // the device engine could not start (or broke): the server engine, or offline the easy bot
      if (offlineNow()) {
        switchEngine('easy', 'fallbackEasy')
        return localBotTurn(gameId, request)
      }
      switchEngine('server', 'fallbackServer')
      return serverTurn(gameId, request)
    }
  }

  async function maybeRequestAI() {
    if (!aiTurn() || lineStatus(get().positions) !== 'ongoing') return
    const { gameId, config } = get()
    const request = ++aiRequest
    set({ thinking: true, engineError: null })
    const engine = engineOf(config)
    if (engine === 'easy') return localBotTurn(gameId, request)
    if (engine === 'device') return deviceTurn(gameId, request)
    return serverTurn(gameId, request)
  }

  async function serverTurn(gameId: number, request: number) {
    const { config } = get()
    try {
      const res = await requestEngineMove(toFEN(current()), config.aiLevel)
      if (get().gameId !== gameId || request !== aiRequest) return // new game or taken back: drop the reply
      const m = moveFromICCS(res.bestMove)
      if (!isLegal(current(), m)) throw new Error(`illegal engine move ${res.bestMove}`)
      applyBotMove(gameId, m, { cp: res.scoreCp, mate: res.scoreMate, engine: res.engine })
    } catch (err) {
      if (get().gameId !== gameId || request !== aiRequest) return
      if (offlineNow()) {
        // the connection dropped mid-game (the device engine had already failed): the easy bot finishes it
        switchEngine('easy', 'fallbackEasy')
        return localBotTurn(gameId, request)
      }
      set({ thinking: false, engineError: err instanceof Error ? err.message : String(err) })
    }
  }

  return {
    ...initial(),
    config: { mode: 'ai', aiLevel: 3, playerColor: 'r', engine: 'device' },
    gameId: 0,
    start: (config, options = {}) => {
      cancelDeviceSearch()
      const now = Date.now()
      const initialFen = options.initialFen ?? START_FEN
      set((s) => ({
        ...initial(initialFen),
        config,
        gameId: s.gameId + 1,
        draftGameId: crypto.randomUUID(),
        draftTitle: options.draftTitle ?? '',
        draftCreatedAt: now,
      }))
      void maybeRequestAI() // the engine moves first when the player has Black
    },
    playUser: (m) => {
      const { thinking, config, moves, positions } = get()
      if (thinking) return
      const currentPos = positions[positions.length - 1]
      const nextPos = makeMove(currentPos, m)
      const nextMoves = [...moves, m]
      set({
        positions: [...positions, nextPos],
        moves: nextMoves,
        engineError: null,
      })
      void syncDraft()
      reportStart(get().gameId, config, moves.length)
      reportEnd(get().gameId, config, get().positions, nextMoves.length)
      void maybeRequestAI()
    },
    takeBack: () => {
      if (get().moves.length === 0) return
      if (get().thinking) {
        aiRequest++ // drop the reply the computer is working on
        cancelDeviceSearch()
        set({ thinking: false })
      }
      get().undo()
    },
    undo: () => {
      const { thinking, config, moves, positions } = get()
      if (thinking || moves.length === 0) return
      // vs computer: back to before the player's last move; two players: one half-move
      let n = 1
      if (config.mode === 'ai') {
        n = current().turn === config.playerColor ? 2 : 1
      }
      n = Math.min(n, moves.length)
      set({
        positions: positions.slice(0, positions.length - n),
        moves: moves.slice(0, moves.length - n),
        lastScore: null,
      })
      void syncDraft()
    },
    resume: (game) => {
      // the device engine continues every interrupted game (it falls back to the server / easy bot by itself)
      const config: PlayConfig = withEngine(game.config, 'device')
      set((s) => ({
        ...initial(game.initialFen),
        positions: game.positions,
        moves: game.moves,
        config,
        gameId: s.gameId + 1,
        draftGameId: game.draftGameId ?? crypto.randomUUID(),
        draftTitle: game.draftTitle,
        draftCreatedAt: game.draftCreatedAt ?? Date.now(),
        draftNamed: game.draftNamed,
        draftPublic: game.draftPublic,
        draftPersisted: shouldPersistDraft(game.moves.length, game.draftNamed),
      }))
      reportedStart = get().gameId // a resumed game is not a new game_start
      void maybeRequestAI() // the computer was to move when the game was interrupted
    },
    saveDraft: async ({ title, isPublic }) => {
      const { draftGameId, draftTitle } = get()
      if (!draftGameId) return null
      set({ draftTitle: title.trim() || draftTitle, draftPublic: isPublic, draftNamed: true })
      await syncDraft()
      return draftGameId
    },
  }
})
