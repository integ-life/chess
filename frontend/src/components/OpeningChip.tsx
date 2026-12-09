// Opening chip in the move-list header (design.md §5). In book: solid amber with the ECO code. Out of
// book: outline grey, name kept, "out of book at move N". Live game against a human: name only, no
// expansion. Tap (elsewhere) expands the description, the plan and, at the move that left book in a
// finished game or review, the book moves.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { courseMessages } from '../courseI18n'
import { openingLessonFor, openingLessonPath } from '../opening/lessonMap'
import type { ChipState } from '../opening/chipState'
import { fillMessage, type PlayText } from '../playI18n'
import type { Locale } from '../i18n'
import { chipDisplayName } from '../review/labels'

interface Props {
  state: ChipState | null
  text: PlayText
  locale: Locale
  /** book moves (SAN) at the exit move; shown in the expanded card only when not nameOnly */
  alternatives?: string[]
  /** review: tapping the out-of-book chip also jumps to the exit move */
  onJumpToExit?: (ply: number) => void
  /** review and analysis: link the expanded card to the opening-course lesson for this opening */
  lessonLink?: boolean
}

export default function OpeningChip({ state, text, locale, alternatives = [], onJumpToExit, lessonLink = false }: Props) {
  const [open, setOpen] = useState(false)
  if (!state) return null
  const zh = locale === 'zh-CN'
  const name = chipDisplayName(state, locale)
  const label = state.inBook || state.nameOnly || state.exitMove === null
    ? name
    : fillMessage(text.openingOutOfBook, { name, n: state.exitMove })
  const blurb = zh ? state.info.blurbZh ?? state.info.blurbEn : state.info.blurbEn
  const plan = (zh ? state.info.planZh ?? state.info.planEn : state.info.planEn) ?? []
  const expandable = !state.nameOnly
  const lesson = lessonLink ? openingLessonFor(state.info.nameEn) : null
  const chip = (
    <span className="opening-chip__text" key={label}>
      {state.code && state.inBook && <b className="opening-chip__code">{state.code}</b>}
      <span className="opening-chip__name">{label}</span>
    </span>
  )
  return (
    <div className="opening-chip-wrap">
      {expandable ? (
        <button
          type="button"
          className={`opening-chip ${state.inBook ? 'is-in-book' : 'is-out'}`}
          aria-expanded={open}
          aria-label={fillMessage(text.openingChipAria, { name: label })}
          title={label}
          onClick={() => {
            setOpen((o) => !o)
            if (!state.inBook && state.exitPly !== null) onJumpToExit?.(state.exitPly)
          }}
        >
          {chip}
        </button>
      ) : (
        <span className={`opening-chip ${state.inBook ? 'is-in-book' : 'is-out'}`} aria-label={fillMessage(text.openingChipAria, { name })} title={name}>
          {chip}
        </span>
      )}
      {open && expandable && (
        <div className="opening-card">
          {(state.code || state.info.nameEn !== name) && (
            <p className="opening-card__title">{state.code && <b>{state.code}</b>} {state.info.nameEn}</p>
          )}
          {blurb && <p>{blurb}</p>}
          {plan.length > 0 && (
            <>
              <p className="opening-card__label">{text.openingPlan}</p>
              <ul>{plan.slice(0, 2).map((line) => <li key={line}>{line}</li>)}</ul>
            </>
          )}
          {state.exitMove !== null && state.exitSide && (
            <p className="opening-card__exit">
              {fillMessage(text.openingLeftBy, { side: state.exitSide === 'r' ? text.white : text.black, n: state.exitMove })}
              {alternatives.length > 0 && <span className="opening-card__alts">{fillMessage(text.openingExitHint, { moves: alternatives.join(', ') })}</span>}
            </p>
          )}
          {lesson && <p className="opening-card__lesson"><Link to={openingLessonPath(lesson)}>{courseMessages(locale).learnThisOpening}</Link></p>}
        </div>
      )}
    </div>
  )
}
