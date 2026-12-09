// Promotion picker logic, kept pure so it is unit-tested without a DOM (Board.tsx draws it).
import type { Move, Square } from '../../chess/types'
import { fileOf, rankOf } from '../../chess/types'
import type { Locale } from '../../i18n'

export type PromotionPiece = NonNullable<Move['promotion']>

/** Picker order, top to bottom from the promotion square (as on Lichess): queen, knight, rook, bishop. */
export const PROMOTION_ORDER: readonly PromotionPiece[] = ['a', 'h', 'r', 'e']

/**
 * What a tap on `to` means, given the selected piece's legal moves: null = not a target, a single move
 * = play it, several moves (a promotion) = open the picker with these choices, in PROMOTION_ORDER.
 */
export function movesTo(options: readonly Move[], to: Square): { play: Move } | { choose: Move[] } | null {
  const hits = options.filter((m) => m.to === to)
  if (hits.length === 0) return null
  if (hits.length === 1 || hits.every((m) => !m.promotion)) return { play: hits[0] }
  const rank = (m: Move) => PROMOTION_ORDER.indexOf(m.promotion ?? 'a')
  return { choose: [...hits].sort((a, b) => rank(a) - rank(b)) }
}

/**
 * Where the picker's cells go: the display column of the promotion square, starting on that square
 * (so a second tap there takes the queen) and growing toward the middle of the board. On a flipped
 * board, or for Black on an unflipped one, the promotion square is on the bottom row and the column
 * grows upward.
 */
export function promotionCells(to: Square, flipped: boolean | undefined, count = PROMOTION_ORDER.length): { col: number; row: number }[] {
  const col = flipped ? 7 - fileOf(to) : fileOf(to)
  const row = flipped ? rankOf(to) : 7 - rankOf(to)
  const step = row <= 3 ? 1 : -1
  return Array.from({ length: count }, (_, i) => ({ col, row: row + i * step }))
}

const PIECE_NAMES: Record<Locale, Record<PromotionPiece, string> & { promote: string }> = {
  'zh-CN': { a: '后', r: '车', e: '象', h: '马', promote: '升变为{piece}' },
  en: { a: 'Queen', r: 'Rook', e: 'Bishop', h: 'Knight', promote: 'Promote to {piece}' },
  es: { a: 'Dama', r: 'Torre', e: 'Alfil', h: 'Caballo', promote: 'Coronar: {piece}' },
  fr: { a: 'Dame', r: 'Tour', e: 'Fou', h: 'Cavalier', promote: 'Promouvoir en {piece}' },
  de: { a: 'Dame', r: 'Turm', e: 'Läufer', h: 'Springer', promote: 'Umwandeln in: {piece}' },
  id: { a: 'Ratu', r: 'Benteng', e: 'Gajah', h: 'Kuda', promote: 'Promosi menjadi {piece}' },
  ja: { a: 'クイーン', r: 'ルーク', e: 'ビショップ', h: 'ナイト', promote: '{piece}に昇格' },
  ko: { a: '퀸', r: '룩', e: '비숍', h: '나이트', promote: '{piece}(으)로 승급' },
}

/** Accessible name of one picker cell, e.g. "Promote to Knight". */
export function promotionLabel(locale: Locale, piece: PromotionPiece): string {
  const t = PIECE_NAMES[locale] ?? PIECE_NAMES.en
  return t.promote.replace('{piece}', t[piece])
}
