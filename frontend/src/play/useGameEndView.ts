// End-of-game view model shared by PlayPage, ViewerPage and the guest board: the moment sequencer,
// the named-mate match, the result-card text and the board decorations.
import { useEffect, useMemo, useState } from 'react'
import type { GameEnd } from '../chess/gameEnd'
import { MATE_PATTERNS, attackersOf, classifyGameMate, type MatePatternMatch } from '../chess/matePatterns'
import { findKing, inCheck } from '../chess/movegen'
import type { Color, Move, Position, Square } from '../chess/types'
import { opposite } from '../chess/types'
import type { Locale } from '../i18n'
import { patternFocus } from '../components/board/annotations'
import type { PlayText } from '../playI18n'
import { endCopy, patternText, scoresheetMove, type EndCopy, type PatternText } from './endCopy'
import { useMateMoment, type MateMoment } from './useMateMoment'
import { kingFalls, chessMomentKind } from '../moment/chessTiming'
import { momentModule, prefetchMoment } from '../moment/loader'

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
  /** the king the moment is about: mated / stalemated king, the loser's king, or the side to move on a draw */
  subject: Square | null
  /** the canvas draws this king falling: the Board hides its own while the moment plays */
  hidden: Square | null
  /** the moment chunk (scene + synth recipes) has arrived */
  ready: boolean
  locale: Locale
  /** the final position on the board */
  final: Position | null
}

/** Load the moment chunk ahead of the end: from move 10, on any check, and at the end. */
function useMomentChunk(want: boolean, zh: boolean): boolean {
  const [ready, setReady] = useState(() => momentModule() !== null)
  useEffect(() => {
    if (!want || ready) return
    let live = true
    prefetchMoment(zh).then(() => { if (live) setReady(true) }, () => {})
    return () => { live = false }
  }, [want, ready, zh])
  return ready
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
  let check = false
  try { check = !!final && inCheck(final, final.turn) } catch { /* no king */ }
  const ready = useMomentChunk(end !== null || ply >= 10 || check, locale === 'zh-CN')
  let king: Square | null = null
  let net: Square[] = []
  let tipped: GameEndView['tipped'] = null
  let subject: Square | null = null
  let hidden: Square | null = null
  if (end && final) {
    try {
      if (end.kind === 'checkmate' || end.kind === 'stalemate') king = findKing(final.board, final.turn)
      if (end.kind === 'checkmate' && king !== null) net = match ? match.pieces.map((p) => p.square) : attackersOf(final.board, king, opposite(final.turn))
      subject = king ?? findKing(final.board, end.winner ? (opposite(end.winner) as Color) : final.turn)
      // the mated or resigning king goes over: the canvas draws the fall, the Board shows him lying down afterwards
      if (kingFalls(chessMomentKind(end)) && moment.phase !== 'idle') {
        if (moment.phase === 'playing' && ready) hidden = subject
        else tipped = { square: subject, animate: moment.phase === 'playing' } // no chunk (offline, failed): the CSS tip
      }
    } catch { /* a malformed position without a king: no decoration */ }
  }
  const focus = match && moment.patternRun > 0 ? patternFocus(match) : null
  return { end, moment, match, pattern, copy, king, net, tipped, focus, subject, hidden, ready, locale, final: final ?? null }
}

