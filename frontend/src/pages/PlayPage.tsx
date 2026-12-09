import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  cancelOnlineMatch,
  createOnlineRoom,
  getOnlineMatch,
  joinOnlineRoom,
  playOnlineMove,
  resumeOnlineMatch,
  resignOnlineMatch,
  startOnlineMatch,
  onlineDrawAction,
} from '../api/client'
import { drawOfferView } from '../play/drawOffer'
import { listPublicGames } from '../api/client'
import type { OnlineMatch } from '../api/client'
import type { Game } from '../api/client'
import { getExploration, saveExploration } from '../offline/repo'
import { listGames as listLocalGames } from '../offline/repo'
import { syncNow, useSyncStore } from '../offline/syncQueue'
import { fromFEN } from '../chess/fen'
import { makeMove } from '../chess/position'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import MoveList from '../components/MoveList'
import GameStage from '../components/GameStage'
import { useGameSounds } from '../audio'
import BlunderWarning, { BlunderWarningSetting } from '../components/BlunderWarning'
import { blunderWarningActive } from '../play/blunderTrigger'
import { useGameEndView } from '../play/useGameEndView'
import OpeningChip from '../components/OpeningChip'
import { bookAlternatives, openingChipState } from '../opening/chipState'
import { useOpeningTrace } from '../opening/useOpeningTrace'
import { endStatusLine } from '../play/endCopy'
import { labFixture, type LabView } from '../dev/mateLab'
import { engineOf, usePlayStore, withEngine } from '../stores/playStore'
import type { PlayConfig } from '../stores/playStore'
import { preloadEngine } from '../engine/localEngine'
import { engineMessages } from '../engine/engineI18n'
import { EngineLicence, EngineLoadingNote, OnDeviceBadge } from '../engine/EngineUi'
import type { Locale } from '../i18n'
import { useAuthStore } from '../auth'
import { appendLineToNode } from '../stores/exploreStore'
import type { VariationTree } from '../stores/exploreStore'
import { gameStatus } from '../chess/movegen'
import { lineStatus, resolveGameEnd } from '../chess/gameEnd'
import { moveToDisplay } from '../chess/notation'
import type { Move } from '../chess/types'
import { useI18n } from '../i18n'
import { fillMessage, playMessages, type PlayText } from '../playI18n'
import {
  HISTORY_CATEGORIES, categoryLabel, defaultGameTitle, displayGameTitle, displayPlayerName,
  moveCountLabel, resultLabel, sideName,
} from '../play/playLabels'
import SaveGameSheet from '../play/SaveGameSheet'
import ContinueGameCard from '../play/ContinueGameCard'
import OpponentAwayBanner from '../play/OpponentAwayBanner'
import { abandonSavedLocalGame, resumeSavedLocalGame, useSavedLocalGame } from '../play/useActiveGame'

type PlayTab = 'game' | 'history'
type HistoryScope = 'mine' | 'public'
const TIME_OPTIONS = [3, 5, 10, 15, 30] as const
const INCREMENT_OPTIONS = [5, 10, 15, 30, 60] as const

function formatClock(ms: number): string {
  const safe = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function buildOnlineLine(match: OnlineMatch | null) {
  if (!match) return null
  const moves = match.moves.map(moveFromICCS)
  const positions = [fromFEN(match.initialFen)]
  for (const move of moves) {
    positions.push(makeMove(positions[positions.length - 1], move))
  }
  return { positions, moves }
}

function notificationSupported(): boolean {
  return 'Notification' in window
}

async function ensureMatchNotificationPermission(): Promise<boolean> {
  if (!notificationSupported()) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  try {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  } catch (err) {
    console.warn('Notification permission request failed', err)
    return false
  }
}

async function showGameNotification(title: string, options: NotificationOptions) {
  if (!notificationSupported() || Notification.permission !== 'granted') return

  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration && 'showNotification' in registration) {
        await registration.showNotification(title, options)
        return
      }
    } catch (err) {
      console.warn('Service worker notification failed', err)
    }
  }

  try {
    const notification = new Notification(title, options)
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
  } catch (err) {
    console.warn('Page notification failed', err)
  }
}

async function notifyMatchReady(match: OnlineMatch, text: PlayText) {
  const level = match.opponentType === 'bot' ? match.botLevel : null
  const opponent =
    displayPlayerName(match.playerColor === 'r' ? match.blackPlayer : match.redPlayer, text, level) ||
    (match.opponentType === 'bot' ? text.computer : text.opponent)
  await showGameNotification(text.matchReadyTitle, {
    body: fillMessage(text.matchReadyBody, { opponent }),
    icon: '/app-icon-192.png',
    tag: `chess-match-${match.id}`,
  })
}

function matchWinnerColor(match: OnlineMatch): 'r' | 'b' | null {
  if (match.result === '1-0') return 'r'
  if (match.result === '0-1') return 'b'
  return null
}

async function notifyOpponentResigned(match: OnlineMatch, text: PlayText) {
  if (match.resultReason !== 'resign' || matchWinnerColor(match) !== match.playerColor) return
  await showGameNotification(text.opponentResignedTitle, {
    body: text.opponentResignedBody,
    icon: '/app-icon-192.png',
    tag: `chess-resign-${match.id}`,
  })
}

function OnlineClockBar({ match, text }: { match: OnlineMatch; text: PlayText }) {
  const redActive = match.status === 'active' && match.turn === 'r' && !match.botThinking
  const blackActive = match.status === 'active' && match.turn === 'b' && !match.botThinking
  const clockClass = (active: boolean, color: 'r' | 'b') =>
    `flex min-w-0 flex-1 items-center justify-between rounded-md border px-3 py-2 ${
      active
        ? color === 'r'
          ? 'border-amber-500 bg-amber-50 text-amber-950 ring-1 ring-amber-400'
          : 'border-gray-700 bg-gray-800 text-white'
        : 'border-amber-200 bg-white text-gray-600'
    }`

  return (
    <div className="mb-2 flex gap-2 text-sm">
      <div className={clockClass(redActive, 'r')}>
        <span className="truncate font-medium">{text.white}: {sideName(match.redPlayer, 'r', text, match.playerColor === 'b' && match.opponentType === 'bot' ? match.botLevel : null)}</span>
        <span className="ml-2 shrink-0 font-mono text-lg font-bold">{formatClock(match.redTimeMs)}</span>
      </div>
      <div className={clockClass(blackActive, 'b')}>
        <span className="truncate font-medium">{text.black}: {displayPlayerName(match.blackPlayer, text, match.playerColor === 'r' && match.opponentType === 'bot' ? match.botLevel : null) || '…'}</span>
        <span className="ml-2 shrink-0 font-mono text-lg font-bold">{formatClock(match.blackTimeMs)}</span>
      </div>
    </div>
  )
}

/** The bot's side of the board in a local game: its name, and a steady "thinking" pill (P2-12). */
function BotStrip({ name, thinking, text, onDevice, locale }: { name: string; thinking: boolean; text: PlayText; onDevice: boolean; locale: Locale }) {
  return (
    <div className="mb-2 flex h-8 items-center justify-between gap-2 text-sm" data-testid="bot-strip">
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate font-medium text-amber-950">{name}</span>
        {onDevice && <OnDeviceBadge locale={locale} />}
      </span>
      {thinking && onDevice && <EngineLoadingNote locale={locale} className="ml-auto" />}
      {thinking && (
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900" role="status">
          <span className="inline-flex gap-0.5" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-700 [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-700 [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-700" />
          </span>
          {text.engineThinking}
        </span>
      )}
    </div>
  )
}

export default function PlayPage() {
  const { locale } = useI18n()
  const text = playMessages[locale]
  const {
    positions, moves, initialFen, config, thinking, engineError, engineNote, lastScore, start, playUser, undo, takeBack, saveDraft,
    draftGameId, draftTitle, draftPublic, draftPersisted, gameId: localGameId,
  } = usePlayStore()
  const [draft, setDraft] = useState<PlayConfig>(config)
  const [branchError, setBranchError] = useState<string | null>(null)
  const [onlineMatch, setOnlineMatch] = useState<OnlineMatch | null>(null)
  const [matching, setMatching] = useState(false)
  const [cancelingOnline, setCancelingOnline] = useState(false)
  const [onlineError, setOnlineError] = useState<string | null>(null)
  const [roomCodeInput, setRoomCodeInput] = useState('')
  const [inviteCopied, setInviteCopied] = useState(false)
  const [initialMinutes, setInitialMinutes] = useState(10)
  const [incrementSeconds, setIncrementSeconds] = useState(15)
  const [tab, setTab] = useState<PlayTab>('game')
  const [historyScope, setHistoryScope] = useState<HistoryScope>('mine')
  const [history, setHistory] = useState<Game[] | null>(null)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [historyCategory, setHistoryCategory] = useState('')
  const [historyQuery, setHistoryQuery] = useState('')
  const [localGameStarted, setLocalGameStarted] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [savedGameId, setSavedGameId] = useState<string | null>(null)
  const [confirmResign, setConfirmResign] = useState(false)
  // batch B: the ply at which this client offered a draw, per match (one offer per side per move)
  const [myDrawOffer, setMyDrawOffer] = useState<{ matchId: string; ply: number } | null>(null)
  const [setupOpen, setSetupOpen] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const online = useSyncStore((s) => s.online)
  const user = useAuthStore((s) => s.user)
  const savedLocalGame = useSavedLocalGame(user?.id)
  const startedContinuation = useRef<string | null>(null)
  const savedBranchLine = useRef<string | null>(null)
  const notifiedMatchId = useRef<string | null>(null)
  const notifiedResignMatchId = useRef<string | null>(null)
  const onlineRequestSeq = useRef(0)
  const cancelPendingOnline = useRef(false)
  const attemptedResume = useRef(false)
  const textRef = useRef(text)
  textRef.current = text

  // Dev-only gate harness (design acceptance shots): ?lab=<fixture>&view=winner|loser|neutral
  const lab = import.meta.env.DEV ? labFixture(params.get('lab')) : null
  const labView = (params.get('view') as LabView | null) ?? 'winner'
  const continuationFen = lab ? null : params.get('fen')
  const roomCodeParam = params.get('room')
  const continuationExploreId = params.get('explore')
  const continuationNodeId = params.get('node')
  const saveBranch = params.get('saveBranch') === '1'
  const continuationKey = params.toString()
  const continuationTurn = useMemo(() => {
    if (!continuationFen) return null
    try {
      return fromFEN(continuationFen).turn
    } catch {
      return null
    }
  }, [continuationFen])

  const onlineLine = useMemo(() => buildOnlineLine(onlineMatch), [onlineMatch])
  const inviteUrl = useMemo(() => {
    if (!onlineMatch?.roomCode) return ''
    return `${window.location.origin}${window.location.pathname}#/play?room=${onlineMatch.roomCode}`
  }, [onlineMatch?.roomCode])

  // the vs-computer board is up: start the on-device engine now, so the first reply does not wait for it
  const wantsEngine = !onlineMatch && (localGameStarted ? config.mode : draft.mode) === 'ai'
  useEffect(() => {
    if (wantsEngine) preloadEngine()
  }, [wantsEngine])

  useEffect(() => {
    if (attemptedResume.current || !online || onlineMatch || localGameStarted) return
    if (roomCodeParam || continuationFen || lab) return
    attemptedResume.current = true
    let cancelled = false
    let settled = false
    void resumeOnlineMatch()
      .then((next) => {
        settled = true
        if (cancelled || !next) return
        setOnlineMatch(next)
        setOnlineError(null)
        setRoomCodeInput(next.roomCode ?? '')
      })
      .catch((err) => {
        settled = true
        if (!cancelled) setOnlineError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
      // interrupted before the answer landed (StrictMode re-run, a dependency change): let the next run retry,
      // or the game in progress would never come back
      if (!settled) attemptedResume.current = false
    }
  }, [continuationFen, lab, localGameStarted, online, onlineMatch, roomCodeParam])

  useEffect(() => {
    if (!onlineMatch || onlineMatch.status !== 'active') return
    if (notifiedMatchId.current === onlineMatch.id) return
    notifiedMatchId.current = onlineMatch.id
    void notifyMatchReady(onlineMatch, textRef.current)
  }, [onlineMatch])

  useEffect(() => {
    if (!onlineMatch || onlineMatch.status !== 'finished') return
    if (notifiedResignMatchId.current === onlineMatch.id) return
    notifiedResignMatchId.current = onlineMatch.id
    void notifyOpponentResigned(onlineMatch, textRef.current)
  }, [onlineMatch])

  useEffect(() => {
    if (!onlineMatch || onlineMatch.status === 'finished') return
    let cancelled = false
    const id = window.setInterval(() => {
      void getOnlineMatch(onlineMatch.id)
        .then((next) => {
          if (!cancelled) {
            setOnlineMatch(next)
            setOnlineError(null)
          }
        })
        .catch((err) => {
          if (!cancelled) setOnlineError(err instanceof Error ? err.message : String(err))
        })
    }, 1000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [onlineMatch])

  const loadHistory = useCallback(async () => {
    if (historyScope === 'mine') {
      if (online) await syncNow()
      return listLocalGames()
    }
    return listPublicGames({ category: historyCategory, q: historyQuery, sort: 'newest' })
  }, [historyCategory, historyQuery, historyScope, online])

  useEffect(() => {
    if (tab !== 'history') return
    let cancelled = false
    void loadHistory()
      .then((rows) => {
        if (!cancelled) {
          setHistory(rows)
          setHistoryError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) setHistoryError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [loadHistory, tab])

  useEffect(() => {
    if (!roomCodeParam || onlineMatch) return
    let cancelled = false
    setMatching(true)
    void joinOnlineRoom(roomCodeParam)
      .then((next) => {
        if (!cancelled) {
          setOnlineMatch(next)
          setRoomCodeInput(next.roomCode ?? roomCodeParam)
          setOnlineError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) setOnlineError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!cancelled) setMatching(false)
      })
    return () => {
      cancelled = true
    }
  }, [onlineMatch, roomCodeParam])

  useEffect(() => {
    if (!lab || startedContinuation.current === continuationKey) return
    startedContinuation.current = continuationKey
    const fen = labView === 'loser' && lab.loser ? lab.loser.fen : lab.fen
    const turn = fromFEN(fen).turn
    const nextDraft: PlayConfig = labView === 'neutral' ? { ...config, mode: 'hotseat' } : { ...config, mode: 'ai', playerColor: turn }
    setDraft(nextDraft)
    setLocalGameStarted(true)
    start(nextDraft, { initialFen: fen, draftTitle: `lab ${lab.id}` })
    ;(window as unknown as { __mateLab?: unknown }).__mateLab = { fixture: lab, view: labView }
  }, [config, continuationKey, lab, labView, start])

  useEffect(() => {
    if (!continuationFen || !continuationTurn || startedContinuation.current === continuationKey) return
    startedContinuation.current = continuationKey
    const nextDraft: PlayConfig = withEngine({ ...config, mode: 'ai', playerColor: continuationTurn }, 'device')
    setDraft(nextDraft)
    setLocalGameStarted(true)
    start(nextDraft, {
      initialFen: continuationFen,
      draftTitle: defaultGameTitle({ kind: 'continued', mode: 'ai', aiLevel: nextDraft.aiLevel, at: Date.now(), locale }, textRef.current),
    })
  }, [config, continuationFen, continuationKey, continuationTurn, locale, start])

  useEffect(() => {
    if (!saveBranch || !continuationExploreId || !continuationNodeId || moves.length === 0) return
    const iccsMoves = moves.map(moveToICCS)
    const saveKey = `${continuationExploreId}:${continuationNodeId}:${iccsMoves.join(',')}`
    if (savedBranchLine.current === saveKey) return
    savedBranchLine.current = saveKey
    let cancelled = false
    void getExploration(continuationExploreId)
      .then(async (exploration) => {
        if (!exploration || cancelled) return
        const result = appendLineToNode(exploration.tree as VariationTree, continuationNodeId, iccsMoves)
        if (!result) throw new Error(textRef.current.branchNodeMissing)
        if (!result.changed) return
        await saveExploration({
          ...exploration,
          tree: { ...result.tree, currentNodeId: result.currentNodeId },
          updatedAt: Date.now(),
        })
        if (!cancelled) setBranchError(null)
      })
      .catch((err) => {
        if (!cancelled) setBranchError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [continuationExploreId, continuationNodeId, moves, saveBranch])

  // a new game drops the "saved" note of the previous one
  useEffect(() => {
    setSavedGameId(null)
    setSaveOpen(false)
  }, [localGameId])

  async function submitSave(opts: { title: string; isPublic: boolean }) {
    const id = await saveDraft(opts)
    setSaveOpen(false)
    if (id) setSavedGameId(id)
  }

  function startLocalGame(next: PlayConfig = draft) {
    // vs computer runs on the device engine (Stockfish WASM); it falls back to the server / easy bot by itself
    const cfg: PlayConfig = withEngine(next, 'device')
    setOnlineMatch(null)
    setOnlineError(null)
    setLocalGameStarted(true)
    setSetupOpen(false)
    setConfirmResign(false)
    start(cfg, { draftTitle: defaultGameTitle({ mode: cfg.mode, aiLevel: cfg.aiLevel, localBot: cfg.localBot, at: Date.now(), locale }, text) })
  }

  /** A move on the start-position preview starts the game set up in the panel, with that move. */
  function playFromPreview(m: Move) {
    startLocalGame()
    usePlayStore.getState().playUser(m)
  }

  async function matchOnline() {
    const requestSeq = ++onlineRequestSeq.current
    cancelPendingOnline.current = false
    void ensureMatchNotificationPermission()
    setLocalGameStarted(false)
    setMatching(true)
    setOnlineError(null)
    try {
      const next = await startOnlineMatch(draft.aiLevel, {
        initialTimeMs: initialMinutes * 60 * 1000,
        incrementMs: incrementSeconds * 1000,
      })
      if (cancelPendingOnline.current || requestSeq !== onlineRequestSeq.current) {
        if (next.status === 'waiting') await cancelOnlineMatch(next.id).catch(() => undefined)
        return
      }
      setOnlineMatch(next)
    } catch (err) {
      if (requestSeq === onlineRequestSeq.current) {
        setOnlineError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (requestSeq === onlineRequestSeq.current) setMatching(false)
    }
  }

  async function createRoom() {
    const requestSeq = ++onlineRequestSeq.current
    cancelPendingOnline.current = false
    void ensureMatchNotificationPermission()
    setLocalGameStarted(false)
    setMatching(true)
    setOnlineError(null)
    setInviteCopied(false)
    try {
      const next = await createOnlineRoom({
        initialTimeMs: initialMinutes * 60 * 1000,
        incrementMs: incrementSeconds * 1000,
      })
      if (cancelPendingOnline.current || requestSeq !== onlineRequestSeq.current) {
        if (next.status === 'waiting') await cancelOnlineMatch(next.id).catch(() => undefined)
        return
      }
      setOnlineMatch(next)
      setRoomCodeInput(next.roomCode ?? '')
    } catch (err) {
      if (requestSeq === onlineRequestSeq.current) {
        setOnlineError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (requestSeq === onlineRequestSeq.current) setMatching(false)
    }
  }

  async function joinRoom() {
    const code = roomCodeInput.trim()
    if (!code) return
    void ensureMatchNotificationPermission()
    setLocalGameStarted(false)
    setMatching(true)
    setOnlineError(null)
    try {
      const next = await joinOnlineRoom(code)
      setOnlineMatch(next)
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : String(err))
    } finally {
      setMatching(false)
    }
  }

  async function copyInviteLink() {
    if (!inviteUrl) return
    await navigator.clipboard.writeText(inviteUrl)
    setInviteCopied(true)
  }

  async function cancelOnlineWaiting() {
    cancelPendingOnline.current = true
    onlineRequestSeq.current += 1
    setMatching(false)
    setOnlineError(null)
    if (!onlineMatch || onlineMatch.status !== 'waiting') {
      setOnlineMatch(null)
      return
    }
    setCancelingOnline(true)
    try {
      await cancelOnlineMatch(onlineMatch.id)
      setOnlineMatch(null)
      setRoomCodeInput('')
      setInviteCopied(false)
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : String(err))
    } finally {
      setCancelingOnline(false)
    }
  }

  async function playOnline(m: Parameters<typeof playUser>[0]) {
    if (!onlineMatch || onlineMatch.status !== 'active') return
    setOnlineError(null)
    try {
      const next = await playOnlineMove(onlineMatch.id, moveToICCS(m))
      setOnlineMatch(next)
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : String(err))
    }
  }

  async function resignOnline() {
    if (!onlineMatch) return
    setConfirmResign(false)
    try {
      const next = await resignOnlineMatch(onlineMatch.id)
      setOnlineMatch(next)
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : String(err))
    }
  }

  async function drawOnline(action: 'offer' | 'accept' | 'decline') {
    if (!onlineMatch) return
    if (action === 'offer') setMyDrawOffer({ matchId: onlineMatch.id, ply: onlineMatch.moves.length + 1 })
    try {
      setOnlineMatch(await onlineDrawAction(onlineMatch.id, action))
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : String(err))
    }
  }
  const drawView = drawOfferView(onlineMatch, myDrawOffer && myDrawOffer.matchId === onlineMatch?.id ? myDrawOffer.ply : null)
  // the server removes an aborted game (no first move in time): nothing to review
  const onlineAborted = onlineMatch?.resultReason === 'aborted'

  const displayPositions = onlineLine?.positions ?? positions
  const displayMoves = onlineLine?.moves ?? moves
  const pos = displayPositions[displayPositions.length - 1]
  // local games end on repetition / fifty moves / bare material too; online games wait for the server (batch B)
  const status = useMemo(() => (onlineMatch ? gameStatus(pos) : lineStatus(displayPositions)), [onlineMatch, pos, displayPositions])
  const lastMove = displayMoves.length > 0 ? displayMoves[displayMoves.length - 1] : null
  const movesCN = useMemo(
    () => displayMoves.map((m, i) => moveToDisplay(displayPositions[i], m)),
    [displayMoves, displayPositions],
  )
  const viewerColor = onlineMatch ? onlineMatch.playerColor || null : config.mode === 'ai' ? config.playerColor : null
  const matchStatus = onlineMatch?.status
  const matchResult = onlineMatch?.result
  const matchReason = onlineMatch?.resultReason
  const end = useMemo(
    () => resolveGameEnd(status, pos.turn, displayMoves.length, lastMove, matchStatus ? { status: matchStatus, result: matchResult ?? '', resultReason: matchReason } : null, viewerColor),
    [status, pos.turn, displayMoves.length, lastMove, matchStatus, matchResult, matchReason, viewerColor],
  )
  const endView = useGameEndView({ positions: displayPositions, moves: displayMoves, ply: displayMoves.length, end, locale, text })
  const trace = useOpeningTrace(onlineMatch ? onlineMatch.initialFen : initialFen, displayMoves)
  // fair play: during a live game against a human the chip shows the name only
  const chipNameOnly = onlineMatch?.opponentType === 'human' && onlineMatch.status !== 'finished'
  const chip = openingChipState(trace, displayMoves.length, locale, { nameOnly: chipNameOnly })
  const chipAlternatives = chip && !chipNameOnly && end ? bookAlternatives(trace, displayPositions, chip.exitPly) : []

  const onlineGameOver = onlineMatch?.status === 'finished'
  const gameOver = onlineGameOver || status !== 'ongoing'
  const onlineSavedGameId = onlineMatch && user ? `${onlineMatch.id}-${user.id}` : null
  // the engine lines belong to the local game against the computer, not to an online match
  const engineText = !onlineMatch && lastScore?.engine
    ? `${lastScore.engine.name} / ${lastScore.engine.protocol.toUpperCase()}`
    : null
  // the result card under the board is showing: no second headline / review button beside it (P2-3)
  const resultCardShown = !!endView.copy && endView.moment.phase !== 'idle'

  // who may move: two players = the side to move; vs computer = the player's side only
  const onlineRunning = onlineMatch?.status === 'active'
  const onlineWaiting = matching || onlineMatch?.status === 'waiting'
  const hasLocalGame = localGameStarted || localGameId > 0
  // P1-6: before any game the Play tab still shows the board, at the start position
  const preview = !onlineMatch && !hasLocalGame
  const onlineMyTurn = onlineRunning && onlineMatch.turn === onlineMatch.playerColor && !onlineMatch.botThinking
  // move / capture / check sounds and haptics as each ply lands, start and end cues
  useGameSounds({
    gameKey: onlineMatch?.id ?? `local-${localGameId}`,
    positions: displayPositions,
    moves: displayMoves,
    live: !preview && !gameOver && (!onlineMatch || onlineRunning),
    end,
  })
  const moveColor = preview
    ? draft.mode === 'hotseat' || draft.playerColor === 'r'
      ? pos.turn
      : undefined
    : onlineMatch
      ? onlineMyTurn
        ? pos.turn
        : undefined
      : gameOver || thinking
        ? undefined
        : config.mode === 'hotseat'
          ? pos.turn
          : config.playerColor
  const flipped = preview
    ? draft.mode === 'ai' && draft.playerColor === 'b'
    : onlineMatch
      ? onlineMatch.playerColor === 'b'
      : config.mode === 'ai' && config.playerColor === 'b'
  const engineKind = engineOf(config)
  const botName = engineKind === 'easy' ? text.offlineBot : fillMessage(text.computerLevel, { n: config.aiLevel })
  const saveLabel = draftPersisted ? text.renameShare : text.saveGame

  const tabClass = (value: PlayTab) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      tab === value ? 'bg-amber-700 text-white' : 'text-amber-900 hover:bg-amber-200'
    }`

  const historyScopeClass = (value: HistoryScope) =>
    `rounded-md px-2.5 py-1 text-xs font-medium ${
      historyScope === value ? 'bg-amber-700 text-white' : 'text-amber-900 hover:bg-amber-100'
    }`

  const setupBody = (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex gap-2">
        {(['ai', 'hotseat'] as const).map((mode) => (
          <button
            key={mode}
            className={`flex-1 rounded-md border px-2 py-1 ${
              draft.mode === mode
                ? 'border-amber-700 bg-amber-700 text-white'
                : 'border-amber-300 text-amber-900 hover:bg-amber-100'
            }`}
            onClick={() => setDraft({ ...draft, mode })}
            type="button"
          >
            {mode === 'ai' ? text.vsComputer : text.twoPlayers}
          </button>
        ))}
      </div>
      {draft.mode === 'ai' && (
        <>
          <label className="flex items-center gap-2">
              <span className="whitespace-nowrap text-gray-600">{text.difficulty} {draft.aiLevel}</span>
              <input
                type="range"
                min="1"
                max="10"
                value={draft.aiLevel}
                onChange={(e) => setDraft({ ...draft, aiLevel: Number(e.target.value) })}
                className="w-full accent-amber-700"
              />
            </label>
          <div className="flex items-center gap-2">
            <span className="text-gray-600">{text.playAs}</span>
            {(['r', 'b'] as const).map((c) => (
              <button
                key={c}
                className={`rounded-md border px-3 py-1 ${
                  draft.playerColor === c
                    ? 'border-amber-700 bg-amber-700 text-white'
                    : 'border-amber-300 text-amber-900 hover:bg-amber-100'
                }`}
                onClick={() => setDraft({ ...draft, playerColor: c })}
                type="button"
              >
                {c === 'r' ? text.white : text.black}
              </button>
            ))}
          </div>
        </>
      )}
      <BlunderWarningSetting />
      {draft.mode === 'ai' && (
        <div className="flex flex-col gap-1">
          <OnDeviceBadge locale={locale} className="self-start" />
          <EngineLicence locale={locale} />
        </div>
      )}
      <button
        className="rounded-md bg-amber-700 px-3 py-1.5 font-medium text-white hover:bg-amber-800"
        onClick={() => startLocalGame()}
        type="button"
      >
        {text.start}
      </button>
      {preview && moveColor && <p className="text-xs text-gray-500">{text.startHint}</p>}

      {/* P1-15: clocks exist only online, so the time controls live in the online section */}
      <section className="mt-1 border-t border-amber-100 pt-3" aria-label={text.playOnline}>
        <h3 className="mb-2 text-sm font-semibold text-amber-900">{text.playOnline}</h3>
        {!online ? (
          <p className="rounded-md bg-gray-100 p-2 text-xs text-gray-600">{text.onlineNeedsConnection}</p>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2 text-xs" role="group" aria-label={text.timeControl}>
              <label className="flex flex-col gap-1 text-gray-600">
                {text.initialTime}
                <select
                  className="rounded-md border border-amber-200 bg-white px-2 py-1 text-sm text-amber-950 outline-none focus:border-amber-600"
                  value={initialMinutes}
                  onChange={(event) => setInitialMinutes(Number(event.target.value))}
                >
                  {TIME_OPTIONS.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} {text.minutes}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-gray-600">
                {text.increment}
                <select
                  className="rounded-md border border-amber-200 bg-white px-2 py-1 text-sm text-amber-950 outline-none focus:border-amber-600"
                  value={incrementSeconds}
                  onChange={(event) => setIncrementSeconds(Number(event.target.value))}
                >
                  {INCREMENT_OPTIONS.map((seconds) => (
                    <option key={seconds} value={seconds}>
                      +{seconds} {text.seconds}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className="rounded-md border border-amber-700 px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              disabled={matching}
              onClick={() => void matchOnline()}
              type="button"
            >
              {matching ? text.matching : text.onlineMatch}
            </button>
            <p className="text-xs text-gray-500">{text.matchmakingHint}</p>
            <button
              className="rounded-md bg-amber-800 px-3 py-1.5 font-medium text-white hover:bg-amber-900 disabled:opacity-50"
              disabled={matching}
              onClick={() => void createRoom()}
              type="button"
            >
              {text.createRoom}
            </button>
            <div className="flex gap-2">
              <input
                aria-label={text.roomCodePlaceholder}
                className="min-w-0 flex-1 rounded-md border border-amber-200 bg-white px-2 py-1.5 text-sm uppercase text-amber-950 outline-none focus:border-amber-600"
                onChange={(event) => setRoomCodeInput(event.target.value.toUpperCase())}
                placeholder={text.roomCodePlaceholder}
                value={roomCodeInput}
              />
              <button
                className="rounded-md border border-amber-300 px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                disabled={matching || !roomCodeInput.trim()}
                onClick={() => void joinRoom()}
                type="button"
              >
                {text.join}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )

  // P1-6: during a game the setup collapses to one "New game" button under the moves
  const setupPanel = preview || setupOpen ? (
    <div className="rounded-lg border border-amber-200 bg-white p-4" data-testid="setup-panel">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-amber-900">{text.newGame}</h2>
        {!preview && (
          <button className="text-xs font-medium text-amber-800 hover:text-amber-950" onClick={() => setSetupOpen(false)} type="button">
            {text.hideSetup}
          </button>
        )}
      </div>
      {setupBody}
    </div>
  ) : (
    <button
      aria-expanded={false}
      className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-left text-sm font-semibold text-amber-900 hover:bg-amber-50"
      data-testid="setup-toggle"
      onClick={() => setSetupOpen(true)}
      type="button"
    >
      {text.newGame} ▾
    </button>
  )

  const waitingPanel = onlineWaiting ? (
    <div className="mx-auto max-w-xl rounded-lg border border-amber-200 bg-white p-6 text-center">
      <p className="animate-pulse text-base font-semibold text-amber-800">
        {onlineMatch?.roomCode ? text.waitingRoom : matching ? text.connecting : text.waitingMatch}
      </p>
      {onlineMatch?.roomCode && (
        <div className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-gray-700">
          <div className="font-medium text-amber-950">{fillMessage(text.roomCode, { code: onlineMatch.roomCode })}</div>
          <button
            className="mt-1 font-medium text-amber-800 hover:text-amber-950"
            onClick={() => void copyInviteLink()}
            type="button"
          >
            {inviteCopied ? text.inviteCopied : text.copyInvite}
          </button>
        </div>
      )}
      <button
        className="mt-4 rounded-md border border-red-300 px-4 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
        disabled={cancelingOnline}
        onClick={() => void cancelOnlineWaiting()}
        type="button"
      >
        {cancelingOnline ? text.canceling : text.cancel}
      </button>
      {onlineError && <p className="mt-3 text-sm text-red-600">{fillMessage(text.onlineError, { error: onlineError })}</p>}
    </div>
  ) : null

  const tabs = (
    <div className="mb-4 flex items-center gap-2">
      <button className={tabClass('game')} onClick={() => setTab('game')} type="button">
        {text.game}
      </button>
      <button className={tabClass('history')} onClick={() => setTab('history')} type="button">
        {text.history}
      </button>
    </div>
  )

  if (tab === 'history') {
    return (
      <div className="mx-auto max-w-3xl">
        {tabs}
        <div className="rounded-lg border border-amber-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-amber-950">{text.historyTitle}</h2>
              <div className="mt-2 flex gap-1">
                <button
                  className={historyScopeClass('mine')}
                  onClick={() => {
                    setHistory(null)
                    setHistoryScope('mine')
                  }}
                  type="button"
                >
                  {text.mine}
                </button>
                <button
                  className={historyScopeClass('public')}
                  onClick={() => {
                    setHistory(null)
                    setHistoryScope('public')
                  }}
                  type="button"
                >
                  {text.publicScope}
                </button>
              </div>
            </div>
            <button
              className="rounded-md border border-amber-300 px-2 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
              onClick={() => {
                setHistory(null)
                void loadHistory().then(setHistory).catch((err) => setHistoryError(String(err)))
              }}
              type="button"
            >
              {text.refresh}
            </button>
          </div>
          {historyScope === 'public' && (
            <div className="mb-4 grid gap-2 rounded-xl bg-amber-50 p-3 shadow-[0_0_0_1px_rgba(120,53,15,0.08)] sm:grid-cols-[minmax(0,1fr)_9rem]">
              <label className="sr-only" htmlFor="qipu-search">{text.searchPublic}</label>
              <input
                id="qipu-search"
                className="w-full rounded-lg border border-amber-200 px-3 text-sm outline-none"
                onChange={(event) => {
                  setHistory(null)
                  setHistoryQuery(event.target.value)
                }}
                placeholder={text.searchPlaceholder}
                type="search"
                value={historyQuery}
              />
              <label className="sr-only" htmlFor="qipu-category">{text.categoryLabel}</label>
              <select
                id="qipu-category"
                className="w-full rounded-lg border border-amber-200 px-3 text-sm outline-none"
                onChange={(event) => {
                  setHistory(null)
                  setHistoryCategory(event.target.value)
                }}
                value={historyCategory}
              >
                <option value="">{text.allCategories}</option>
                {HISTORY_CATEGORIES.map(([value, key]) => <option key={value} value={value}>{text[key]}</option>)}
              </select>
            </div>
          )}
          {historyError && <p className="text-sm text-red-600">{fillMessage(text.loadFailed, { error: historyError })}</p>}
          {!history && !historyError && <p className="text-sm text-gray-500">{text.loading}</p>}
          {history?.length === 0 && (
            <p className="rounded-md bg-amber-50 p-6 text-center text-sm text-gray-500">
              {historyScope === 'mine' ? text.noHistoryMine : text.noHistoryPublic}
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {history?.map((game) => (
              <li
                key={game.id}
                className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-[0_0_0_1px_rgba(120,53,15,0.08),0_2px_8px_rgba(120,53,15,0.06)]"
              >
                <Link
                  className="min-w-0 flex-1"
                  to={`/games/${game.id}${historyScope === 'public' ? '?public=1' : ''}`}
                >
                  <p className="truncate font-medium text-amber-950">{displayGameTitle(game.title, game.createdAt, locale, text)}</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {sideName(game.redPlayer, 'r', text, game.redBotLevel)} vs {sideName(game.blackPlayer, 'b', text, game.blackBotLevel)} · {moveCountLabel(game.moves.length, text)} ·{' '}
                    {resultLabel(game.result, text)}
                  </p>
                  {historyScope === 'public' && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      {game.category && <span className="rounded-md bg-amber-100 px-2 py-1 font-medium text-amber-900">{categoryLabel(game.category, text)}</span>}
                      {game.opening && <span className="max-w-full truncate rounded-md bg-gray-100 px-2 py-1 text-gray-700">{game.opening}</span>}
                    </div>
                  )}
                </Link>
                <div className="flex shrink-0 flex-col gap-1">
                  <Link
                    className="flex min-h-10 items-center rounded-lg border border-amber-300 px-2 text-xs font-medium text-amber-900 hover:bg-amber-100"
                    to={`/games/${game.id}${historyScope === 'public' ? '?public=1' : ''}`}
                  >
                    {text.reviewAnalyze}
                  </Link>
                  {historyScope === 'public' && game.sourceUrl && (
                    <a className="flex min-h-10 items-center justify-center text-xs text-gray-500 hover:text-amber-900" href={game.sourceUrl} rel="noreferrer" target="_blank">{text.source}</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  const statusPanel = (
    <div className="rounded-lg border border-amber-200 bg-white p-4 text-sm" data-testid="status-panel">
      {gameOver ? (
        resultCardShown ? null : <p className="font-bold text-red-700">{endStatusLine(end, text)}</p>
      ) : thinking || onlineMatch?.botThinking ? (
        <p className="animate-pulse font-medium text-amber-700">{text.engineThinking}</p>
      ) : (
        <p className="font-medium">
          {text.turn}{' '}
          <span className={pos.turn === 'r' ? 'text-amber-900' : 'text-gray-800'}>
            {pos.turn === 'r' ? text.white : text.black}
          </span>{' '}
          {text.toMove}
        </p>
      )}
      {onlineError && <p className="mt-1 text-xs text-red-600">{fillMessage(text.onlineError, { error: onlineError })}</p>}
      {engineText && <p className="mt-1 text-xs text-gray-500">{fillMessage(text.engineLabel, { name: engineText })}</p>}
      {engineError && <p className="mt-1 text-xs text-red-600">{fillMessage(text.engineError, { error: engineError })}</p>}
      {!onlineMatch && config.mode === 'ai' && engineNote && (
        <p className="mt-1 rounded-md bg-gray-100 p-2 text-xs text-gray-600" data-testid="engine-note">{engineMessages[locale][engineNote]}</p>
      )}
      {saveBranch && !branchError && <p className="mt-1 text-xs text-gray-500">{text.branchSaving}</p>}
      {branchError && <p className="mt-1 text-xs text-red-600">{fillMessage(text.branchError, { error: branchError })}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {onlineMatch ? (
          onlineMatch.status === 'finished' ? (
            <>
              {!onlineAborted && <span className="rounded-md bg-amber-50 px-3 py-1 text-sm text-gray-600">{text.autoSaved}</span>}
              {onlineSavedGameId && !resultCardShown && !onlineAborted && (
                <button
                  className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100"
                  onClick={() => navigate(`/games/${onlineSavedGameId}?remote=1`)}
                  type="button"
                >
                  {text.reviewGame}
                </button>
              )}
            </>
          ) : confirmResign ? (
            <div className="flex flex-wrap items-center gap-2" role="alertdialog" aria-label={text.resignConfirm}>
              <span className="font-medium text-red-800">{text.resignConfirm}</span>
              <button
                className="rounded-md bg-red-700 px-3 py-1 text-sm font-medium text-white hover:bg-red-800"
                onClick={() => void resignOnline()}
                type="button"
              >
                {text.resign}
              </button>
              <button
                className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100"
                onClick={() => setConfirmResign(false)}
                type="button"
              >
                {text.keepPlaying}
              </button>
            </div>
          ) : drawView === 'incoming' ? (
            <div className="flex flex-wrap items-center gap-2" role="alertdialog" aria-label={text.drawOfferIncoming} data-testid="draw-offer-incoming">
              <span className="font-medium text-amber-900">{text.drawOfferIncoming}</span>
              <button className="rounded-md bg-amber-700 px-3 py-1 text-sm font-medium text-white hover:bg-amber-800" onClick={() => void drawOnline('accept')} type="button">
                {text.acceptDraw}
              </button>
              <button className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100" onClick={() => void drawOnline('decline')} type="button">
                {text.declineDraw}
              </button>
            </div>
          ) : (
            <>
              <button
                className="rounded-md border border-red-300 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50"
                onClick={() => setConfirmResign(true)}
                type="button"
              >
                {text.resign}
              </button>
              {drawView === 'can-offer' && (
                <button className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100" onClick={() => void drawOnline('offer')} type="button" data-testid="offer-draw">
                  {text.offerDraw}
                </button>
              )}
              {drawView === 'offered' && <span className="text-xs text-gray-600" role="status">{text.drawOfferSent}</span>}
              {drawView === 'declined' && <span className="text-xs text-gray-600" role="status">{text.drawDeclined}</span>}
            </>
          )
        ) : (
          <>
            <button
              className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-40"
              onClick={undo}
              disabled={moves.length === 0 || thinking}
              type="button"
            >
              {text.undo}
            </button>
            <button
              className="rounded-md border border-amber-300 px-3 py-1 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-40"
              onClick={() => setSaveOpen(true)}
              disabled={moves.length === 0}
              type="button"
            >
              {saveLabel}
            </button>
            {draftPersisted && !savedGameId && <span className="text-xs text-gray-500">{text.autoSaved}</span>}
            {savedGameId && (
              <Link className="text-xs font-medium text-amber-800 underline hover:text-amber-950" to={`/games/${savedGameId}`}>
                {text.saved} · {text.reviewGame}
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  )

  const movesPanel = (
    <div className="rounded-lg border border-amber-200 bg-white p-4">
      <div className="moves-header">
        <h2 className="text-sm font-semibold text-amber-900">{text.moves}</h2>
        <OpeningChip key={chip?.info.id ?? 'none'} state={chip} text={text} locale={locale} alternatives={chipAlternatives} />
      </div>
      <MoveList moves={movesCN} exitPly={chip && !chipNameOnly ? trace?.firstExitPly ?? null : null} />
    </div>
  )

  const top = onlineMatch
    ? <><OpponentAwayBanner match={onlineMatch} text={text} onUpdate={setOnlineMatch} /><OnlineClockBar match={onlineMatch} text={text} /></>
    : !preview && config.mode === 'ai'
      ? <BotStrip name={botName} thinking={thinking} text={text} onDevice={engineKind === 'device'} locale={locale} />
      : null

  // a game vs the computer interrupted by a reload / closed tab (play/activeGame.ts)
  const continueCard = preview && savedLocalGame && !matching && !roomCodeParam && !continuationFen && !lab ? (
    <ContinueGameCard
      game={savedLocalGame}
      text={text}
      onContinue={() => { if (resumeSavedLocalGame(savedLocalGame)) { setLocalGameStarted(true); setSetupOpen(false) } }}
      onAbandon={() => abandonSavedLocalGame(user?.id)}
    />
  ) : null

  return (
    <div>
      {tabs}
      {continueCard}
      {onlineWaiting ? (
        waitingPanel
      ) : (
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full max-w-xl">
          <GameStage
            view={endView}
            text={text}
            top={top}
            position={pos}
            lastMove={lastMove}
            moveColor={moveColor}
            onMove={preview ? playFromPreview : onlineMatch ? playOnline : playUser}
            flipped={flipped}
            primary={
              onlineMatch
                ? onlineSavedGameId && onlineMatch.status === 'finished' && !onlineAborted
                  ? { label: text.reviewGame, onClick: () => navigate(`/games/${onlineSavedGameId}?remote=1`) }
                  : null
                : draftPersisted && draftGameId
                  ? { label: text.reviewGame, onClick: () => navigate(`/games/${draftGameId}`) }
                  : { label: text.saveGame, onClick: () => setSaveOpen(true) }
            }
            secondary={{
              label: text.newGame,
              onClick: () => {
                if (!onlineMatch) { startLocalGame(config); return }
                // leave the finished room: drop ?room= too, or the join effect would re-join it at once
                setOnlineMatch(null)
                if (roomCodeParam) navigate('/play', { replace: true })
              },
            }}
          />
          <BlunderWarning active={blunderWarningActive({ online: !!onlineMatch, preview, gameOver })}gameKey={`local-${localGameId}`} positions={positions} moves={moves} humans={config.mode === 'ai' ? [config.playerColor] : ['r', 'b']} onUndo={takeBack} />
        </div>

        <div className="flex w-full flex-col gap-4 lg:w-72">
          {preview ? (
            setupPanel
          ) : (
            <>
              {statusPanel}
              {movesPanel}
              {!onlineMatch && setupPanel}
            </>
          )}
        </div>
      </div>
      )}
      <SaveGameSheet
        open={saveOpen}
        text={text}
        heading={saveLabel}
        initialTitle={draftTitle}
        initialPublic={draftPublic}
        onCancel={() => setSaveOpen(false)}
        onSave={submitSave}
      />
    </div>
  )
}
