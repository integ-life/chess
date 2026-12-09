// End-of-game view model shared by PlayPage, ViewerPage and the guest board: the moment sequencer,
// the named-mate match, the result-card text and the board decorations.
import { useMemo } from 'react'
import type { GameEnd } from '../chess/gameEnd'
import { MATE_PATTERNS, attackersOf, classifyGameMate, type MatePatternMatch } from '../chess/matePatterns'
import { findKing } from '../chess/movegen'
import type { Color, Move, Position, Square } from '../chess/types'
import { opposite } from '../chess/types'
import type { Locale } from '../i18n'
import { patternFocus } from '../components/board/annotations'
import type { PlayText } from '../playI18n'
import { endCopy, patternText, scoresheetMove, type EndCopy, type PatternText } from './endCopy'
import { useMateMoment, type MateMoment } from './useMateMoment'

export interface GameEndView {
  end: GameEnd | null
  moment: MateMoment
  match: MatePatternMatch | null
  pattern: PatternText | null
  copy: EndCopy | null
  /** mated / stalemated king */
  king: Square | null
  /** squares left undimmed by the veil */
  net: Square[]
  tipped: { square: Square; animate: boolean } | null
  focus: Set<Square> | null
}

/**
 * @param positions positions[0..ply] are used (positions[i + 1] = positions[i] after moves[i])
 * @param ply       the ply on the board; `end` must belong to it (null otherwise)
 */
export function useGameEndView(opts: {
  positions: readonly Position[]; moves: readonly Move[]; ply: number; end: GameEnd | null
  mode?: 'live' | 'review'; locale: Locale; text: PlayText
}): GameEndView {
  const { positions, moves, ply, end, mode = 'live', locale, text } = opts
  const final = positions[ply]
  const match = useMemo(
    () => (end?.kind === 'checkmate' && ply > 0 ? classifyGameMate(positions.slice(0, ply + 1), moves.slice(0, ply)) : null),
    [end?.kind, ply, positions, moves],
  )
  const moment = useMateMoment(end, { ply, mode, hasPattern: !!match })
  const pattern = match ? patternText(MATE_PATTERNS[match.id], locale) : null
  const moveLine = ply > 0 && moves[ply - 1] ? scoresheetMove(positions[ply - 1], moves[ply - 1], ply) : ''
  const copy = end && final ? endCopy(end, text, { finalTurn: final.turn, moveLine, pattern }) : null
  let king: Square | null = null
  let net: Square[] = []
  let tipped: GameEndView['tipped'] = null
  if (end && final) {
    try {
      if (end.kind === 'checkmate' || end.kind === 'stalemate') king = findKing(final.board, final.turn)
      if (end.kind === 'checkmate' && king !== null) net = match ? match.pieces.map((p) => p.square) : attackersOf(final.board, king, opposite(final.turn))
      if (end.kind === 'resign' && end.winner && moment.phase !== 'idle') tipped = { square: findKing(final.board, opposite(end.winner) as Color), animate: moment.phase === 'playing' }
    } catch { /* a malformed position without a king: no decoration */ }
  }
  const focus = match && moment.patternRun > 0 ? patternFocus(match) : null
  return { end, moment, match, pattern, copy, king, net, tipped, focus }
}

