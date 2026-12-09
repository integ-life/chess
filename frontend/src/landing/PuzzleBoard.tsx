import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Board from '../components/board/Board'
import { fromFEN } from '../chess/fen'
import { applyMove, gameStatus } from '../chess/movegen'
import type { Move, Position, Square } from '../chess/types'
import { sq } from '../chess/types'
import { gameComplete, gameStart, trackEvent } from '../analytics'
import { fill } from './copy'
import type { LandingCopy } from './copy'
import { PUZZLES, saveProgress, savedProgress } from './puzzles'

type Phase = 'solve' | 'wrong' | 'solved' | 'done'

interface Props { copy: LandingCopy; boardEl: HTMLElement; liveEl: HTMLElement; statusEl: HTMLElement | null }

let playStarted = false

const squareOf = (name: string): Square => sq(name.charCodeAt(0) - 97, Number(name[1]) - 1)

function patternLine(copy: LandingCopy, index: number): string {
  const prefix = copy['h.right']
  const line = copy[PUZZLES[index].line]
  return prefix.endsWith('。') ? prefix + line : `${prefix} ${line}`
}

export default function PuzzleBoard({ copy, boardEl, liveEl, statusEl }: Props) {
  const [index, setIndex] = useState(() => Math.min(savedProgress(), PUZZLES.length - 1))
  const [phase, setPhase] = useState<Phase>(() => (savedProgress() >= PUZZLES.length ? 'done' : 'solve'))
  const [position, setPosition] = useState<Position>(() => fromFEN(PUZZLES[Math.min(savedProgress(), PUZZLES.length - 1)].fen))
  const [lastMove, setLastMove] = useState<Move | null>(null)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const [justSolved, setJustSolved] = useState(false)
  const revert = useRef<number | undefined>(undefined)
  // family game_start: once per puzzle shown (reset whenever a puzzle is loaded)
  const puzzleStarted = useRef(false)

  useEffect(() => () => window.clearTimeout(revert.current), [])

  useEffect(() => {
    statusEl?.classList.toggle('is-done', phase === 'done')
  }, [phase, statusEl])

  const load = (n: number) => {
    window.clearTimeout(revert.current)
    setIndex(n)
    setPosition(fromFEN(PUZZLES[n].fen))
    setLastMove(null)
    setTries(0)
    setHint(false)
    setJustSolved(false)
    setPhase('solve')
    puzzleStarted.current = false
  }

  const next = () => {
    if (phase !== 'solved') return
    load(index + 1)
  }

  const again = () => {
    saveProgress(0)
    load(0)
  }

  useEffect(() => {
    if (phase !== 'solved') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a, summary, select, input, textarea')) return
      event.preventDefault()
      load(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, index])

  const onMove = (move: Move) => {
    if (phase !== 'solve') return
    if (!playStarted) {
      playStarted = true
      trackEvent('play_start', { where: 'puzzle' })
    }
    if (!puzzleStarted.current) {
      puzzleStarted.current = true
      gameStart('puzzle')
    }
    const after = applyMove(position, move)
    const attempt = tries + 1
    setTries(attempt)
    setPosition(after)
    setLastMove(move)
    if (gameStatus(after) === 'checkmate') {
      const solved = index + 1
      saveProgress(solved)
      setJustSolved(true)
      trackEvent('puzzle_solved', { n: solved, tries: Math.min(attempt, 3), hint: hint ? 1 : 0 })
      gameComplete('puzzle', 'win', attempt)
      if (solved >= PUZZLES.length) {
        setPhase('done')
        trackEvent('done', { where: 'puzzle', mode: 'none', res: 'set' })
      } else setPhase('solved')
      return
    }
    setPhase('wrong')
    revert.current = window.setTimeout(() => {
      setPosition(fromFEN(PUZZLES[index].fen))
      setLastMove(null)
      setPhase('solve')
    }, 600)
  }

  const hintSquare = hint ? squareOf(PUZZLES[index].hintFrom) : null
  const shownMove = lastMove ?? (hintSquare !== null ? { from: hintSquare, to: hintSquare } : null)
  const feedback = justSolved ? patternLine(copy, index) : phase === 'wrong' || (phase === 'solve' && tries > 0) ? copy['h.wrong'] : ''

  return (
    <>
      {createPortal(
        <div className={`pub-live-board${phase === 'solved' ? ' is-solved' : ''}`} onClick={phase === 'solved' ? next : undefined}>
          <Board position={position} lastMove={shownMove} moveColor={phase === 'solve' ? 'r' : undefined} onMove={onMove} label={copy['c.boardAria']} />
        </div>,
        boardEl,
      )}
      {createPortal(
        <>
          {phase === 'solved' ? (
            <button className="pub-btn pub-btn--primary pub-next" type="button" onClick={next}>{copy['h.next']}</button>
          ) : phase !== 'done' ? (
            <p className="pub-counter">{fill(copy['h.counter'], { n: index + 1 })}</p>
          ) : null}
          <p className={`pub-feedback${justSolved ? ' is-right' : feedback ? ' is-wrong' : ''}`} aria-live="polite">{feedback}</p>
          {phase === 'solve' && tries >= 2 && !hint && (
            <button className="pub-textbtn" type="button" onClick={() => setHint(true)}>{copy['h.hint']}</button>
          )}
          {phase === 'done' && (
            <div className="pub-done">
              <p className="pub-done-line">{copy['h.setDone']}</p>
              <div className="pub-done-actions">
                <a className="pub-btn pub-btn--primary" href="/play/" data-portal="play" data-obj="set_done">{copy['h.playLink']}</a>
                <button className="pub-btn pub-btn--ghost" type="button" data-signin="set_done">{copy['c.signinLong']}</button>
                <button className="pub-btn pub-btn--ghost" type="button" onClick={again}>{copy['h.again']}</button>
              </div>
            </div>
          )}
        </>,
        liveEl,
      )}
    </>
  )
}
