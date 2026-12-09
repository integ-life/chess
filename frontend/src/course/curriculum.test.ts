import { describe, expect, it } from 'vitest'
import { curriculumStages, openStages, totalCurriculumLessons } from './curriculum'
import { foundationLessons } from './foundation'
import { mateLessons, mateExamples, mateTransferExamples } from './mates'
import { openingLessons } from '../opening/course'
import { courseMessages } from '../courseI18n'
import { languages } from '../i18n'
import { fromFEN } from '../chess/fen'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import { moveFromSAN, moveToSAN } from '../chess/san'

const han = /\p{Script=Han}/u
// xiangqi-only vocabulary that must never come back into the chess course
const xiangqi = /九宫|河界|炮|将帅|帅|卒|象眼|马腿|蹩|困毙|照面|ICCS|ECCO|Pikafish|xiangqi|cannon|palace|river|chasoft|Vietcotuong|WXF/i

describe('courses hub', () => {
  it('lists eight stages and opens only the ones with validated chess lessons', () => {
    expect(curriculumStages.map((stage) => stage.id)).toEqual(['foundation', 'mates', 'tactics', 'opening', 'middlegame-evaluation', 'middlegame-plans', 'endgames', 'practice'])
    expect(curriculumStages.map((stage) => stage.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(openStages.map((stage) => stage.id)).toEqual(['foundation', 'mates', 'opening'])
    expect(openStages.map((stage) => stage.path)).toEqual(['/course/foundation', '/course/mates', '/course/opening'])
  })

  it('counts only lessons that really exist', () => {
    expect(totalCurriculumLessons).toBe(foundationLessons.length + mateLessons.length + openingLessons.length)
    expect(totalCurriculumLessons).toBe(36)
    expect(curriculumStages[0].lessons).toEqual(foundationLessons.map((lesson) => lesson.title))
    expect(curriculumStages[1].lessons).toEqual(mateLessons.map((lesson) => lesson.title))
    expect(curriculumStages[3].lessons).toEqual(openingLessons.map((lesson) => lesson.title))
  })

  it('writes every stage in Chinese and English', () => {
    for (const stage of curriculumStages) {
      for (const text of [stage.title, stage.level, stage.summary, ...stage.lessons]) {
        expect(text.zh, `${stage.id}: ${text.en}`).toMatch(han)
        expect(text.en, `${stage.id}: ${text.en}`).not.toMatch(han)
      }
    }
  })

  it('has course UI strings for every interface language', () => {
    const keys = Object.keys(courseMessages('en')).sort()
    for (const { code } of languages) {
      const messages = courseMessages(code)
      expect(Object.keys(messages).sort(), code).toEqual(keys)
      for (const [key, value] of Object.entries(messages)) expect(value.trim(), `${code}.${key}`).not.toBe('')
      if (code !== 'zh-CN' && code !== 'ja') for (const [key, value] of Object.entries(messages)) expect(value, `${code}.${key}`).not.toMatch(han)
    }
  })

  it('contains no xiangqi vocabulary anywhere in the course text', () => {
    const text = JSON.stringify([curriculumStages, foundationLessons, mateLessons, mateExamples, mateTransferExamples, openingLessons, ...languages.map(({ code }) => courseMessages(code))])
    expect(text.match(xiangqi)?.[0] ?? null).toBeNull()
  })
})

describe('foundation course', () => {
  it('ships eight bilingual lessons', () => {
    expect(foundationLessons.map((lesson) => lesson.id)).toEqual(['board', 'pieces', 'pawns', 'castling', 'checkmate', 'draws', 'notation', 'values'])
    for (const lesson of foundationLessons) {
      const texts = [lesson.title, lesson.summary, ...lesson.keyPoints, lesson.practice.prompt, lesson.practice.success, lesson.ruling.prompt, lesson.ruling.answer,
        ...lesson.sections.flatMap((section) => [section.title, section.body]), lesson.quiz.prompt, ...lesson.quiz.choices.flatMap((choice) => [choice.text, choice.feedback]), ...lesson.reviewPrompts]
      for (const text of texts) {
        if (text.zh !== text.en) expect(text.zh, `${lesson.id}: ${text.en}`).toMatch(han) // identical only for notation such as d1 or N
        expect(text.en, `${lesson.id}: ${text.en}`).not.toMatch(han)
      }
      expect(lesson.sections).toHaveLength(3)
      for (const section of lesson.sections) expect(section.body.en.length, `${lesson.id}: ${section.title.en}`).toBeGreaterThanOrEqual(100)
      expect(lesson.keyPoints).toHaveLength(3)
      expect(lesson.quiz.choices.filter((choice) => choice.correct)).toHaveLength(1)
      expect(lesson.reviewPrompts).toHaveLength(3)
    }
  })

  it('validates every practice position and answer with the move generator', () => {
    for (const lesson of foundationLessons) {
      const { practice } = lesson
      const pos = fromFEN(practice.fen)
      expect(gameStatus(pos), lesson.id).toBe('ongoing')
      expect(practice.accept.length).toBeGreaterThan(0)
      for (const san of practice.accept) {
        const move = moveFromSAN(pos, san)
        expect(moveToSAN(pos, move), `${lesson.id}: canonical SAN`).toBe(san)
      }
      // a wrong but legal move exists, so the board exercise is a real choice
      expect(legalMoves(pos).length, lesson.id).toBeGreaterThan(practice.accept.length)
      for (const san of practice.illegal ?? []) expect(() => moveFromSAN(pos, san), `${lesson.id}: ${san} must be illegal`).toThrow()
    }
  })

  it('makes each exercise test the rule it teaches', () => {
    const byId = Object.fromEntries(foundationLessons.map((lesson) => [lesson.id, lesson]))
    const play = (id: string) => { const pos = fromFEN(byId[id].practice.fen); return { pos, after: byId[id].practice.accept.map((san) => applyMove(pos, moveFromSAN(pos, san))) } }

    // en passant: the captured pawn disappears from the square beside
    const pawns = play('pawns')
    expect(pawns.pos.enPassant).not.toBeNull()
    expect(pawns.after[0].board.filter(Boolean)).toHaveLength(3)

    // castling: kingside is illegal through an attacked square, queenside works
    expect(byId.castling.practice.illegal).toEqual(['O-O'])
    expect(play('castling').after[0].board[2]?.type).toBe('k')

    // checkmate: the accepted moves are exactly the mates, and one tempting move stalemates
    const mate = play('checkmate')
    const mates = legalMoves(mate.pos).filter((move) => gameStatus(applyMove(mate.pos, move)) === 'checkmate').map((move) => moveToSAN(mate.pos, move))
    expect(mates.sort()).toEqual([...byId.checkmate.practice.accept].sort())
    expect(legalMoves(mate.pos).some((move) => gameStatus(applyMove(mate.pos, move)) === 'stalemate')).toBe(true)

    // draws: afterwards only king + bishop against king remain (insufficient material)
    const draw = play('draws').after[0]
    expect(draw.board.filter(Boolean).map((piece) => `${piece!.color}${piece!.type}`).sort()).toEqual(['be', 'bk', 'rk'])

    // notation: the plain SAN is ambiguous, so disambiguation is required
    expect(byId.notation.practice.illegal).toEqual(['Nd2'])

    // values: the answer captures the undefended bishop
    const values = play('values')
    expect(values.pos.board[moveFromSAN(values.pos, 'Qxa7').to]?.type).toBe('e')
  })
})
