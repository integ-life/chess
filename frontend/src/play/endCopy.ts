// Text of the result card (design.md §3.1, §8.2). Pure, so every view (winner / loser / neutral) and
// every end kind is unit-tested. The score is always the real result (1–0 / 0–1), never flipped for the
// viewer, and it comes from GameEnd.winner, never from a server result string (a stalemate is ½–½ even
// while an old backend still sends 1-0).
import type { GameEnd } from '../chess/gameEnd'
import type { MatePatternInfo } from '../chess/matePatterns'
import type { Color, Move, Position } from '../chess/types'
import { moveToSAN } from '../chess/notation'
import type { Locale } from '../i18n'
import { fillMessage, type PlayText } from '../playI18n'

export type ScoreTone = 'win' | 'loss' | 'draw'

export interface EndCopy {
  headline: string
  sub: string
  /** '1–0' | '0–1' | '½–½', or '' for an unknown end */
  score: string
  /** colour of the hand-drawn circle: red for the winner and neutral views, slate for the loser and draws */
  tone: ScoreTone
  quip: string
}

export interface PatternText { name: string; blurb: string; quip: string; loserQuip: string }

/** Chess pattern names: zh for zh-CN, English everywhere else (proper nouns, design §5.3). */
export function patternText(info: MatePatternInfo, locale: Locale): PatternText {
  const zh = locale === 'zh-CN'
  return {
    name: zh ? info.nameZh : info.nameEn,
    blurb: zh ? info.blurbZh : info.blurbEn,
    quip: (zh ? info.quipZh : info.quipEn) ?? '',
    loserQuip: (zh ? info.loserQuipZh : info.loserQuipEn) ?? '',
  }
}

/** "4. Qxf7#" / "2… Qh4#": scoresheet notation for the move played from `before`. */
export function scoresheetMove(before: Position, move: Move, ply: number): string {
  let san: string
  try { san = moveToSAN(before, move) } catch { return '' }
  const n = before.fullmove ?? Math.ceil(ply / 2)
  return before.turn === 'r' ? `${n}. ${san}` : `${n}… ${san}`
}

export function scoreFor(end: GameEnd): string {
  if (end.kind === 'unknown' || end.kind === 'aborted') return ''
  if (end.winner === 'r') return '1–0'
  if (end.winner === 'b') return '0–1'
  return '½–½'
}

export function endCopy(
  end: GameEnd,
  text: PlayText,
  opts: { finalTurn: Color; moveLine?: string; pattern?: PatternText | null },
): EndCopy {
  const side = (c: Color | null) => (c === 'r' ? text.white : c === 'b' ? text.black : '')
  const winner = side(end.winner)
  const loser = side(end.winner === 'r' ? 'b' : end.winner === 'b' ? 'r' : null)
  const after = opts.moveLine ? fillMessage(text.afterMove, { move: opts.moveLine }) : ''
  const score = scoreFor(end)
  const tone: ScoreTone = end.winner === null ? 'draw' : end.viewer === 'loser' ? 'loss' : 'win'
  const pick = (win: string, loss: string, neutral: string) => (end.viewer === 'winner' ? win : end.viewer === 'loser' ? loss : neutral)
  switch (end.kind) {
    case 'checkmate': {
      const quip = opts.pattern ? (end.viewer === 'winner' ? opts.pattern.quip : end.viewer === 'loser' ? opts.pattern.loserQuip : '') : ''
      return { headline: pick(text.checkmateWin, text.checkmateLoss, fillMessage(text.checkmateNeutral, { winner })), sub: opts.moveLine ?? '', score, tone, quip }
    }
    case 'stalemate':
      return { headline: text.stalemateDraw, sub: fillMessage(text.stalemateWhy, { side: side(opts.finalTurn) }), score, tone, quip: '' }
    case 'resign':
      if (!end.winner) break
      return { headline: pick(text.resignWin, text.resignLoss, fillMessage(text.resignNeutral, { loser })), sub: end.viewer === 'neutral' ? joinSub(fillMessage(text.sideWins, { side: winner }), after) : after, score, tone, quip: '' }
    case 'timeout':
      if (!end.winner) break
      return { headline: pick(text.timeoutWin, text.timeoutLoss, fillMessage(text.timeoutNeutral, { loser })), sub: end.viewer === 'neutral' ? joinSub(fillMessage(text.sideWins, { side: winner }), after) : after, score, tone, quip: '' }
    case 'abandoned':
      if (!end.winner) break
      return { headline: pick(text.abandonedWin, text.abandonedLoss, fillMessage(text.abandonedNeutral, { loser })), sub: end.viewer === 'neutral' ? joinSub(fillMessage(text.sideWins, { side: winner }), after) : after, score, tone, quip: '' }
    case 'draw-agreement':
      return { headline: text.drawAgreed, sub: after, score, tone, quip: '' }
    case 'threefold':
      return { headline: text.drawThreefold, sub: text.drawThreefoldWhy, score, tone, quip: '' }
    case 'fifty-move':
      return { headline: text.drawFiftyMove, sub: text.drawFiftyMoveWhy, score, tone, quip: '' }
    case 'insufficient-material':
      return { headline: text.drawInsufficient, sub: text.drawInsufficientWhy, score, tone, quip: '' }
    case 'aborted':
      return { headline: text.gameAborted, sub: text.gameAbortedWhy, score: '', tone: 'draw', quip: '' }
  }
  return { headline: text.gameOver, sub: after, score: '', tone: 'draw', quip: '' }
}

function joinSub(a: string, b: string): string {
  return [a, b].filter(Boolean).join(' · ')
}

/** The short status line (game panel), one sentence. */
export function endStatusLine(end: GameEnd | null, text: PlayText): string {
  if (!end) return text.gameOver
  const c = endCopy(end, text, { finalTurn: end.winner === 'r' ? 'b' : 'r' })
  if (end.kind === 'resign' || end.kind === 'timeout' || end.kind === 'abandoned') return end.viewer === 'neutral' ? joinSub(c.headline, fillMessage(text.sideWins, { side: end.winner === 'r' ? text.white : text.black })) : c.headline
  return c.headline
}
