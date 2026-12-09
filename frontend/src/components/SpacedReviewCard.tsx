import { useEffect, useId, useState } from 'react'
import { getCourseProgress, saveCourseProgress } from '../offline/courseProgress'
import { useSyncStore } from '../offline/syncQueue'
import { useI18n } from '../i18n'
import { reviewMessages } from '../reviewI18n'

interface ReviewProgress {
  plannedAt: number
  done: boolean[]
}

// oxlint-disable-next-line react/only-export-components -- exported for the schedule regression check
export function reviewDates(plannedAt: number) {
  return [0, 1, 7].map((days) => {
    const date = new Date(plannedAt)
    date.setDate(date.getDate() + days)
    return date.getTime()
  })
}

/** Optional labels from the caller (courseI18n.ts CourseMessages has these keys); default: reviewI18n.ts in the UI language. */
export interface SpacedReviewLabels {
  reviewEyebrow: string; reviewTitle: string; reviewIntro: string; reviewLoading: string
  reviewToday: string; reviewNextDay: string; reviewWeek: string
  reviewAllDone: string; reviewSynced: string; reviewSchedule: string
}

export default function SpacedReviewCard({ lessonKey, prompts, ready, readyHint, labels: given, locale: givenLocale }: { lessonKey: string; prompts: readonly string[]; ready: boolean; readyHint: string; labels?: SpacedReviewLabels; locale?: string }) {
  const headingId = useId()
  const ui = useI18n()
  const locale = givenLocale ?? ui.locale
  const r = reviewMessages[ui.locale]
  const labels: SpacedReviewLabels = given ?? {
    reviewEyebrow: r.reviewEyebrow, reviewTitle: r.reviewTitle, reviewIntro: r.reviewIntro, reviewLoading: r.reviewLoading,
    reviewToday: r.reviewDone, reviewNextDay: r.reviewNextDay, reviewWeek: r.reviewSevenDay,
    reviewAllDone: r.reviewAllDone, reviewSynced: r.reviewSyncNote, reviewSchedule: r.reviewSchedule,
  }
  const syncVersion = useSyncStore((state) => state.syncVersion)
  const [progress, setProgress] = useState<ReviewProgress | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    setLoaded(false)
    void getCourseProgress(lessonKey).then((value) => {
      if (active) {
        setProgress(value ? { plannedAt: value.plannedAt, done: value.done } : null)
        setLoaded(true)
      }
    })
    return () => { active = false }
  }, [lessonKey, syncVersion])

  function save(next: ReviewProgress) {
    setProgress(next)
    void saveCourseProgress({ lessonKey, ...next })
  }

  function schedule() {
    save({ plannedAt: Date.now(), done: [true, false, false] })
  }

  function toggle(index: number) {
    if (!progress) return
    save({ ...progress, done: progress.done.map((value, item) => item === index ? !value : value) })
  }

  const dates = progress ? reviewDates(progress.plannedAt) : []
  const steps = [labels.reviewToday, labels.reviewNextDay, labels.reviewWeek]

  return <section className="course-review" aria-labelledby={headingId}>
    <div><p className="opening-course__eyebrow">{labels.reviewEyebrow}</p><h3 id={headingId}>{labels.reviewTitle}</h3><p>{labels.reviewIntro}</p></div>
    <ul>{prompts.map((prompt) => <li key={prompt}>{prompt}</li>)}</ul>
    {!loaded ? <button className="course-review__schedule" disabled type="button">{labels.reviewLoading}</button> : progress ? <>
      <div className="course-review__checks">{steps.map((label, index) => <label key={label}><input checked={progress.done[index]} onChange={() => toggle(index)} type="checkbox" /><span><strong>{label}</strong><small>{new Date(dates[index]).toLocaleDateString(locale, { month: 'numeric', day: 'numeric' })}</small></span></label>)}</div>
      <p className="course-review__status">{progress.done.every(Boolean) ? labels.reviewAllDone : labels.reviewSynced}</p>
    </> : <button className="course-review__schedule" disabled={!ready} onClick={schedule} type="button">{ready ? labels.reviewSchedule : readyHint}</button>}
  </section>
}
