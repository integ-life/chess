import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Exploration, Game } from '../api/client'
import { getGame as getRemoteGame } from '../api/client'
import { getGame as getLocalGame, listExplorations, removeGame } from '../offline/repo'
import Board from '../components/board/Board'
import EvalBar from '../components/EvalBar'
import { EndBoardOverlays, EndCards } from '../components/GameStage'
import { useGameEndView, type GameEndView } from '../play/useGameEndView'
import OpeningChip from '../components/OpeningChip'
import { resolveGameEnd } from '../chess/gameEnd'
import { bookAlternatives, openingChipState } from '../opening/chipState'
import { useOpeningTrace } from '../opening/useOpeningTrace'
import { useI18n } from '../i18n'
import { fillMessage, playMessages, type PlayText } from '../playI18n'
import { reviewMessages } from '../reviewI18n'
import { engineStatus } from '../review/labels'
import { STORED_PLAYER, displayGameTitle, moveCountLabel, resultLabel, sideName } from '../play/playLabels'
import MoveList from '../components/MoveList'
import { useAnalysis } from '../api/analysis'
import { OnDeviceBadge } from '../engine/EngineUi'
import { gameStatus } from '../chess/movegen'
import { fromFEN } from '../chess/fen'
import { moveFromICCS, moveToDisplay } from '../chess/notation'
import { isLegal, makeMove } from '../chess/position'
import { toFEN } from '../chess/fen'
import type { Color, Move, Position } from '../chess/types'
import type { VariationTree } from '../stores/exploreStore'
import { lineToVariationTree, mainlineMovesFromTree } from '../qipu/tree'

// Board with an optional engine eval bar (score from White's point of view) and a flip switch.
export function ViewerBoard({
  pos,
  lastMove,
  moveColor,
  onMove,
  initialFlipped = false,
  endView,
  text,
}: {
  pos: Position
  lastMove: Move | null
  moveColor?: Position['turn']
  onMove?: (m: Move) => void
  initialFlipped?: boolean
  /** review: the end-of-game moment at the final ply */
  endView?: GameEndView
  text?: PlayText
}) {
  const { locale } = useI18n()
  const rt = reviewMessages[locale]
  const [analyzing, setAnalyzing] = useState(false)
  const [flipped, setFlipped] = useState(initialFlipped)
  const ongoing = gameStatus(pos) === 'ongoing'
  const fen = analyzing && ongoing ? toFEN(pos) : null
  const analysis = useAnalysis(fen)
  const status = engineStatus(analysis, rt)
  const engineText = analysis.engine
    ? `${analysis.engine.name} / ${analysis.engine.protocol.toUpperCase()}`
    : null
  useEffect(() => {
    setFlipped(initialFlipped)
  }, [initialFlipped])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-sm text-amber-900">
          <input
            type="checkbox"
            checked={analyzing}
            onChange={(e) => setAnalyzing(e.target.checked)}
            className="accent-amber-700"
          />
          {rt.engineAnalysis}
        </label>
        <label className="flex items-center gap-1.5 text-sm text-amber-900">
          <input
            type="checkbox"
            checked={flipped}
            onChange={(e) => setFlipped(e.target.checked)}
            className="accent-amber-700"
          />
          {rt.flipBoard}
        </label>
        {analyzing && (
          <div className="min-w-48 flex-1" aria-live="polite">
            {!ongoing ? (
              <span className="text-xs text-gray-500">{rt.analysisGameOver}</span>
            ) : status.error ? (
              <span className="text-xs text-red-600">{status.text}</span>
            ) : (
              <div className="flex flex-col gap-1">
                <EvalBar
                  scoreCp={analysis.depth > 0 ? analysis.scoreCp : undefined}
                  scoreMate={analysis.depth > 0 ? analysis.scoreMate : undefined}
                  depth={analysis.depth}
                  pending={analysis.pending}
                />
                <span className={`text-xs ${status.busy ? 'text-amber-700' : 'text-gray-500'}`} data-engine-status={status.busy ? 'busy' : 'idle'}>
                  {status.busy && <span className="mr-1 inline-block animate-spin" aria-hidden="true">◌</span>}
                  {status.text}
                  {engineText && <span className="text-gray-400"> · {fillMessage(rt.engineName, { name: engineText })}</span>}
                  {analysis.onDevice && <OnDeviceBadge locale={locale} className="ml-2 align-middle" />}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      {endView && text ? (
        <>
          <div className="relative" onPointerDown={endView.moment.phase === 'playing' ? endView.moment.skip : undefined}>
            <Board
              position={pos} lastMove={lastMove} moveColor={moveColor} onMove={onMove} flipped={flipped} animateMoves
              focus={endView.focus} focusAnimate={endView.moment.patternAnimate}
              stillKing={endView.end?.kind === 'stalemate' ? endView.king : null}
              tippedKing={endView.tipped} hiddenSquare={endView.hidden}
            />
            <EndBoardOverlays view={endView} flipped={flipped} text={text} />
          </div>
          <EndCards view={endView} text={text} />
        </>
      ) : (
        <Board position={pos} lastMove={lastMove} moveColor={moveColor} onMove={onMove} flipped={flipped} />
      )}
    </div>
  )
}

// Which side the user played, from the stored names (STORED_PLAYER is the machine token for "you").
function inferPlayerSide(game: Game): Color {
  const redIsPlayer = game.redPlayer.includes(STORED_PLAYER)
  const blackIsPlayer = game.blackPlayer.includes(STORED_PLAYER)
  if (blackIsPlayer && !redIsPlayer) return 'b'
  return 'r'
}

function treeForGame(game: Game): VariationTree {
  return (game.tree as VariationTree | undefined) ?? lineToVariationTree(game.moves, game.initialFen, {
    nodeIdPrefix: game.id,
  })
}

/** Replay a saved game's main line; a move that does not parse or is illegal marks it unreadable. */
function replayGame(game: Game | null): { positions: Position[]; moves: Move[]; sans: string[]; unreadable: boolean } {
  const empty = { positions: [] as Position[], moves: [] as Move[], sans: [] as string[], unreadable: false }
  if (!game) return empty
  try {
    const positions = [fromFEN(game.initialFen)]
    const moves: Move[] = []
    const sans: string[] = []
    for (const uci of mainlineMovesFromTree(treeForGame(game))) {
      const before = positions[positions.length - 1]
      const m = moveFromICCS(uci)
      if (!isLegal(before, m)) throw new Error(`illegal move ${uci}`)
      sans.push(moveToDisplay(before, m))
      moves.push(m)
      positions.push(makeMove(before, m))
    }
    return { positions, moves, sans, unreadable: false }
  } catch {
    return { ...empty, unreadable: true }
  }
}

export default function ViewerPage() {
  const { id } = useParams<{ id: string }>()
  const [game, setGame] = useState<Game | null>(null)
  const [explorations, setExplorations] = useState<Exploration[]>([])
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  // 当前显示第几步之后的局面（0 = 初始）
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const { locale } = useI18n()
  const text = playMessages[locale]
  const rt = reviewMessages[locale]
  const [params] = useSearchParams()
  const isPublicView = params.get('public') === '1'
  const isRemoteView = isPublicView || params.get('remote') === '1'

  useEffect(() => {
    if (!id) return
    // switching games: drop the previous game, its error and its explorations before loading
    let cancelled = false
    setGame(null)
    setError(null)
    setStep(0)
    setExplorations([])
    setDeleting(false)
    ;(isRemoteView ? getRemoteGame(id) : getLocalGame(id))
      .then((g) => {
        if (cancelled) return
        if (!g) {
          setError(rt.gameNotFound)
          return
        }
        setGame(g)
        setStep(mainlineMovesFromTree(treeForGame(g)).length)
      })
      .catch((e) => {
        if (!cancelled) setError(fillMessage(rt.loadFailed, { error: e instanceof Error ? e.message : String(e) }))
      })
    if (!isRemoteView) {
      listExplorations()
        .then((rows) => { if (!cancelled) setExplorations(rows.filter((e) => e.gameId === id)) })
        .catch(() => { if (!cancelled) setExplorations([]) })
    }
    return () => { cancelled = true }
    // rt only feeds the error text; a language switch must not reload the game
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isRemoteView])

  const { positions, moves, sans, unreadable } = useMemo(() => replayGame(game), [game])

  // review at the final ply: the end of the game (no server reason here: a resignation stays unlabelled)
  const atEnd = !!game && moves.length > 0 && step === moves.length
  const finalPos = positions[moves.length]
  const end = useMemo(
    () => (atEnd && finalPos ? resolveGameEnd(gameStatus(finalPos), finalPos.turn, moves.length, moves[moves.length - 1] ?? null, null, null) : null),
    [atEnd, finalPos, moves],
  )
  const endView = useGameEndView({ positions, moves, ply: step, end, mode: 'review', locale, text })
  const trace = useOpeningTrace(game?.initialFen, moves)
  const chip = openingChipState(trace, step, locale)
  const exitPly = trace?.firstExitPly ?? null
  const exitHint = exitPly !== null && step === exitPly ? bookAlternatives(trace, positions, exitPly) : []

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1))
      if (e.key === 'ArrowRight') setStep((s) => Math.min(moves.length, s + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moves.length])

  if (error || unreadable) return <p className="text-sm text-red-600" role="alert">{error ?? rt.gameUnreadable}</p>
  if (!game) return <p className="text-sm text-gray-500">{rt.loading}</p>

  const pos = positions[step]
  const lastMove = step > 0 ? moves[step - 1] : null
  const playerSide = inferPlayerSide(game)
  const playerSideParam = playerSide === 'b' ? '&side=b' : ''

  async function onDeleteGame() {
    if (!id || isRemoteView || deleting) return
    if (!confirm(rt.deleteGameConfirm)) return
    setDeleting(true)
    try {
      await removeGame(id)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="w-full max-w-xl">
        <ViewerBoard pos={pos} lastMove={lastMove} initialFlipped={playerSide === 'b'} endView={endView} text={text} />
      </div>
      <div className="flex w-full flex-col gap-4 lg:w-72">
        <div className="rounded-lg border border-amber-200 bg-white p-4">
          <h2 className="font-semibold text-amber-900">{displayGameTitle(game.title, game.createdAt, locale, text)}</h2>
          <p className="mt-1 text-xs text-gray-600">
            {text.white}: {sideName(game.redPlayer, 'r', text)} · {text.black}: {sideName(game.blackPlayer, 'b', text)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {moveCountLabel(moves.length, text)} · {resultLabel(game.result, text)}
          </p>
          <div className="mt-3 flex gap-2">
            {([
              ['⏮', rt.firstMove, () => setStep(0)],
              ['◀', rt.previousMove, () => setStep(Math.max(0, step - 1))],
              ['▶', rt.nextMove, () => setStep(Math.min(moves.length, step + 1))],
              ['⏭', rt.lastMove, () => setStep(moves.length)],
            ] as const).map(([label, name, fn]) => (
              <button
                key={label}
                className="flex-1 rounded-md border border-amber-300 py-1 text-amber-900 hover:bg-amber-100"
                onClick={fn}
                aria-label={name}
                title={name}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-400">{rt.keyHint}</p>
          {exitHint.length > 0 && (
            <p className="opening-exit-hint">{fillMessage(text.openingExitHint, { moves: exitHint.join(', ') })}</p>
          )}
          <button
            className="mt-3 w-full rounded-md border border-amber-300 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100"
            onClick={() =>
              navigate(`/explore?fen=${encodeURIComponent(toFEN(pos))}&game=${game.id}${playerSideParam}`)
            }
          >
            {rt.analyseFromHere}
          </button>
          {!isRemoteView && (
            <button
              className="mt-2 w-full rounded-md border border-red-200 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"
              onClick={() => void onDeleteGame()}
              disabled={deleting}
              type="button"
            >
              {deleting ? rt.deleting : rt.deleteGame}
            </button>
          )}
          {explorations.length > 0 && (
            <div className="mt-3 border-t border-amber-100 pt-3">
              <p className="mb-2 text-xs font-medium text-amber-900">{rt.continueAnalysis}</p>
              <div className="flex flex-col gap-1.5">
                {explorations.slice(0, 3).map((e) => (
                  <button
                    key={e.id}
                    className="rounded-md border border-amber-200 px-2 py-1.5 text-left text-sm text-amber-900 hover:bg-amber-100"
                    onClick={() => navigate(`/explore/${e.id}${playerSide === 'b' ? '?side=b' : ''}`)}
                  >
                    <span className="block truncate">{e.title || rt.untitledAnalysis}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(e.updatedAt).toLocaleString(locale)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="rounded-lg border border-amber-200 bg-white p-4">
          <div className="moves-header">
            <h2 className="text-sm font-semibold text-amber-900">{text.moves}</h2>
            <OpeningChip key={chip?.info.id ?? 'none'} state={chip} text={text} locale={locale} onJumpToExit={setStep} lessonLink />
          </div>
          <MoveList moves={sans} current={step} onSelect={setStep} exitPly={chip ? exitPly : null} />
        </div>
      </div>
    </div>
  )
}
