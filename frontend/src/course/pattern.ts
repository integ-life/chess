import { fromFEN } from '../chess/fen'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import { moveFromSAN, moveToSAN } from '../chess/san'
import type { Move, PieceType, Position } from '../chess/types'
import { fileOf, rankOf } from '../chess/types'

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

// ---------------------------------------------------------------------------------------------
// Legacy types and helpers. The opening course (opening/course.ts) and the tracks that are not
// rebuilt yet still import them; they are chess-correct (8×8 squares, chess piece names).

export interface CourseLineExample {
  id: string
  title: string
  result: string
  initialFen: string
  moves: string[]
  fullMoves?: string[]
  sourceName: string
  sourceUrl: string
}

export interface PatternLesson {
  id: string
  title: string
  summary: string
  transferNote?: string
  defenseNote?: string
  deliverable?: string[]
  reviewPrompts: string[]
  explanation: { title: string; body: string }[]
  pattern: string[]
  steps: { purpose: string; alternative: string }[]
  quiz: { prompt: string; choices: { text: string; correct?: boolean; feedback: string }[] }
}

const pieceNames: Record<PieceType, string> = { k: '王', a: '后', r: '车', e: '象', h: '马', p: '兵', c: '后' }
const squareName = (square: number) => `${String.fromCharCode(97 + fileOf(square))}${rankOf(square) + 1}`
const boardArea = (square: number) => fileOf(square) < 3 ? '后翼' : fileOf(square) > 4 ? '王翼' : '中心'

export const coursePieceName = (piece: PieceType) => pieceNames[piece]

/** One Chinese sentence describing a move in chess terms (used by the opening course). */
export function describeCourseMove(position: Position, move: Move): string {
  const piece = position.board[move.from]
  if (!piece) return '这步改变了走子顺序，但起点上没有棋子'
  const target = position.board[move.to]
  const action = {
    h: '改变它控制的格子',
    r: '把车转到新的直线或横线上',
    p: '改变兵形和中心空间',
    e: '换到另一条斜线',
    a: '让后换到新的线路',
    c: '让后换到新的线路',
    k: '改变王的位置和安全',
  }[piece.type]
  let san = `${squareName(move.from)}-${squareName(move.to)}`
  try { san = moveToSAN(position, move) } catch { /* keep the square pair */ }
  return `${san}：${pieceNames[piece.type]}从 ${squareName(move.from)} 走到 ${squareName(move.to)}（${boardArea(move.to)}），${action}${target ? `，并吃掉对方的${pieceNames[target.type]}` : ''}；走完后还要检查己方王的安全和对手最强的回应`
}
