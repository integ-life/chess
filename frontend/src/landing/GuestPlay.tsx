import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Board from '../components/board/Board'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove, gameStatus } from '../chess/movegen'
import type { Color, Move, Position } from '../chess/types'
import { opposite } from '../chess/types'
import { gameComplete, gameStart, trackEvent } from '../analytics'
import type { LandingCopy, LandingKey } from './copy'
import { botMove } from './bot'

type Mode = 'bot' | 'two'
interface Game { positions: Position[]; moves: Move[]; human: Color; id: number }
interface Props { copy: LandingCopy; boardEl: HTMLElement; liveEl: HTMLElement; modesEl: HTMLElement | null }

const started = { play: false, deep: false }

function onlyKings(pos: Position): boolean {
  return pos.board.every((p) => !p || p.type === 'k')
}

export function resultKey(pos: Position, mode: Mode, human: Color): LandingKey | null {
  if (onlyKings(pos)) return 'p.resKings'
  const status = gameStatus(pos)
  if (status === 'stalemate') return 'p.resStalemate'
  if (status !== 'checkmate') return null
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
  const humanMoves = useRef(0)
  const doneFor = useRef(-1)
  const startedFor = useRef(-1)

  const current = game.positions[game.positions.length - 1]
  const result = resultKey(current, mode, game.human)
  const botTurn = mode === 'bot' && !result && current.turn !== game.human
  const lastMove = game.moves[game.moves.length - 1] ?? null

  // Easy bot: answers after a short pause so its move is visible.
  useEffect(() => {
    if (!botTurn) return
    const timer = window.setTimeout(() => {
      const t0 = performance.now()
      const move = botMove(current, { depth: depth.current })
      if (performance.now() - t0 > 200) depth.current = 1
      if (!move) return
      setGame((g) => (g.id !== game.id || g.positions.length !== game.positions.length ? g : { ...g, positions: [...g.positions, applyMove(current, move)], moves: [...g.moves, move] }))
    }, 300 + Math.random() * 200)
    return () => window.clearTimeout(timer)
  }, [botTurn, current, game.id, game.positions.length])

  useEffect(() => {
    if (!result || doneFor.current === game.id) return
    doneFor.current = game.id
    const res = result === 'p.resStalemate' || result === 'p.resKings' ? 'draw' : result === 'p.resLoss' ? 'loss' : 'win'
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
        <Board
          position={current}
          lastMove={lastMove}
          moveColor={!result && !botTurn ? current.turn : undefined}
          onMove={onMove}
          flipped={flipped}
          label={copy['c.boardAria']}
        />,
        boardEl,
      )}
      {createPortal(
        <>
          <p className={`pub-turn${result ? ' is-result' : ''}`} aria-live="polite">{turnLine}</p>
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
          </div>
        </>,
        liveEl,
      )}
    </>
  )
}
