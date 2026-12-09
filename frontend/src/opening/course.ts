// Chess opening course: twelve openings, each with its ideas and plans, a main line to play through
// move by move, and one or two traps or typical mistakes. Lines are SAN from the start position and
// are replayed through the move generator in opening/course.test.ts, which also checks that every
// main line and trap line is named by the shipped opening book (opening/book.ts) as an opening of
// this lesson (opening/lessonMap.ts), so a lesson always matches what the opening chip shows.
// Prose is original, in Chinese and English; other locales read the English.
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import { moveFromSAN, moveToSAN } from '../chess/san'
import type { Color, Move, Position } from '../chess/types'
import type { Bilingual, DrillStep } from '../course/pattern'
import { openingLessonData } from './lessonData'
import { openingLessonFamilies, type OpeningLessonId } from './lessonMap'

export type { OpeningLessonId }

export interface LinePly {
  san: string
  note: Bilingual
}

/**
 * How a trap ends, each checked by the tests on the final position of the trap line:
 * mate: checkmate; material: the punishing side gains at least `gain` points (P1 N3 B3 R5 Q9) against
 * the position before the mistake; regain: material is back to what it was before the mistake (a pawn
 * grab that won nothing); castling: the side that erred can no longer castle; trapped: the erring side's
 * piece on `trapped` is attacked and every move it has lands on a square where it can be taken.
 */
export type TrapOutcome = 'mate' | 'material' | 'regain' | 'castling' | 'trapped'

export interface OpeningTrap {
  id: string
  title: Bilingual
  /** SAN from the start position, space separated. */
  san: string
  /** 0-based index (in `san`) of the mistake. The learner has to find the next move, the refutation. */
  mistake: number
  /** Other refutations that count as correct (the line continues with the main one). */
  also?: string[]
  outcome: TrapOutcome
  gain?: number
  /** square of the trapped piece, e.g. 'b3' (outcome 'trapped') */
  trapped?: string
  /** What the refutation does and how the rest of the line goes. */
  why: Bilingual
  /** The move that should have been played instead, at ply index `at` of `san`. */
  better: { at: number; san: string; note: Bilingual }
}

export interface OpeningLessonData {
  id: OpeningLessonId
  /** ECO code and English book name of the deepest named position at the end of the main line. */
  eco: string
  bookName: string
  /** Board orientation: the side whose opening this is. */
  side: Color
  title: Bilingual
  summary: Bilingual
  ideas: { title: Bilingual; body: Bilingual }[]
  plans: { white: Bilingual; black: Bilingual }
  line: LinePly[]
  traps: OpeningTrap[]
  quiz: { prompt: Bilingual; choices: { text: Bilingual; correct?: boolean; feedback: Bilingual }[] }
  reviewPrompts: Bilingual[]
  /** id of a Library classic game (qipu/classics.ts) played in this opening. */
  classic?: string
}

export interface OpeningLesson extends OpeningLessonData {
  number: number
  families: readonly string[]
}

export const openingLessons: OpeningLesson[] = openingLessonData.map((lesson, index) => ({
  ...lesson,
  number: index + 1,
  families: openingLessonFamilies[lesson.id],
}))

export interface PlayedLine {
  positions: Position[]
  moves: Move[]
  sans: string[]
}

/** Replays SAN tokens from the start position. Throws on an illegal or ambiguous move. */
export function playLine(sans: readonly string[], fen = START_FEN): PlayedLine {
  const positions = [fromFEN(fen)]
  const moves: Move[] = []
  const out: string[] = []
  for (const token of sans) {
    const before = positions[positions.length - 1]
    const move = moveFromSAN(before, token)
    moves.push(move)
    out.push(moveToSAN(before, move))
    positions.push(applyMove(before, move))
  }
  return { positions, moves, sans: out }
}

export const trapTokens = (trap: OpeningTrap) => trap.san.split(' ')

/** The refutation as a drill step, so the course's choice picker (course/pattern drillChoices) can be reused. */
export function trapStep(trap: OpeningTrap): DrillStep {
  return { san: trapTokens(trap)[trap.mistake + 1], solve: true, also: trap.also, why: trap.why }
}

/** "1.e4 e5 2.Nf3" / "3...Nd4" style move label for ply index `ply` (0-based) of a game from the start. */
export function moveLabel(ply: number, san: string): string {
  const n = Math.floor(ply / 2) + 1
  return ply % 2 === 0 ? `${n}.${san}` : `${n}...${san}`
}

export function formatMoves(sans: readonly string[], from = 0): string {
  return sans.map((san, i) => {
    const ply = from + i
    return ply % 2 === 0 ? `${Math.floor(ply / 2) + 1}.${san}` : i === 0 ? moveLabel(ply, san) : san
  }).join(' ')
}

const values: Record<string, number> = { p: 1, h: 3, e: 3, r: 5, a: 9, k: 0, c: 0 }

/** Material balance from White's point of view. */
export function materialBalance(position: Position): number {
  let total = 0
  for (const piece of position.board) if (piece) total += (piece.color === 'r' ? 1 : -1) * values[piece.type]
  return total
}
