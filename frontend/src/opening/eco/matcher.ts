// Opening recognition by normalized position (see chess/epd.ts), so transpositions hit.
// Data: lichess-org/chess-openings (CC0-1.0), shipped as eco-book.json and loaded lazily with
// loadOpeningBook() so it stays out of the main bundle. Source, commit and license: NOTICE.md.
import { START_FEN, fromFEN } from '../../chess/fen'
import { positionKey } from '../../chess/epd'
import { applyMove } from '../../chess/movegen'
import { moveFromICCS } from '../../chess/notation'
import { isLegal } from '../../chess/position'
import type { Move, Position } from '../../chess/types'
// type-only: the family notes are loaded lazily together with the book (see loadOpeningBook)
import type { OpeningFamilyInfo } from './families'

/** Family string as used for lookups: the name before ':' and before ','. */
export function familyOf(name: string): string {
  return name.split(':')[0].split(',')[0].trim()
}

export interface EcoBookData {
  source: string
  commit: string
  license: string
  /** [eco, English name, UCI moves separated by spaces] */
  lines: [string, string, string][]
}

export interface OpeningInfo {
  eco: string
  /** Full English name from the dataset, e.g. "Sicilian Defense: Najdorf Variation". */
  name: string
  /** Family part, e.g. "Sicilian Defense". */
  family: string
  /** Part after ':' if any, e.g. "Najdorf Variation" (English only). */
  variation: string | null
  /** Chinese family name and notes, only for the common families in families.ts. */
  familyZh: string | null
  descZh: string | null
  descEn: string | null
  planZh: string | null
  planEn: string | null
  /** Book line (UCI) that defines this opening's position. */
  uci: string[]
}

export interface OpeningHit extends OpeningInfo {
  /** Number of half-moves played when this named position was on the board. */
  ply: number
}

export interface OpeningMatch {
  /** Named opening of the deepest named position reached, or null. */
  current: OpeningHit | null
  /** Ply of `current` (0 if none). */
  deepestPly: number
  /** First ply whose position is in no book line at all (not even as an intermediate step); null if never left. */
  leftBookAtPly: number | null
  /** Every named position reached, in ply order. */
  history: OpeningHit[]
}

export interface OpeningBook {
  data: EcoBookData
  /** final-position key -> line index */
  named: Map<string, number>
  /** keys of every position on any book line (including intermediates and the start) */
  inBook: Set<string>
  /** position key -> book continuations from that position (UCI), in book order */
  next: Map<string, string[]>
  /** zh names and notes per family (families.ts); empty when built without them */
  families: Readonly<Record<string, OpeningFamilyInfo>>
}

export function buildOpeningBook(data: EcoBookData, families: Readonly<Record<string, OpeningFamilyInfo>> = {}): OpeningBook {
  const named = new Map<string, number>()
  const inBook = new Set<string>()
  const next = new Map<string, string[]>()
  const addNext = (key: string, uci: string) => {
    const list = next.get(key)
    if (!list) next.set(key, [uci])
    else if (!list.includes(uci)) list.push(uci)
  }
  // book lines share long prefixes; cache position + key per UCI prefix
  const cache = new Map<string, { pos: Position; key: string }>()
  const start = fromFEN(START_FEN)
  const startEntry = { pos: start, key: positionKey(start) }
  inBook.add(startEntry.key)
  data.lines.forEach(([, , moves], index) => {
    let prefix = ''
    let entry = startEntry
    for (const uci of moves.split(' ')) {
      prefix = prefix ? `${prefix} ${uci}` : uci
      addNext(entry.key, uci)
      let child = cache.get(prefix)
      if (!child) {
        const pos = applyMove(entry.pos, moveFromICCS(uci))
        child = { pos, key: positionKey(pos) }
        cache.set(prefix, child)
        inBook.add(child.key)
      }
      entry = child
    }
    // first line wins on a duplicate final position (the shipped book has none; build script checks)
    if (!named.has(entry.key)) named.set(entry.key, index)
  })
  return { data, named, inBook, next, families }
}

export function openingInfo(book: OpeningBook, index: number): OpeningInfo {
  const [eco, name, moves] = book.data.lines[index]
  const family = familyOf(name)
  const colon = name.indexOf(':')
  const zh = book.families[family]
  return {
    eco, name, family,
    variation: colon >= 0 ? name.slice(colon + 1).trim() : null,
    familyZh: zh?.nameZh ?? null,
    descZh: zh?.descZh ?? null,
    descEn: zh?.descEn ?? null,
    planZh: zh?.planZh ?? null,
    planEn: zh?.planEn ?? null,
    uci: moves.split(' '),
  }
}

/** Look up a single position (any move order that reaches it). */
export function openingAt(book: OpeningBook, pos: Position): OpeningInfo | null {
  const index = book.named.get(positionKey(pos))
  return index === undefined ? null : openingInfo(book, index)
}

/**
 * Match a game. `moves` are UCI strings or Move objects from `startFen` (default: the standard start).
 * Stops at the first illegal/unparseable move and matches what came before it.
 */
export function matchOpening(book: OpeningBook, moves: readonly (string | Move)[], startFen: string = START_FEN): OpeningMatch {
  let pos = fromFEN(startFen)
  const history: OpeningHit[] = []
  let leftBookAtPly: number | null = book.inBook.has(positionKey(pos)) ? null : 0
  for (let i = 0; i < moves.length; i++) {
    const raw = moves[i]
    try {
      const move = typeof raw === 'string' ? moveFromICCS(raw) : raw
      if (!isLegal(pos, move)) break
      pos = applyMove(pos, move)
    } catch {
      break
    }
    const ply = i + 1
    const key = positionKey(pos)
    if (leftBookAtPly === null && !book.inBook.has(key)) leftBookAtPly = ply
    const index = book.named.get(key)
    if (index !== undefined) history.push({ ...openingInfo(book, index), ply })
  }
  const current = history.length ? history[history.length - 1] : null
  return { current, deepestPly: current?.ply ?? 0, leftBookAtPly, history }
}

let loading: Promise<OpeningBook> | null = null
let loaded: OpeningBook | null = null

/** The book if loadOpeningBook() has finished, else null (lets synchronous callers degrade to "no label"). */
export function loadedOpeningBook(): OpeningBook | null {
  return loaded
}

/** Lazily load and index the book (separate chunk). The promise is cached. */
export function loadOpeningBook(): Promise<OpeningBook> {
  loading ??= Promise.all([import('./eco-book.json'), import('./families')]).then(([m, f]) => (loaded = buildOpeningBook(m.default as EcoBookData, f.OPENING_FAMILIES))).catch((err) => {
    loading = null
    throw err
  })
  return loading
}
