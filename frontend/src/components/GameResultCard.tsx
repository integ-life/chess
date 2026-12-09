// The scoresheet result card, in the page flow directly under the board (design.md §3.1).
// Never covers the position. The result (1–0 / 0–1 / ½–½) is circled by hand: red for the winner and
// neutral views, slate for the loser and for draws.
import type { CSSProperties } from 'react'
import type { EndCopy } from '../play/endCopy'
import type { MomentPhase, MomentVariant } from '../play/useMateMoment'

export interface CardAction { label: string; onClick: () => void }

interface Props {
  copy: EndCopy
  view: 'winner' | 'loser' | 'neutral'
  phase: MomentPhase
  variant: MomentVariant
  baseDelay: number
  /** named mate: "<name> see the pattern ›" */
  pattern?: { name: string; see: string; onClick: () => void } | null
  primary?: CardAction | null
  secondary?: CardAction | null
  className?: string
}

export default function GameResultCard({ copy, view, phase, variant, baseDelay, pattern, primary, secondary, className }: Props) {
  if (phase === 'idle') return null
  const cls = [
    'result-card',
    `result-card--${view}`,
    `result-card--${copy.tone}`,
    variant === 'quiet' ? 'result-card--quiet' : '',
    phase === 'playing' ? 'is-playing' : 'is-settled',
    className ?? '',
  ].filter(Boolean).join(' ')
  return (
    <section className={cls} style={{ '--mate-at': `${baseDelay}ms` } as CSSProperties} aria-live="polite">
      <div className={`result-card__score${copy.score ? '' : ' is-empty'}`}>
        {copy.score}
        {copy.score && (
          <svg viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d="M18 12 C40 0 82 4 92 26 C100 48 70 62 42 60 C14 58 0 42 8 24 C14 12 34 6 58 8" />
          </svg>
        )}
      </div>
      <h2 className="result-card__headline" role="status">{copy.headline}</h2>
      {copy.sub ? <p className="result-card__sub">{copy.sub}</p> : <p className="result-card__sub" aria-hidden="true" />}
      {copy.quip && <p className="result-card__quip">{copy.quip}</p>}
      {pattern && (
        <div className="result-card__row">
          <button type="button" className="result-card__chip" onClick={pattern.onClick}>
            {pattern.name} <small>{pattern.see}</small>
          </button>
        </div>
      )}
      {(primary || secondary) && (
        <div className="result-card__row">
          {primary && <button type="button" className="result-card__btn result-card__btn--primary" onClick={primary.onClick}>{primary.label}</button>}
          {secondary && <button type="button" className="result-card__btn" onClick={secondary.onClick}>{secondary.label}</button>}
        </div>
      )}
    </section>
  )
}
