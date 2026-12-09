import { Link } from 'react-router-dom'
import { curriculumStages } from '../course/curriculum'
import { courseMessages, fill, pick } from '../courseI18n'
import { useI18n } from '../i18n'

/** Placeholder for a stage whose chess lessons are not written yet: honest, no crash, links back to the path. */
export default function CourseComingSoon({ stageId }: { stageId: string }) {
  const { locale } = useI18n()
  const m = courseMessages(locale)
  const stage = curriculumStages.find((item) => item.id === stageId)
  return (
    <div className="foundation-course opening-course">
      <div className="foundation-course__back"><Link to="/course">{m.allCourses}</Link>{stage && <span>{fill(m.stageN, { n: stage.number })} · {pick(stage.title, locale)}</span>}</div>
      <section className="opening-course__hero">
        <div className="opening-course__hero-copy">
          <p className="opening-course__eyebrow">{m.comingSoon}</p>
          <h2>{m.soonTitle}</h2>
          <p>{m.soonBody}</p>
        </div>
      </section>
      {stage && <section className="foundation-course__lecture"><div className="foundation-course__points"><h3>{m.plannedTopics}</h3><ul>{stage.lessons.map((lesson) => <li key={lesson.en}>{pick(lesson, locale)}</li>)}</ul></div></section>}
      <div className="foundation-course__back"><Link to="/course/foundation">{pick(curriculumStages[0].title, locale)} →</Link><Link to="/course/mates">{pick(curriculumStages[1].title, locale)} →</Link></div>
    </div>
  )
}
