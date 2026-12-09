import { describe, expect, it } from 'vitest'
import { mateExamples, mateLessonForPattern, mateLessons, mateTransferExamples } from './mates'
import { mateExercises, mateReviewExercises } from './exercises/mates'
import { acceptedMoves, buildDrillLine, drillChoices, formatLine, moveKey } from './pattern'
import type { DrillLine } from './pattern'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import { moveFromSAN, moveToSAN } from '../chess/san'
import { MATE_PATTERNS, classifyMate, type MatePatternId } from '../chess/matePatterns'
import type { Position } from '../chess/types'

const han = /\p{Script=Han}/u

/** Can the side to move force mate within n of its own moves? (brute force, fine for these small positions) */
function mateIn(pos: Position, n: number): boolean {
  if (n <= 0) return false
  for (const move of legalMoves(pos)) {
    const after = applyMove(pos, move)
    const status = gameStatus(after)
    if (status === 'checkmate') return true
    if (status === 'stalemate' || n === 1) continue
    if (legalMoves(after).every((reply) => mateIn(applyMove(after, reply), n - 1))) return true
  }
  return false
}

/** Moves that force mate within n moves of the side to move. */
function matingMoves(pos: Position, n: number): string[] {
  return legalMoves(pos).filter((move) => {
    const after = applyMove(pos, move)
    const status = gameStatus(after)
    if (status === 'checkmate') return true
    if (status === 'stalemate' || n === 1) return false
    return legalMoves(after).every((reply) => mateIn(applyMove(after, reply), n - 1))
  }).map(moveKey).sort()
}

/** label → the named pattern its final mate classifies as (filled by checkLine) */
const namedByLine: Record<string, MatePatternId> = {}

/** The pattern each lesson's main line and transfer must end in. */
const expectedPatterns: Record<string, [main: MatePatternId, transfer: MatePatternId]> = {
  'kq-mate': ['kq-mate', 'kq-mate'],
  'kr-box': ['kr-box', 'kr-box'],
  ladder: ['ladder', 'ladder'],
  'back-rank': ['back-rank', 'back-rank'],
  scholars: ['scholars', 'fools'],
  smothered: ['smothered', 'smothered'],
  arabian: ['arabian', 'arabian'],
  anastasia: ['anastasia', 'anastasia'],
  boden: ['boden', 'double-bishop'],
  legal: ['legal', 'legal'],
  opera: ['opera', 'opera'],
  morphy: ['morphy', 'pillsbury'],
  hook: ['hook', 'hook'],
  damiano: ['damiano', 'lolli'],
  epaulette: ['epaulette', 'epaulette'],
  dovetail: ['dovetail', 'swallows-tail'],
}
/** Patterns a lesson links and explains in prose without playing them on the board (known gap). */
const proseOnly: Partial<Record<string, MatePatternId[]>> = { ladder: ['queen-ladder'], 'back-rank': ['corridor'] }
/** Lessons written with a tempting wrong move explained in the main line. */
const withTraps = ['kq-mate', 'opera', 'morphy', 'hook', 'damiano', 'epaulette', 'dovetail']

function checkLine(label: string, line: DrillLine, patterns: MatePatternId[]) {
  const built = buildDrillLine(line)
  // SAN is written exactly as the generator prints it, including + and #
  expect(built.sans, `${label}: canonical SAN`).toEqual(line.steps.map((step) => step.san))
  const last = built.positions[built.positions.length - 1]
  expect(gameStatus(last), `${label}: ends in checkmate`).toBe('checkmate')

  // the final mate is recognised as one of the lesson's named patterns (this is what links games to lessons)
  const start = built.positions[0]
  const ply = ((start.fullmove ?? 1) - 1) * 2 + (start.turn === 'b' ? 1 : 0) + built.moves.length
  const n = built.moves.length
  const named = classifyMate(built.positions[n - 1], built.moves[n - 1], last, { ply })
  expect(named?.id, `${label}: named pattern`).toBeDefined()
  expect(patterns, `${label}: ${named?.id}`).toContain(named!.id)
  namedByLine[label] = named!.id

  const solveSide = built.positions[line.steps.findIndex((step) => step.solve)].turn
  line.steps.forEach((step, index) => {
    const pos = built.positions[index]
    expect(step.why.zh, `${label} #${index} zh`).toMatch(han)
    expect(step.why.en, `${label} #${index} en`).not.toMatch(han)
    if (!step.solve) return
    expect(pos.turn, `${label} #${index}: solve steps belong to one side`).toBe(solveSide)
    const remaining = line.steps.slice(index).filter((item) => item.solve).length
    const accepted = acceptedMoves(pos, step).map(moveKey).sort()
    // every accepted move forces mate within the remaining moves, nothing mates faster, and no other move does it
    expect(mateIn(pos, remaining - 1), `${label} #${index}: no faster mate`).toBe(false)
    expect(matingMoves(pos, remaining), `${label} #${index} ${step.san}: accepted = all fastest mates`).toEqual(accepted)
    for (const trap of step.traps ?? []) {
      const move = moveFromSAN(pos, trap.san)
      // the page matches a played move to its trap note by SAN string, so the SAN must be canonical
      expect(moveToSAN(pos, move), `${label} trap SAN`).toBe(trap.san)
      expect(accepted, `${label} trap ${trap.san}`).not.toContain(moveKey(move))
      expect(trap.note.zh).toMatch(han)
    }
    // the three choices hold exactly one accepted move: the main one
    const choices = drillChoices(pos, step, index).map(moveKey)
    expect(new Set(choices).size, `${label} #${index}: distinct choices`).toBe(Math.min(3, legalMoves(pos).length))
    expect(choices.filter((key) => accepted.includes(key)), `${label} #${index}: one right choice`).toEqual([moveKey(moveFromSAN(pos, step.san))])
  })
  return built
}

describe('mates course', () => {
  it('has sixteen lessons with matching lines, transfers, quizzes and review prompts', () => {
    const ids = mateLessons.map((lesson) => lesson.id)
    expect(ids).toHaveLength(16)
    expect(Object.keys(expectedPatterns).sort()).toEqual([...ids].sort())
    expect(Object.keys(mateExamples).sort()).toEqual([...ids].sort())
    expect(Object.keys(mateTransferExamples).sort()).toEqual([...ids].sort())
    expect(Object.keys(mateExercises).sort()).toEqual([...ids].sort())
    expect(Object.keys(mateReviewExercises).sort()).toEqual([...ids].sort())
  })

  it('writes every lesson in Chinese and English', () => {
    for (const lesson of mateLessons) {
      const texts = [lesson.title, lesson.summary, lesson.transferNote, lesson.defenseNote, ...lesson.pattern, ...lesson.reviewPrompts,
        ...lesson.explanation.flatMap((section) => [section.title, section.body]), lesson.quiz.prompt,
        ...lesson.quiz.choices.flatMap((choice) => [choice.text, choice.feedback])]
      for (const text of texts) {
        if (text.zh !== text.en) expect(text.zh, `${lesson.id}: ${text.en}`).toMatch(han) // identical only for notation such as d1 or N
        expect(text.en, `${lesson.id}: ${text.en}`).not.toMatch(han)
        expect(text.en.trim().length).toBeGreaterThan(1)
      }
      expect(lesson.explanation).toHaveLength(3)
      for (const section of lesson.explanation) expect(section.body.en.length, `${lesson.id}: ${section.title.en}`).toBeGreaterThanOrEqual(80)
      expect(lesson.pattern.length).toBeGreaterThanOrEqual(3)
      expect(lesson.quiz.choices).toHaveLength(3)
      expect(lesson.quiz.choices.filter((choice) => choice.correct)).toHaveLength(1)
      expect(new Set(lesson.reviewPrompts.map((prompt) => prompt.en)).size).toBe(lesson.reviewPrompts.length)
    }
  })

  for (const lesson of mateLessons) {
    it(`${lesson.id}: the lesson line and the transfer replay legally to a ${lesson.patterns.join('/')} mate`, () => {
      const main = mateExamples[lesson.id]
      const transfer = mateTransferExamples[lesson.id]
      const built = checkLine(`${lesson.id} main`, main, lesson.patterns)
      const transferBuilt = checkLine(`${lesson.id} transfer`, transfer, lesson.patterns)
      expect(transfer.fen, 'transfer is a different position').not.toBe(main.fen)
      expect(transfer.steps[0].solve, 'transfer starts with the learner to move').toBe(true)
      expect(main.steps.some((step) => step.solve)).toBe(true)
      expect(formatLine(built.positions[0], built.sans)).toMatch(/^1[.…]/)
      expect(formatLine(transferBuilt.positions[0], transferBuilt.sans).length).toBeGreaterThan(3)
      // each line ends in its intended pattern, and together the two lines play every pattern the lesson links
      const shown = [namedByLine[`${lesson.id} main`], namedByLine[`${lesson.id} transfer`]]
      expect(shown, `${lesson.id}: patterns played`).toEqual(expectedPatterns[lesson.id])
      expect(new Set([...shown, ...(proseOnly[lesson.id] ?? [])]), `${lesson.id}: every linked pattern is played`).toEqual(new Set(lesson.patterns))
      if (withTraps.includes(lesson.id)) expect(main.steps.some((step) => step.traps?.length), `${lesson.id}: a trap is explained`).toBe(true)
    }, 120_000) // brute-force mate search (mate in three) takes seconds and far longer on a loaded machine
  }

  it('links all 23 named mate patterns to a lesson, so every mate card can open one', () => {
    const ids = Object.keys(MATE_PATTERNS) as MatePatternId[]
    expect(ids).toHaveLength(23)
    for (const id of ids) expect(MATE_PATTERNS[id].lessonId, id).toBeDefined()
  })

  it('teaches the stalemate trap in the king-and-queen lesson', () => {
    const line = mateExamples['kq-mate']
    const built = buildDrillLine(line)
    const index = line.steps.findIndex((step) => step.traps?.length)
    const trap = line.steps[index].traps![0]
    expect(gameStatus(applyMove(built.positions[index], moveFromSAN(built.positions[index], trap.san)))).toBe('stalemate')
  })

  it('links every named mate pattern it teaches, and MATE_PATTERNS.lessonId points back here', () => {
    const lessonIds = new Set(mateLessons.map((lesson) => lesson.id))
    for (const lesson of mateLessons) {
      expect(lesson.patterns.length).toBeGreaterThan(0)
      for (const pattern of lesson.patterns) expect(MATE_PATTERNS[pattern].lessonId, pattern).toBe(lesson.id)
    }
    for (const [id, info] of Object.entries(MATE_PATTERNS) as [MatePatternId, (typeof MATE_PATTERNS)[MatePatternId]][]) {
      if (info.lessonId === undefined) { expect(mateLessonForPattern[id], id).toBeUndefined(); continue }
      expect(lessonIds.has(info.lessonId as never), `${id} -> ${info.lessonId}`).toBe(true)
      expect(mateLessonForPattern[id], id).toBe(info.lessonId)
    }
  })
})
