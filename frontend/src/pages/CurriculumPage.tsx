import { Link } from 'react-router-dom'
import { curriculumStages, openStages, totalCurriculumLessons } from '../course/curriculum'
import { courseMessages, fill, pick } from '../courseI18n'
import { useI18n } from '../i18n'

export default function CurriculumPage() {
  const { locale } = useI18n()
  const m = courseMessages(locale)
  return (
    <div className="curriculum">
      <section className="curriculum__hero">
        <p className="opening-course__eyebrow">{m.hubEyebrow}</p>
        <h2>{m.hubTitle}</h2>
        <p>{m.hubIntro}</p>
        <dl>
          <div><dt>{m.stages}</dt><dd>{curriculumStages.length}</dd></div>
          <div><dt>{m.stagesOpen}</dt><dd>{openStages.length}</dd></div>
          <div><dt>{m.lessonsOpen}</dt><dd>{totalCurriculumLessons}</dd></div>
        </dl>
      </section>

      <div className="curriculum__grid">
        {curriculumStages.map((stage) => (
          <article className={stage.path ? 'is-available' : undefined} key={stage.id} data-stage={stage.id}>
            <header><span>{String(stage.number).padStart(2, '0')}</span><small>{stage.path ? pick(stage.level, locale) : m.comingSoon}</small></header>
            <h3>{pick(stage.title, locale)}</h3>
            <p>{pick(stage.summary, locale)}</p>
            {!stage.path && <p className="curriculum__planned">{m.plannedTopics}</p>}
            <ol>{stage.lessons.map((lesson) => <li key={lesson.en}>{pick(lesson, locale)}</li>)}</ol>
            {stage.path
              ? <Link to={stage.path}>{fill(m.enterLessons, { count: stage.lessons.length })}</Link>
              : <span className="curriculum__pending">{m.soonNote}</span>}
          </article>
        ))}
      </div>

      <footer className="opening-course__sources">
        <strong>{m.hubSourcesTitle}</strong>
        <p>{m.hubSources}</p>
      </footer>
    </div>
  )
}
