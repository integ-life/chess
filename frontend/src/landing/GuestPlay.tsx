import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Board from '../components/board/Board'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import type { Color, Move, Position } from '../chess/types'
import { opposite } from '../chess/types'
import { gameComplete, gameStart, trackEvent } from '../analytics'
import type { LandingCopy, LandingKey } from './copy'
import { botMove } from './bot'
import { cancelDeviceSearch, deviceMove, preloadEngine } from '../engine/localEngine'
import { EngineCancelled } from '../engine/uci'
import { EngineLicence, EngineLoadingNote, OnDeviceBadge } from '../engine/EngineUi'
import { engineMessages } from '../engine/engineI18n'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import { isLegal } from '../chess/position'
import { EndBoardOverlays, EndCards } from '../components/GameStage'
import { useGameEndView } from '../play/useGameEndView'
import { lineStatus, resolveGameEndLine, type DrawReason } from '../chess/gameEnd'
import { useI18n } from '../i18n'
import { play as playSound, SoundToggle, useGameSounds } from '../audio'
import { playMessages } from '../playI18n'

type Mode = 'bot' | 'two'
interface Game { positions: Position[]; moves: Move[]; human: Color; id: number }
interface Props { copy: LandingCopy; boardEl: HTMLElement; liveEl: HTMLElement; modesEl: HTMLElement | null }

const started = { play: false, deep: false }

/**
 * The guest board's computer: the on-device Stockfish at this level (2026-12-09). Level 2 plays about as
 * well as the old easy bot (5.5/10 against it), so the board stays beginner-friendly.
 */
const GUEST_ENGINE_LEVEL = 2
/** minimum pause before the computer's move shows, so it never lands in the player's frame */
const MIN_REPLY_MS = 300

function onlyKings(pos: Position): boolean {
  return pos.board.every((p) => !p || p.type === 'k')
}

const DRAW_KEY: Record<DrawReason, LandingKey> = { 'insufficient-material': 'p.resMaterial', threefold: 'p.resRepetition', 'fifty-move': 'p.resFifty' }

/** Result line for the game's positions (a single position has no history, so no repetition). */
export function resultKey(line: Position | readonly Position[], mode: Mode, human: Color): LandingKey | null {
  const positions: readonly Position[] = 'board' in line ? [line] : line
  const pos = positions[positions.length - 1]
  const status = lineStatus(positions)
  if (status === 'ongoing') return null
  if (status === 'stalemate') return 'p.resStalemate'
  if (status !== 'checkmate') return status === 'insufficient-material' && onlyKings(pos) ? 'p.resKings' : DRAW_KEY[status]
  const winner = opposite(pos.turn)
  if (mode === 'bot') return winner === human ? 'p.resWin' : 'p.resLoss'
  return winner === 'r' ? 'p.resWhite' : 'p.resBlack'
}

const newGame = (human: Color, id: number): Game => ({ positions: [fromFEN(START_FEN)], moves: [], human, id })

export default function GuestPlay({ copy, boardEl, liveEl, modesEl }: Props) {
  const [mode, setMode] = useState<Mode>('bot')
  const [flipped, setFlipped] = useState(false)
  const [game, setGame] = useState<Game>(() => newGame('r', 0))
  const depth = useRef<1 | 2>(2)
  // the on-device engine failed to start: the easy bot (landing/bot.ts) plays instead
  const [easyFallback, setEasyFallback] = useState(false)
  const humanMoves = useRef(0)
  const doneFor = useRef(-1)
  const startedFor = useRef(-1)

  const current = game.positions[game.positions.length - 1]
  const result = useMemo(() => resultKey(game.positions, mode, game.human), [game.positions, mode, game.human])
  const botTurn = mode === 'bot' && !result && current.turn !== game.human
  const lastMove = game.moves[game.moves.length - 1] ?? null
  const { locale } = useI18n()
  const end = useMemo(
    () => resolveGameEndLine(game.positions, lastMove, mode === 'bot' ? game.human : null),
    [game.positions, lastMove, mode, game.human],
  )
  // card headlines stay the landing's own p.res* strings (design §8.2); the rest comes from playI18n
  const endText = useMemo(() => ({
    ...playMessages[locale],
    checkmate: copy['p.checkmate'], checkmateWin: copy['p.resWin'], checkmateLoss: copy['p.resLoss'],
    checkmateNeutral: end?.winner === 'b' ? copy['p.resBlack'] : copy['p.resWhite'], stalemateDraw: copy['p.resStalemate'],
    patternSee: copy['p.patternSee'], patternReplay: copy['p.patternReplay'],
    drawThreefold: copy['p.resRepetition'], drawFiftyMove: copy['p.resFifty'],
    drawInsufficient: copy[result === 'p.resKings' ? 'p.resKings' : 'p.resMaterial'],
  }), [copy, end?.winner, locale, result])
  const endView = useGameEndView({ positions: game.positions, moves: game.moves, ply: game.moves.length, end, locale, text: endText })
  useGameSounds({ gameKey: game.id, positions: game.positions, moves: game.moves, live: !result, end })

  useEffect(() => {
    if (mode === 'bot' && !easyFallback) preloadEngine()
  }, [mode, easyFallback])

  // The computer: the on-device engine, or (it could not start) the easy bot. Answers after a short pause.
  useEffect(() => {
    if (!botTurn) return
    let cancelled = false
    let timer = 0
    const play = (move: Move) => {
      if (cancelled) return
      setGame((g) => (g.id !== game.id || g.positions.length !== game.positions.length ? g : { ...g, positions: [...g.positions, applyMove(current, move)], moves: [...g.moves, move] }))
    }
    const easy = () => {
      timer = window.setTimeout(() => {
        const t0 = performance.now()
        const move = botMove(current, { depth: depth.current })
        if (performance.now() - t0 > 200) depth.current = 1
        if (move) play(move)
      }, 300 + Math.random() * 200)
    }
    if (easyFallback) easy()
    else {
      const t0 = performance.now()
      deviceMove(START_FEN, game.moves.map(moveToICCS), GUEST_ENGINE_LEVEL)
        .then((res) => {
          const move = moveFromICCS(res.bestMove)
          if (!isLegal(current, move)) throw new Error(`illegal engine move ${res.bestMove}`)
          const wait = MIN_REPLY_MS + Math.random() * 200 - (performance.now() - t0)
          timer = window.setTimeout(() => play(move), Math.max(0, wait))
        })
        .catch((err) => {
          if (cancelled || err instanceof EngineCancelled) return
          setEasyFallback(true) // the effect runs again with the easy bot
        })
    }
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if (!easyFallback) cancelDeviceSearch() // undo / new game while it thinks: its answer is not wanted
    }
  }, [botTurn, current, easyFallback, game.id, game.moves, game.positions.length])

  useEffect(() => {
    if (!result || doneFor.current === game.id) return
    doneFor.current = game.id
    const res = result === 'p.resLoss' ? 'loss' : result === 'p.resWin' || result === 'p.resWhite' || result === 'p.resBlack' ? 'win' : 'draw'
    trackEvent('done', { where: 'board', mode, res })
    // family dictionary: game_complete for a game whose game_start was sent; value = half-moves played
    if (startedFor.current === game.id) {
      if (mode === 'bot') gameComplete('vs_ai', res === 'loss' ? 'lose' : res, game.moves.length)
      else gameComplete('two_player', undefined, game.moves.length)
    }
  }, [result, game.id, game.moves.length, mode])

  const start = (nextMode = mode, nextFlipped = flipped) => {
    depth.current = 2
    humanMoves.current = 0
    setGame((g) => newGame(nextMode === 'bot' && nextFlipped ? 'b' : 'r', g.id + 1))
  }

  const onMove = (move: Move) => {
    if (!started.play) {
      started.play = true
      trackEvent('play_start', { where: 'board' })
    }
    if (startedFor.current !== game.id) {
      startedFor.current = game.id
      gameStart(mode === 'bot' ? 'vs_ai' : 'two_player')
    }
    humanMoves.current += 1
    if (humanMoves.current === 10 && !started.deep) {
      started.deep = true
      trackEvent('deep', { mode })
    }
    setGame((g) => {
      const pos = g.positions[g.positions.length - 1]
      return { ...g, positions: [...g.positions, applyMove(pos, move)], moves: [...g.moves, move] }
    })
  }

  const undo = () => {
    setGame((g) => {
      let back = 1
      if (mode === 'bot') {
        const turn = g.positions[g.positions.length - 1].turn
        back = turn === g.human ? 2 : 1 // our move and the bot's answer, or just ours while it thinks
      }
      const keep = Math.max(1, g.positions.length - back)
      if (mode === 'bot' && g.positions[keep - 1].turn !== g.human) return g // nothing of ours to take back
      return { ...g, positions: g.positions.slice(0, keep), moves: g.moves.slice(0, keep - 1) }
    })
  }

  const canUndo = mode === 'bot' ? game.positions.some((p, i) => i < game.positions.length - 1 && p.turn === game.human) : game.moves.length > 0
  const turnLine = result
    ? copy[result]
    : mode === 'bot'
      ? copy[botTurn ? 'p.botThinking' : 'p.yourMove']
      : copy[current.turn === 'r' ? 'p.whiteToMove' : 'p.blackToMove']

  return (
    <>
      {modesEl && createPortal(
        <div className="pub-chips" role="group" aria-label={copy['p.modeAria']}>
          {(['bot', 'two'] as const).map((m) => (
            <button key={m} className={`pub-chip${mode === m ? ' is-on' : ''}`} type="button" aria-pressed={mode === m} onClick={() => { if (m !== mode) { setMode(m); start(m) } }}>
              {copy[m === 'bot' ? 'p.chipBot' : 'p.chipTwo']}
            </button>
          ))}
        </div>,
        modesEl,
      )}
      {createPortal(
        <div className="relative" onPointerDown={endView.moment.phase === 'playing' ? endView.moment.skip : undefined}>
          <Board
            position={current}
            lastMove={lastMove}
            moveColor={!result && !botTurn ? current.turn : undefined}
            onMove={onMove}
            onIllegalMove={() => playSound('illegal')}
            flipped={flipped}
            label={copy['c.boardAria']}
            animateMoves
            focus={endView.focus}
            focusAnimate={endView.moment.patternAnimate}
            stillKing={end?.kind === 'stalemate' ? endView.king : null}
            tippedKing={endView.tipped} hiddenSquare={endView.hidden}
          />
          <EndBoardOverlays view={endView} flipped={flipped} text={endText} />
        </div>,
        boardEl,
      )}
      {createPortal(
        <>
          <p className={`pub-turn${result ? ' is-result' : ''}`} aria-live="polite">{turnLine}</p>
          {mode === 'bot' && easyFallback && (
            <p className="pub-engine" data-testid="engine-note" style={{ margin: '0.25rem 0', fontSize: '0.8rem', opacity: 0.8 }}>{engineMessages[locale].fallbackGuest}</p>
          )}
          {mode === 'bot' && !easyFallback && (
            <p className="pub-engine" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
              <OnDeviceBadge locale={locale} />
              {botTurn && <EngineLoadingNote locale={locale} />}
            </p>
          )}
          <div className="pub-controls">
            {result ? (
              <>
                <button className="pub-btn pub-btn--primary" type="button" onClick={() => start()}>{copy['p.newGame']}</button>
                <button className="pub-btn pub-btn--ghost" type="button" data-signin="game_end">{copy['p.signinStockfish']}</button>
              </>
            ) : (
              <button className="pub-btn pub-btn--ghost" type="button" onClick={() => start()}>{copy['p.newGame']}</button>
            )}
            <button className="pub-btn pub-btn--ghost" type="button" onClick={undo} disabled={!canUndo}>{copy['p.undo']}</button>
            <button className="pub-btn pub-btn--ghost" type="button" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>{copy['p.flip']}</button>
            <SoundToggle />
          </div>
          <EndCards view={endView} text={endText} />
          {mode === 'bot' && !easyFallback && <EngineLicence locale={locale} className="pub-engine-licence" />}
        </>,
        liveEl,
      )}
    </>
  )
}
