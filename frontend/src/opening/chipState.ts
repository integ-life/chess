// What the opening chip in the move-list header shows at a given ply (design.md §5).
import type { Color, Position } from '../chess/types'
import { moveFromICCS, moveToSAN } from '../chess/notation'
import type { Locale } from '../i18n'
import type { OpeningInfo, OpeningTrace } from './book'

export interface ChipState {
  info: OpeningInfo
  name: string
  code?: string
  inBook: boolean
  /** the ply that left book (start of the current out-of-book run), when out of book */
  exitPly: number | null
  /** scoresheet move number of exitPly: Math.ceil(exitPly / 2) for a game from the start position */
  exitMove: number | null
  exitSide: Color | null
  /** live game against a human: name only, no expansion, no book moves */
  nameOnly: boolean
}

export function openingName(info: OpeningInfo, locale: Locale): string {
  return locale === 'zh-CN' && info.nameZh ? info.nameZh : info.nameEn
}

export function openingChipState(trace: OpeningTrace | null, ply: number, locale: Locale, opts: { nameOnly?: boolean } = {}): ChipState | null {
  if (!trace || ply < 0 || ply >= trace.plies.length) return null
  const here = trace.plies[ply]
  if (!here.opening) return null
  let exitPly: number | null = null
  if (!here.inBook) {
    let p = ply
    while (p > 1 && !trace.plies[p - 1].inBook) p--
    exitPly = p
  }
  return {
    info: here.opening,
    name: openingName(here.opening, locale),
    code: here.opening.code,
    inBook: here.inBook,
    exitPly,
    exitMove: exitPly === null ? null : Math.ceil(exitPly / 2),
    exitSide: exitPly === null ? null : exitPly % 2 === 1 ? 'r' : 'b',
    nameOnly: !!opts.nameOnly,
  }
}

/** Book continuations from the position before `exitPly`, in SAN, at most three (review only). */
export function bookAlternatives(trace: OpeningTrace | null, positions: readonly Position[], exitPly: number | null): string[] {
  if (!trace || exitPly === null || exitPly < 1) return []
  const before = positions[exitPly - 1]
  const moves = trace.plies[exitPly - 1]?.bookMoves ?? []
  if (!before) return []
  const out: string[] = []
  for (const uci of moves) {
    if (out.length >= 3) break
    try { out.push(moveToSAN(before, moveFromICCS(uci))) } catch { /* a book move that does not parse is skipped */ }
  }
  return out
}
