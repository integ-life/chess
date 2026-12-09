import { fromFEN } from '../chess/fen'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import { moveFromSAN, moveToSAN } from '../chess/san'
import type { Move, Position } from '../chess/types'

/** Course prose is authored in Chinese and English; every other locale falls back to English. */
export interface Bilingual { zh: string; en: string }

// ---------------------------------------------------------------------------------------------
// Line drills (the Mates track): a start position plus SAN moves, validated by the move generator.

export interface DrillStep {
  /** SAN of the main-line move, exactly as moveToSAN prints it (+ and # included). */
  san: string
  /** true: the learner has to find this move; false: it is played for them and explained. */
  solve: boolean
  /** Other moves that force mate just as fast. They count as correct; the line continues with `san`. */
  also?: string[]
  /** Tempting moves with a specific refutation (e.g. a stalemate). Shown first among the wrong choices. */
  traps?: { san: string; note: Bilingual }[]
  why: Bilingual
}

export interface DrillLine {
  id: string
  title: Bilingual
  fen: string
  steps: DrillStep[]
  /** 'constructed' (written for this course) or 'historical' (a public-domain game score). */
  source: 'constructed' | 'historical'
  sourceNote: Bilingual
}

export interface BuiltLine {
  positions: Position[]
  moves: Move[]
  sans: string[]
}

/** Replays a drill line through the move generator. Throws on any illegal or ambiguous SAN. */
export function buildDrillLine(line: Pick<DrillLine, 'fen' | 'steps'>): BuiltLine {
  const positions = [fromFEN(line.fen)]
  const moves: Move[] = []
  const sans: string[] = []
  for (const step of line.steps) {
    const before = positions[positions.length - 1]
    const move = moveFromSAN(before, step.san)
    moves.push(move)
    sans.push(moveToSAN(before, move))
    positions.push(applyMove(before, move))
  }
  return { positions, moves, sans }
}

export const moveKey = (move: Move) => `${move.from}-${move.to}-${move.promotion ?? ''}`

/** Moves accepted as correct at a solve step: the main move plus `also`. */
export function acceptedMoves(position: Position, step: DrillStep): Move[] {
  return [step.san, ...(step.also ?? [])].map((san) => moveFromSAN(position, san))
}

/**
 * Three choices for a solve step: the main move and two wrong moves (traps first, then checks and
 * captures, then the rest), never a move from `also`. The order is rotated by `seed`.
 */
export function drillChoices(position: Position, step: DrillStep, seed: number): Move[] {
  const main = moveFromSAN(position, step.san)
  const accepted = new Set(acceptedMoves(position, step).map(moveKey))
  const traps = (step.traps ?? []).map((trap) => moveFromSAN(position, trap.san))
  const score = (move: Move) => {
    const after = applyMove(position, move)
    const status = gameStatus(after)
    return (status !== 'ongoing' ? 4 : 0) + (legalMoves(after).length < 4 ? 2 : 0) + (position.board[move.to] ? 1 : 0)
  }
  const rest = legalMoves(position)
    .filter((move) => !accepted.has(moveKey(move)) && !traps.some((trap) => moveKey(trap) === moveKey(move)))
    .map((move) => ({ move, score: score(move), san: moveToSAN(position, move) }))
    .sort((a, b) => b.score - a.score || a.san.localeCompare(b.san))
    .map((item) => item.move)
  const wrong = [...traps, ...rest].slice(0, 2)
  const options = [main, ...wrong]
  const offset = seed % options.length
  return [...options.slice(offset), ...options.slice(0, offset)]
}

/** "1.Qh7 Ka8 2.Kb6" or "1…Kb3 2.Kc1 Rd8" */
export function formatLine(start: Position, sans: string[]): string {
  let n = start.fullmove ?? 1
  let white = start.turn === 'r'
  const parts: string[] = []
  sans.forEach((san, index) => {
    if (white) parts.push(`${n}.${san}`)
    else { parts.push(index === 0 ? `${n}…${san}` : san); n++ }
    white = !white
  })
  return parts.join(' ')
}
