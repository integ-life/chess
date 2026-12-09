// Name, one-line explanation, legend and Replay for a named mate (design.md §4.2, prototype pattern-lines.html).
// Chess has no mate lessons, so there is no "learn this" link.
import type { MatePatternMatch } from '../chess/matePatterns'
import type { PatternText } from '../play/endCopy'
import type { PlayText } from '../playI18n'

interface Props {
  match: MatePatternMatch
  pattern: PatternText
  text: PlayText
  animate: boolean
  onReplay: () => void
}

export default function MatePatternCard({ match, pattern, text, animate, onReplay }: Props) {
  const guarded = match.escapes.some((e) => e.reason === 'guarded') || match.lines.some((l) => l.kind === 'control')
  const own = match.escapes.some((e) => e.reason === 'own')
  return (
    <section className={`pattern-card${animate ? ' is-animated' : ''}`}>
      <h3>{pattern.name}</h3>
      <p>{pattern.blurb}</p>
      <ul className="pattern-card__legend">
        <li><i className="pattern-card__key pattern-card__key--check" />{text.legendCheck}</li>
        {guarded && <li><i className="pattern-card__key pattern-card__key--guard" />{text.legendGuard}</li>}
        {own && <li><i className="pattern-card__key pattern-card__key--own" />{text.legendOwn}</li>}
      </ul>
      <div className="pattern-card__row">
        <button type="button" className="result-card__btn" onClick={onReplay}>↻ {text.patternReplay}</button>
      </div>
    </section>
  )
}
