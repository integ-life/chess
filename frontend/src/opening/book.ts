// Opening trace for play and review (contract: /tmp/agent-tasks/xq-mate-openings/design.md §0.2 C).
// Data: lichess-org/chess-openings, CC0-1.0 (public domain dedication), commit 48a8c0e; see
// opening/eco/NOTICE.md and docs/opening-book.md. Matching is by normalized position (chess/epd.ts),
// so transpositions hit. The book loads lazily: call `await loadOpeningBook()` once, then
// traceOpening() is synchronous. Not related to the xiangqi residue in opening/course.ts.
import { START_FEN, fromFEN } from '../chess/fen'
import { positionKey } from '../chess/epd'
import { applyMove } from '../chess/movegen'
import { isLegal } from '../chess/position'
import type { Move } from '../chess/types'
import { loadOpeningBook, loadedOpeningBook, openingInfo, type OpeningBook } from './eco/matcher'

export { loadOpeningBook, loadedOpeningBook }

export interface OpeningInfo {
  /** stable: "<ECO> <English name>", e.g. "B90 Sicilian Defense: Najdorf Variation" */
  id: string
  /** ECO code, e.g. 'B90' */
  code?: string
  /** "西西里防御 · Najdorf Variation" for the ~70 families with zh notes; absent otherwise (show nameEn) */
  nameZh?: string
  nameEn: string
  /** id of the family's own book entry, when the dataset has one (e.g. "B20 Sicilian Defense") */
  family?: string
  blurbZh?: string; blurbEn?: string
  planZh?: string[]; planEn?: string[]
  /** absent for chess (no chess opening lessons) */
  lessonId?: string
}

export interface OpeningPly {
  /** the position after this ply is on some book line (by normalized position) */
  inBook: boolean
  /** deepest named book position at or before this ply ("sticky"; never goes back to a shallower name) */
  opening: OpeningInfo | null
  /** book continuations from the position after this ply, as UCI */
  bookMoves?: string[]
}

export interface OpeningTrace {
  /** index = ply; plies[0] is the start position; length = moves.length + 1 */
  plies: OpeningPly[]
  /** last ply with inBook === true, counting re-entries; 0 if the first move is already out */
  lastBookPly: number
  /** first ply with inBook === false, or null if the game never left book */
  firstExitPly: number | null
}

interface BookIds { ids: string[]; families: Map<string, string> }
const bookIds = new WeakMap<OpeningBook, BookIds>()
// Some ECO + name pairs repeat in the dataset (different move orders of one named line): the 2nd, 3rd …
// occurrence in file order gets " #2", " #3" so ids stay unique and stable for a given dataset commit.
function idsFor(book: OpeningBook): BookIds {
  let v = bookIds.get(book)
  if (!v) {
    const seen = new Map<string, number>()
    const families = new Map<string, string>()
    const ids = book.data.lines.map(([eco, name]) => {
      const base = `${eco} ${name}`
      const n = (seen.get(base) ?? 0) + 1
      seen.set(base, n)
      const id = n === 1 ? base : `${base} #${n}`
      if (!name.includes(':') && !families.has(name)) families.set(name, id)
      return id
    })
    v = { ids, families }
    bookIds.set(book, v)
  }
  return v
}

export function toOpeningInfo(book: OpeningBook, index: number): OpeningInfo {
  const o = openingInfo(book, index)
  const ids = idsFor(book)
  const info: OpeningInfo = { id: ids.ids[index], code: o.eco, nameEn: o.name }
  if (o.familyZh) info.nameZh = o.variation ? `${o.familyZh} · ${o.variation}` : o.familyZh
  const family = ids.families.get(o.family)
  if (family && family !== info.id) info.family = family
  if (o.descZh) info.blurbZh = o.descZh
  if (o.descEn) info.blurbEn = o.descEn
  if (o.planZh) info.planZh = [o.planZh]
  if (o.planEn) info.planEn = [o.planEn]
  return info
}

/**
 * Trace a game through the book. Returns null if initialFen is not the standard start position, or if
 * the book has not been loaded yet (pass `book` explicitly, or await loadOpeningBook() first).
 * An illegal move ends the trace: it and every later ply are out of book.
 */
export function traceOpening(initialFen: string, moves: readonly Move[], book: OpeningBook | null = loadedOpeningBook()): OpeningTrace | null {
  if (!book) return null
  let pos = fromFEN(initialFen)
  const startKey = positionKey(pos)
  if (startKey !== positionKey(fromFEN(START_FEN))) return null
  const plies: OpeningPly[] = [{ inBook: true, opening: null, bookMoves: book.next.get(startKey) ?? [] }]
  let sticky: OpeningInfo | null = null
  let stickyDepth = -1
  let broken = false
  for (const move of moves) {
    if (broken || !isLegal(pos, move)) {
      broken = true
      plies.push({ inBook: false, opening: sticky, bookMoves: [] })
      continue
    }
    pos = applyMove(pos, move)
    const key = positionKey(pos)
    const index = book.named.get(key)
    if (index !== undefined) {
      const depth = book.data.lines[index][2].split(' ').length
      if (depth >= stickyDepth) { sticky = toOpeningInfo(book, index); stickyDepth = depth }
    }
    plies.push({ inBook: book.inBook.has(key), opening: sticky, bookMoves: book.next.get(key) ?? [] })
  }
  let lastBookPly = 0
  let firstExitPly: number | null = null
  plies.forEach((p, i) => {
    if (i === 0) return
    if (p.inBook) lastBookPly = i
    else if (firstExitPly === null) firstExitPly = i
  })
  return { plies, lastBookPly, firstExitPly }
}
