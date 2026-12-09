// Public study records that open in Analysis (/explore?qipu=<id>): the Library's classic games and
// learning lines, plus the opening-course example games (opening/examples.ts) so course links keep working.
// Library records are built per locale (zh-CN text where we have it, English otherwise) from SAN, through
// the app's own move generator, so an illegal score fails loudly in tests instead of in the UI.
import { START_FEN, fromFEN, toFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import { moveToICCS } from '../chess/notation'
import { moveFromSAN, sanTokens } from '../chess/san'
import type { Locale } from '../i18n'
import { courseExampleQipuRecords } from '../opening/examples'
import { libraryMessages, type LibraryText } from '../libraryI18n'
import { classicGames, type ClassicGame } from './classics'
import type { LocalizedText, QipuMove, QipuRecord } from './format'
import { libraryStudies, type LibraryStudy, type StudyMove } from './studies'

export const CLASSIC_PREFIX = 'classic-'
export const STUDY_PREFIX = 'study-'

export function localize(text: LocalizedText, locale: Locale): string {
  return locale === 'zh-CN' && text.zh ? text.zh : text.en
}

/** "17.Rd8#" → 33 (1-based ply), "16...Nxb8" → 32 */
export function anchorPly(at: string): { ply: number; san: string } {
  const m = /^(\d+)(\.\.\.|\.)(.+)$/.exec(at)
  if (!m) throw new Error(`bad move anchor: ${at}`)
  return { ply: (Number(m[1]) - 1) * 2 + (m[2] === '...' ? 2 : 1), san: m[3] }
}

/** SAN tokens → UCI, resolved by the move generator (throws on an illegal or ambiguous move). */
export function sanLineToUci(san: readonly string[], fen = START_FEN): string[] {
  let pos = fromFEN(fen)
  return san.map((token) => {
    const move = moveFromSAN(pos, token)
    pos = applyMove(pos, move)
    return moveToICCS(move)
  })
}

export function classicMoves(game: ClassicGame): string[] {
  return sanTokens(game.pgn)
}

export function classicTitle(game: ClassicGame, locale: Locale): string {
  const players = `${localize(game.white, locale)} – ${localize(game.black, locale)}`
  const colon = locale === 'zh-CN' ? '：' : ': '
  return game.nickname ? `${localize(game.nickname, locale)}${colon}${players}` : players
}

function resultText(result: ClassicGame['result'], text: LibraryText): string {
  return result === '1-0' ? text.resultWhite : result === '0-1' ? text.resultBlack : text.resultDraw
}

export function classicRecord(game: ClassicGame, locale: Locale): QipuRecord {
  const text = libraryMessages[locale]
  const notes = new Map(game.notes.map((note) => [anchorPly(note.at).ply, localize(note, locale)]))
  const uci = sanLineToUci(classicMoves(game))
  const comma = locale === 'zh-CN' ? '，' : ', '
  const event = `${localize(game.event, locale)}${comma}${game.year}`
  const rootNote = [
    localize(game.summary, locale),
    `${event} · ${game.result} (${resultText(game.result, text)})`,
    game.scoreNote ? `${text.scoreNoteLabel}: ${localize(game.scoreNote, locale)}` : '',
    `${text.sourcesLabel}: ${game.sources.join('; ')}`,
  ].filter(Boolean).join('\n\n')
  return {
    format: 'chess-study-v1',
    id: `${CLASSIC_PREFIX}${game.id}`,
    title: `${classicTitle(game, locale)}${comma}${event}`,
    summary: localize(game.summary, locale),
    tags: [game.eco, String(game.year)],
    note: rootNote,
    line: uci.map((move, index) => ({ move, note: notes.get(index + 1) })),
  }
}

function studyLine(moves: readonly StudyMove[], fen: string, locale: Locale): QipuMove[] {
  let pos = fromFEN(fen)
  return moves.map((entry) => {
    const move = moveFromSAN(pos, entry.san)
    pos = applyMove(pos, move)
    const after = pos
    return {
      move: moveToICCS(move),
      note: localize(entry, locale),
      variations: entry.variations?.map((variation) => studyLine(variation, toFEN(after), locale)),
    }
  })
}

export function studyRecord(study: LibraryStudy, locale: Locale): QipuRecord {
  return {
    format: 'chess-study-v1',
    id: `${STUDY_PREFIX}${study.id}`,
    title: localize(study.title, locale),
    summary: localize(study.summary, locale),
    tags: [study.eco],
    note: localize(study.summary, locale),
    line: studyLine(study.line, START_FEN, locale),
  }
}

export const libraryRecordIds: string[] = [
  ...classicGames.map((game) => `${CLASSIC_PREFIX}${game.id}`),
  ...libraryStudies.map((study) => `${STUDY_PREFIX}${study.id}`),
]

export function getPublicQipu(id: string, locale: Locale = 'en'): QipuRecord | undefined {
  if (id.startsWith(CLASSIC_PREFIX)) {
    const game = classicGames.find((g) => `${CLASSIC_PREFIX}${g.id}` === id)
    return game && classicRecord(game, locale)
  }
  if (id.startsWith(STUDY_PREFIX)) {
    const study = libraryStudies.find((s) => `${STUDY_PREFIX}${s.id}` === id)
    return study && studyRecord(study, locale)
  }
  return courseExampleQipuRecords.find((record) => record.id === id)
}
