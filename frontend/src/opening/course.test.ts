import { beforeAll, describe, expect, it } from 'vitest'
import { START_FEN } from '../chess/fen'
import { applyMove, gameStatus, legalMoves } from '../chess/movegen'
import type { Position } from '../chess/types'
import { moveFromSAN, moveToSAN } from '../chess/san'
import { drillChoices, moveKey } from '../course/pattern'
import { courseMessages } from '../courseI18n'
import { languages } from '../i18n'
import { classicGames } from '../qipu/classics'
import { sanTokens } from '../chess/san'
import { loadOpeningBook, traceOpening } from './book'
import type { OpeningBook } from './eco/matcher'
import { materialBalance, openingLessons, playLine, trapStep, trapTokens } from './course'
import { openingLessonFamilies, openingLessonFor, openingLessonIds, openingLessonPath } from './lessonMap'

const han = /\p{Script=Han}/u
const xiangqi = /九宫|河界|炮|将帅|帅|卒|象眼|马腿|蹩|困毙|照面|红方|ICCS|ECCO|Pikafish|xiangqi|cannon|palace|river|chasoft|Vietcotuong|WXF/i

let book: OpeningBook
const squareIndex = (name: string) => (Number(name[1]) - 1) * 8 + name.charCodeAt(0) - 97
const canCapture = (position: Position, square: number) => legalMoves(position).some((move) => move.to === square)
beforeAll(async () => { book = await loadOpeningBook() })

function trace(sans: readonly string[]) {
  const line = playLine(sans)
  return { line, trace: traceOpening(START_FEN, line.moves, book)! }
}

describe('opening course: lessons and lines', () => {
  it('has twelve lessons, one per opening family group, in the order of the lesson map', () => {
    expect(openingLessons.map((lesson) => lesson.id)).toEqual([...openingLessonIds])
    expect(openingLessons.map((lesson) => lesson.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    const families = Object.values(openingLessonFamilies).flat()
    expect(new Set(families).size, 'no family belongs to two lessons').toBe(families.length)
    // every family exists in the shipped book
    const bookFamilies = new Set(book.data.lines.map(([, name]) => name.split(':')[0].split(',')[0].trim()))
    for (const family of families) expect(bookFamilies.has(family), family).toBe(true)
  })

  it('replays every main line through the move generator, in canonical SAN', () => {
    for (const lesson of openingLessons) {
      const sans = lesson.line.map((ply) => ply.san)
      const line = playLine(sans)
      expect(line.sans, lesson.id).toEqual(sans)
      expect(gameStatus(line.positions.at(-1)!), lesson.id).toBe('ongoing')
      expect(sans.length, lesson.id).toBeGreaterThanOrEqual(8)
    }
  })

  it('keeps every main line inside the opening book and names it exactly as the opening chip does', () => {
    for (const lesson of openingLessons) {
      const { trace: t } = trace(lesson.line.map((ply) => ply.san))
      expect(t.firstExitPly, `${lesson.id}: leaves the book`).toBeNull()
      expect(t.lastBookPly).toBe(lesson.line.length)
      const info = t.plies.at(-1)!.opening!
      expect(info.code, lesson.id).toBe(lesson.eco)
      expect(info.nameEn, lesson.id).toBe(lesson.bookName)
      expect(openingLessonFor(info.nameEn), lesson.id).toBe(lesson.id)
      expect(openingLessonFor(info.id), `${lesson.id}: by chip id`).toBe(lesson.id)
    }
  })

  it('maps generic and unrelated openings to no lesson', () => {
    expect(openingLessonFor("King's Pawn Game")).toBeNull()
    expect(openingLessonFor("C40 King's Knight Opening")).toBeNull()
    expect(openingLessonFor("A40 Queen's Pawn Game")).toBeNull()
    expect(openingLessonFor('A45 Indian Defense')).toBeNull()
    expect(openingLessonFor('A10 English Opening')).toBeNull()
    expect(openingLessonFor(undefined)).toBeNull()
    expect(openingLessonFor("C60 Ruy Lopez")).toBe('ruy-lopez')
    expect(openingLessonFor("C30 King's Gambit Declined: Classical Variation #2")).toBe('kings-gambit')
    expect(openingLessonPath('sicilian')).toBe('/course/opening?lesson=sicilian')
  })
})

describe('opening course: traps', () => {
  it('has one or two traps per lesson, each legal, in canonical SAN, inside this lesson\'s opening', () => {
    for (const lesson of openingLessons) {
      expect(lesson.traps.length, lesson.id).toBeGreaterThanOrEqual(1)
      expect(lesson.traps.length, lesson.id).toBeLessThanOrEqual(2)
      for (const trap of lesson.traps) {
        const label = `${lesson.id}/${trap.id}`
        const tokens = trapTokens(trap)
        const { line, trace: t } = trace(tokens)
        expect(line.sans, label).toEqual(tokens)
        // the mistake is the move played into the position the learner sees; the refutation follows it
        expect(trap.mistake, label).toBeGreaterThanOrEqual(3)
        expect(trap.mistake + 1, label).toBeLessThan(tokens.length)
        // the book names the position at the mistake as this lesson's opening
        expect(openingLessonFor(t.plies[trap.mistake + 1].opening?.nameEn), `${label}: opening at the mistake`).toBe(lesson.id)
      }
    }
  })

  it('checks each trap outcome on the final position', () => {
    for (const lesson of openingLessons) {
      for (const trap of lesson.traps) {
        const label = `${lesson.id}/${trap.id}`
        const line = playLine(trapTokens(trap))
        const before = line.positions[trap.mistake]
        const end = line.positions.at(-1)!
        const erring = before.turn
        const sign = erring === 'r' ? -1 : 1 // the punishing side's point of view
        const swing = sign * (materialBalance(end) - materialBalance(before)) + 0 // + 0: no -0
        if (trap.outcome === 'mate') {
          expect(gameStatus(end), label).toBe('checkmate')
          expect(end.turn, `${label}: the side that erred is mated`).toBe(erring)
        } else if (trap.outcome === 'material') {
          expect(trap.gain, label).toBeGreaterThanOrEqual(1)
          expect(swing, label).toBeGreaterThanOrEqual(trap.gain!)
          expect(gameStatus(end), label).toBe('ongoing')
        } else if (trap.outcome === 'regain') {
          expect(swing, label).toBe(0)
        } else if (trap.outcome === 'trapped') {
          const square = squareIndex(trap.trapped!)
          const piece = end.board[square]
          expect(piece?.color, `${label}: the trapped piece belongs to the side that erred`).toBe(erring)
          expect(piece?.type === 'p' || piece?.type === 'k', label).toBe(false)
          expect(end.turn, label).toBe(erring)
          // attacked where it stands, and every move it has can be answered by capturing it
          expect(canCapture({ ...end, turn: end.turn === 'r' ? 'b' : 'r', enPassant: null }, square), `${label}: attacked`).toBe(true)
          const escapes = legalMoves(end, square)
          expect(escapes.length, label).toBeGreaterThan(0)
          for (const move of escapes) expect(canCapture(applyMove(end, move), move.to), `${label}: escape to ${move.to}`).toBe(true)
        } else {
          const rights = erring === 'r' ? /[KQ]/ : /[kq]/
          expect(before.castling ?? '', `${label}: could castle before`).toMatch(rights)
          expect(end.castling ?? '', `${label}: cannot castle after`).not.toMatch(rights)
          expect(swing, label).toBe(0)
        }
      }
    }
  })

  it('offers the refutation among three distinct legal choices, and the better move is legal', () => {
    for (const lesson of openingLessons) {
      for (const [index, trap] of lesson.traps.entries()) {
        const label = `${lesson.id}/${trap.id}`
        const line = playLine(trapTokens(trap))
        const position = line.positions[trap.mistake + 1]
        const step = trapStep(trap)
        const main = moveFromSAN(position, step.san)
        for (const san of step.also ?? []) expect(() => moveFromSAN(position, san), `${label}: also ${san}`).not.toThrow()
        const choices = drillChoices(position, step, lesson.number + index)
        expect(choices, label).toHaveLength(3)
        expect(new Set(choices.map(moveKey)).size, label).toBe(3)
        expect(choices.map(moveKey), label).toContain(moveKey(main))
        const better = moveFromSAN(line.positions[trap.better.at], trap.better.san)
        expect(moveToSAN(line.positions[trap.better.at], better), `${label}: better move SAN`).toBe(trap.better.san)
        expect(trap.better.at, label).toBeLessThanOrEqual(trap.mistake)
        expect(trap.better.san, `${label}: better differs from what was played`).not.toBe(trapTokens(trap)[trap.better.at])
        expect(legalMoves(position).length, label).toBeGreaterThan(3)
      }
    }
  })
})

describe('opening course: text', () => {
  const texts = (lesson: (typeof openingLessons)[number]) => [
    lesson.title, lesson.summary, lesson.plans.white, lesson.plans.black,
    ...lesson.ideas.flatMap((idea) => [idea.title, idea.body]),
    ...lesson.line.map((ply) => ply.note),
    ...lesson.traps.flatMap((trap) => [trap.title, trap.why, trap.better.note]),
    lesson.quiz.prompt, ...lesson.quiz.choices.flatMap((choice) => [choice.text, choice.feedback]),
    ...lesson.reviewPrompts,
  ]

  it('writes every lesson in Chinese and English, with enough detail', () => {
    for (const lesson of openingLessons) {
      for (const text of texts(lesson)) {
        expect(text.zh, `${lesson.id}: ${text.en}`).toMatch(han)
        expect(text.en, `${lesson.id}: ${text.en}`).not.toMatch(han)
      }
      expect(lesson.ideas, lesson.id).toHaveLength(3)
      for (const idea of lesson.ideas) expect(idea.body.en.length, `${lesson.id}: ${idea.title.en}`).toBeGreaterThanOrEqual(160)
      for (const ply of lesson.line) expect(ply.note.en.length, `${lesson.id}: ${ply.san}`).toBeGreaterThanOrEqual(15)
      for (const trap of lesson.traps) expect(trap.why.en.length, `${lesson.id}: ${trap.id}`).toBeGreaterThanOrEqual(100)
      expect(lesson.quiz.choices).toHaveLength(3)
      expect(lesson.quiz.choices.filter((choice) => choice.correct), lesson.id).toHaveLength(1)
      expect(lesson.reviewPrompts, lesson.id).toHaveLength(3)
    }
  })

  it('names the opening in the title the way the book does in Chinese', () => {
    for (const lesson of openingLessons) {
      const zhNames = lesson.families.map((family) => book.families[family]?.nameZh).filter(Boolean) as string[]
      expect(zhNames.length, lesson.id).toBeGreaterThan(0)
      expect(zhNames.some((name) => lesson.title.zh.includes(name)), `${lesson.id}: ${lesson.title.zh}`).toBe(true)
    }
  })

  it('contains no xiangqi vocabulary', () => {
    const all = JSON.stringify(openingLessons.map(texts))
    expect(all.match(xiangqi)?.[0] ?? null).toBeNull()
  })

  it('links only Library classics played in the lesson\'s own opening', () => {
    for (const lesson of openingLessons) {
      if (!lesson.classic) continue
      const game = classicGames.find((item) => item.id === lesson.classic)
      expect(game, `${lesson.id}: ${lesson.classic}`).toBeDefined()
      const t = trace(sanTokens(game!.pgn)).trace
      const names = t.plies.map((ply) => openingLessonFor(ply.opening?.nameEn))
      expect(names, `${lesson.id}: ${lesson.classic}`).toContain(lesson.id)
    }
    expect(openingLessons.filter((lesson) => lesson.classic).length).toBeGreaterThanOrEqual(8)
  })

  it('has the opening-course UI strings in every interface language', () => {
    for (const { code } of languages) {
      const m = courseMessages(code)
      for (const key of ['openingHeroTitle', 'openingHeroCopy', 'mainLineEyebrow', 'playLineHint', 'notTheLine', 'trapsEyebrow', 'findRefutation', 'betterWas', 'learnThisOpening'] as const) {
        expect(m[key].trim(), `${code}.${key}`).not.toBe('')
      }
    }
  })
})
