// Chess moment: pure timing and wording helpers (static import; the scene itself is a lazy chunk).
import type { GameEnd } from '../chess/gameEnd'

export type ChessMomentKind = 'checkmate' | 'stalemate' | 'resign' | 'timeout' | 'abandoned' | 'draw'
export type MomentView = 'winner' | 'loser' | 'neutral'
export type MomentVariant = 'full' | 'short'
export interface Pt {
  x: number
  y: number
}

/** The moment starts this long after the final move lands (design §0.2 #5). */
export const MOMENT_DELAY_MS = 300
export const SHORT_MS = 1600
export const REDUCED_MS = 1900

/** Which endings have a moment; aborted and unknown endings show the result card only. */
export function chessMomentKind(end: Pick<GameEnd, 'kind'> | { kind: string } | null): ChessMomentKind | null {
  const kind = end?.kind
  switch (kind) {
    case 'checkmate':
    case 'stalemate':
    case 'resign':
    case 'timeout':
    case 'abandoned':
      return kind
    case 'draw-agreement':
    case 'threefold':
    case 'fifty-move':
    case 'insufficient-material':
      return 'draw'
    default:
      return null
  }
}

/** Length of the scene on the moment clock (design §3.5). */
export function chessSceneDuration(kind: ChessMomentKind, view: MomentView, named: boolean, variant: MomentVariant = 'full', reduced = false): number {
  if (variant === 'short') return SHORT_MS
  if (reduced) return REDUCED_MS
  const lose = view === 'loser'
  if (kind === 'checkmate') return lose ? 3000 : named ? 3450 : 3000
  return lose ? 1900 : 2200
}

/** When the result card rises, on the moment clock. */
export function chessCardAt(kind: ChessMomentKind, view: MomentView, variant: MomentVariant = 'full', reduced = false): number {
  if (reduced) return 0
  if (variant === 'short') return 700
  if (view === 'loser') return 900
  return kind === 'checkmate' ? 1500 : 700
}

/** The king goes over: checkmate (the mated king) and resignation (the resigning king). */
export function kingFalls(kind: ChessMomentKind | null): boolean {
  return kind === 'checkmate' || kind === 'resign'
}

/** Voice ids per scene (files in public/audio/moment/<id>.mp3). English in every locale, plus 将死！ for zh on the plain mate. */
export function chessVoiceIds(kind: ChessMomentKind, view: MomentView, patternId: string | null, zh: boolean): string[] {
  if (view === 'loser') return kind === 'checkmate' ? ['lose-checkmate'] : []
  // a named mate says its name instead of "Checkmate!" (every name ends in "mate")
  if (kind === 'checkmate') return patternId ? [`pat-${patternId}`] : [zh ? 'zh-win-jiangsi' : 'win-checkmate']
  if (kind === 'stalemate') return ['end-stalemate']
  if (kind === 'draw') return ['end-draw']
  return []
}

/** Display title of a pattern: the metadata name without its bracket ("Ladder Mate (Two Rooks)" → "Ladder Mate"). */
export function patternTitle(name: string): string {
  return name.replace(/\s*[（(][^)）]*[)）]\s*$/, '').trim()
}

/** Break a long title at the space nearest the middle (one line up to 13 characters). */
export function splitTitle(s: string): string[] {
  if (s.length <= 13 || !s.includes(' ')) return [s]
  const mid = s.length / 2
  let best = -1
  ;[...s].forEach((ch, i) => {
    if (ch === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  })
  return [s.slice(0, best), s.slice(best + 1)]
}
