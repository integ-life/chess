import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Board from '../components/board/Board'
import SpacedReviewCard from '../components/SpacedReviewCard'
import { foundationLessons } from '../course/foundation'
import { fromFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import { moveToSAN } from '../chess/san'
import type { Move } from '../chess/types'
import { courseMessages, fill, pick } from '../courseI18n'
import { useI18n } from '../i18n'

export default function FoundationCoursePage() {
  const { locale } = useI18n()
  const m = courseMessages(locale)
  const [lessonIndex, setLessonIndex] = useState(0)
  const [answerIndex, setAnswerIndex] = useState<number | null>(null)
  const [played, setPlayed] = useState<{ move: Move; san: string } | null>(null)
  const lesson = foundationLessons[lessonIndex]
  const answer = answerIndex === null ? null : lesson.quiz.choices[answerIndex]
  const start = useMemo(() => fromFEN(lesson.practice.fen), [lesson])
  const solved = played !== null && lesson.practice.accept.includes(played.san)
  const position = played ? applyMove(start, played.move) : start
  const side = start.turn === 'r' ? m.white : m.black

  function selectLesson(index: number) {
    setLessonIndex(index)
    setAnswerIndex(null)
    setPlayed(null)
  }

  function onMove(move: Move) {
    if (solved) return
    setPlayed({ move, san: moveToSAN(start, move) })
  }

  return (
    <div className="foundation-course opening-course">
      <div className="foundation-course__back"><Link to="/course">{m.allCourses}</Link><span>{fill(m.stageN, { n: 1 })} · {pick({ zh: '规则与记谱', en: 'Rules and notation' }, locale)}</span></div>
      <section className="opening-course__hero">
        <div className="opening-course__hero-copy">
          <p className="opening-course__eyebrow">{pick({ zh: '零基础', en: 'Complete beginner' }, locale)} · {fill(m.lessonsCount, { n: foundationLessons.length })}</p>
          <h2>{pick({ zh: '从摆棋到下完一盘棋', en: 'From setting up the board to finishing a game' }, locale)}</h2>
          <p>{pick({ zh: '每课先讲规则，再在棋盘上亲手走一步验证。所有练习局面都由走法生成器检查过。', en: 'Each lesson explains a rule, then you try it yourself with a move on the board. Every practice position has been checked by the move generator.' }, locale)}</p>
        </div>
      </section>

      <label className="opening-course__mobile-picker">
        <span>{m.chooseLesson}</span>
        <select value={lessonIndex} onChange={(event) => selectLesson(Number(event.target.value))}>
          {foundationLessons.map((item, index) => <option key={item.id} value={index}>{fill(m.lessonN, { n: index + 1 })} · {pick(item.title, locale)}</option>)}
        </select>
      </label>

      <div className="opening-course__layout">
        <aside className="opening-course__sidebar" aria-label={m.contents}>
          <p className="opening-course__sidebar-title">{fill(m.lessonsCount, { n: foundationLessons.length })}</p>
          <ol>{foundationLessons.map((item, index) => <li key={item.id}><button aria-current={index === lessonIndex ? 'page' : undefined} className={index === lessonIndex ? 'is-active' : undefined} onClick={() => selectLesson(index)} type="button"><span>{String(index + 1).padStart(2, '0')}</span><span>{pick(item.title, locale)}</span></button></li>)}</ol>
        </aside>

        <article className="opening-course__lesson">
          <header className="opening-course__lesson-header"><div><p>{fill(m.lessonN, { n: lessonIndex + 1 })}</p><h2>{pick(lesson.title, locale)}</h2><p>{pick(lesson.summary, locale)}</p></div><span className="opening-course__lesson-number">{String(lessonIndex + 1).padStart(2, '0')}</span></header>
          <section className="foundation-course__lecture">
            {lesson.sections.map((section, index) => <section key={section.title.en}><span>{index + 1}</span><div><h3>{pick(section.title, locale)}</h3><p>{pick(section.body, locale)}</p></div></section>)}
            <div className="foundation-course__points"><h3>{m.keyPoints}</h3><ul>{lesson.keyPoints.map((point) => <li key={point.en}>{pick(point, locale)}</li>)}</ul></div>
          </section>
          <section className="foundation-course__practice">
            <div><Board key={lesson.id} position={position} lastMove={played?.move ?? null} moveColor={solved ? undefined : start.turn} onMove={onMove} flipped={start.turn === 'b'} /></div>
            <div>
              <p className="opening-course__eyebrow">{m.practiceEyebrow} · {fill(m.toMove, { side })}</p>
              <h3>{pick(lesson.practice.prompt, locale)}</h3>
              <p>{m.practiceHint}</p>
              {played && <div className={`opening-course__feedback ${solved ? 'is-correct' : 'is-wrong'}`} aria-live="polite">
                <strong>{solved ? m.practiceCorrect : fill(m.practiceWrong, { move: played.san })}</strong>
                {solved && <p>{pick(lesson.practice.success, locale)}</p>}
              </div>}
              {played && <button className="opening-course__stage-next" onClick={() => setPlayed(null)} type="button">{m.resetPosition}</button>}
              <p><strong>{m.rulingLabel}</strong> {pick(lesson.ruling.prompt, locale)}</p>
              <details className="foundation-course__ruling" key={lesson.id}><summary>{m.rulingReveal}</summary><p>{pick(lesson.ruling.answer, locale)}</p></details>
              <Link to={`/explore?fen=${encodeURIComponent(lesson.practice.fen)}`}>{m.openInAnalysis}</Link>
            </div>
          </section>
          <section className="opening-course__quiz">
            <p className="opening-course__eyebrow">{m.quizEyebrow}</p><h3>{pick(lesson.quiz.prompt, locale)}</h3>
            <div className="opening-course__answers">{lesson.quiz.choices.map((choice, index) => <button className={answerIndex === index ? (choice.correct ? 'is-correct' : 'is-wrong') : undefined} key={choice.text.en} onClick={() => setAnswerIndex(index)} type="button"><span>{String.fromCharCode(65 + index)}</span>{pick(choice.text, locale)}</button>)}</div>
            {answer && <p className={`opening-course__feedback ${answer.correct ? 'is-correct' : 'is-wrong'}`} aria-live="polite">{pick(answer.feedback, locale)}</p>}
          </section>
          <SpacedReviewCard key={lesson.id} lessonKey={`chess-foundation-${lesson.id}`} prompts={lesson.reviewPrompts.map((prompt) => pick(prompt, locale))} ready={Boolean(answer?.correct)} readyHint={m.reviewReadyHint} labels={m} locale={locale} />
          <footer className="opening-course__lesson-footer"><button disabled={lessonIndex === 0} onClick={() => selectLesson(lessonIndex - 1)} type="button">{m.prevLesson}</button><span>{lessonIndex + 1} / {foundationLessons.length}</span><button disabled={lessonIndex === foundationLessons.length - 1} onClick={() => selectLesson(lessonIndex + 1)} type="button">{m.nextLesson}</button></footer>
        </article>
      </div>
    </div>
  )
}
