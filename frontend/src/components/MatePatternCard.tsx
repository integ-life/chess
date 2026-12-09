// Name, one-line explanation, legend, Replay and a "learn this mate" link into the Mates lesson named by
// MATE_PATTERNS[id].lessonId (design.md §4.2). Every named pattern has a lesson. Courses need an account,
// so guests get the same link through sign-in, which comes back to the lesson (auth.ts safeLoginReturn).
import { MATE_PATTERNS, type MatePatternMatch } from '../chess/matePatterns'
import { trackEvent } from '../analytics'
import { mateLessonHash, startUnifiedLogin, useAuthStore } from '../auth'
import { courseMessages } from '../courseI18n'
import { useI18n } from '../i18n'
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
  const { locale } = useI18n()
  const signedIn = useAuthStore((s) => Boolean(s.user))
  const lessonId = MATE_PATTERNS[match.id]?.lessonId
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
        {lessonId && (signedIn
          ? <a className="result-card__btn" href={mateLessonHash(lessonId)}>{courseMessages(locale).learnThisMate}</a>
          : <button type="button" className="result-card__btn" onClick={() => { trackEvent('signin_click', { from: 'mate_card' }); startUnifiedLogin(locale, mateLessonHash(lessonId)) }}>{courseMessages(locale).signInToLearnMate}</button>)}
      </div>
    </section>
  )
}
