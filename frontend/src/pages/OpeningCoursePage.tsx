// Opening course (stage 4): per lesson the ideas and typical plans, the main line played move by move
// on the board (with the opening book's name at every ply, as the review chip shows it), one or two
// traps where the learner finds the refutation, a concept check and spaced review. Data and the
// move-generator tests: opening/course.ts, opening/lessonData.ts, opening/course.test.ts.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Board from '../components/board/Board'
import SpacedReviewCard from '../components/SpacedReviewCard'
import { START_FEN, toFEN } from '../chess/fen'
import { moveToSAN } from '../chess/san'
import type { Color, Move } from '../chess/types'
import { drillChoices, moveKey, type Bilingual } from '../course/pattern'
import { courseMessages, fill, pick, type CourseMessages } from '../courseI18n'
import { useI18n, type Locale } from '../i18n'
import { openingName } from '../opening/chipState'
import { formatMoves, moveLabel, openingLessons, playLine, trapStep, trapTokens, type OpeningLesson, type OpeningTrap } from '../opening/course'
import { useOpeningTrace } from '../opening/useOpeningTrace'

const stageTitle: Bilingual = { zh: '开局', en: 'Openings' }

type Verdict = { kind: 'correct' | 'also' | 'shown' | 'wrong'; san: string }
const solved = (verdict: Verdict | null) => verdict !== null && verdict.kind !== 'wrong'

function TrapCard({ trap, seed, m, locale }: { trap: OpeningTrap; seed: number; m: CourseMessages; locale: Locale }) {
  const tokens = useMemo(() => trapTokens(trap), [trap])
  const line = useMemo(() => playLine(tokens), [tokens])
  const step = useMemo(() => trapStep(trap), [trap])
  const puzzle = trap.mistake + 1
  const position = line.positions[puzzle]
  const choices = useMemo(() => drillChoices(position, step, seed), [position, step, seed])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [shown, setShown] = useState(puzzle)
  const isSolved = solved(verdict)
  const side = (turn: Color) => (turn === 'r' ? m.white : m.black)
  const erring = line.positions[trap.mistake].turn
  const done = shown === tokens.length

  function judge(move: Move) {
    if (isSolved) return
    const san = moveToSAN(position, move)
    const main = moveKey(line.moves[puzzle])
    const also = (step.also ?? []).includes(san)
    const kind = moveKey(move) === main ? 'correct' : also ? 'also' : 'wrong'
    setVerdict({ kind, san })
    if (kind !== 'wrong') setShown(puzzle + 1)
  }

  const outcome = { mate: m.outcomeMate, material: m.outcomeMaterial, regain: m.outcomeRegain, castling: m.outcomeCastling, trapped: m.outcomeTrapped }[trap.outcome]
  return (
    <section className="course-transfer opening-course__quiz" data-trap={trap.id}>
      <p className="opening-course__eyebrow">{m.trapsEyebrow}</p>
      <h3>{pick(trap.title, locale)}</h3>
      <p>{formatMoves(tokens.slice(0, puzzle))}?</p>
      <div className="opening-course__board-section">
        <div className="opening-course__board-wrap">
          <Board position={line.positions[shown]} lastMove={line.moves[shown - 1]} moveColor={isSolved ? undefined : position.turn} onMove={judge} flipped={position.turn === 'b'} />
        </div>
        <div className="opening-course__drill-panel">
          <p className="opening-course__eyebrow">{fill(m.findRefutation, { side: side(erring), move: `${moveLabel(trap.mistake, tokens[trap.mistake])}?` })}</p>
          <p>{m.boardOrButtons}</p>
          <div className="opening-course__answers">
            {choices.map((move, index) => {
              const san = moveToSAN(position, move)
              const picked = verdict?.san === san
              return <button className={picked ? (isSolved ? 'is-correct' : 'is-wrong') : undefined} disabled={isSolved} key={moveKey(move)} onClick={() => judge(move)} type="button"><span>{String.fromCharCode(65 + index)}</span>{san}</button>
            })}
          </div>
          {verdict && (
            <div className={`opening-course__feedback ${isSolved ? 'is-correct' : 'is-wrong'}`} aria-live="polite">
              <strong>{verdict.kind === 'wrong' ? fill(m.notRefutation, { move: verdict.san }) : verdict.kind === 'also' ? fill(m.alsoRefutes, { move: verdict.san, main: tokens[puzzle] }) : verdict.kind === 'shown' ? moveLabel(puzzle, tokens[puzzle]) : fill(m.correct, { move: verdict.san })}</strong>
              {isSolved && <p>{pick(trap.why, locale)}</p>}
            </div>
          )}
          {isSolved && <p>{formatMoves(tokens.slice(puzzle, shown), puzzle)}</p>}
          {!isSolved && <button className="opening-course__stage-next" onClick={() => { setVerdict({ kind: 'shown', san: tokens[puzzle] }); setShown(puzzle + 1) }} type="button">{m.showAnswer}</button>}
          {isSolved && !done && <button className="opening-course__stage-next" onClick={() => setShown(shown + 1)} type="button">{m.continueLine}</button>}
          {done && (
            <div className="mates-course__result">
              <p className="opening-course__eyebrow">{outcome}</p>
              <h4>{fill(m.betterWas, { move: moveLabel(trap.better.at, trap.better.san) })}</h4>
              <p>{pick(trap.better.note, locale)}</p>
            </div>
          )}
          <div className="opening-course__controls">
            <button disabled={!isSolved || shown <= puzzle + 1} onClick={() => setShown(shown - 1)} type="button">{m.prevStep}</button>
            <Link to={`/explore?fen=${encodeURIComponent(toFEN(line.positions[shown]))}`}>{m.openInAnalysis}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function MainLine({ lesson, m, locale, onDone }: { lesson: OpeningLesson; m: CourseMessages; locale: Locale; onDone: () => void }) {
  const sans = useMemo(() => lesson.line.map((ply) => ply.san), [lesson])
  const line = useMemo(() => playLine(sans), [sans])
  const trace = useOpeningTrace(START_FEN, line.moves)
  const [ply, setPly] = useState(0)
  const [reached, setReached] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const position = line.positions[ply]
  const end = ply === sans.length
  const opening = trace?.plies[ply]?.opening ?? null

  function goTo(next: number) {
    setPly(next)
    setWrong(null)
    if (next > reached) setReached(next)
    if (next === sans.length) onDone()
  }

  function tryMove(move: Move) {
    if (end) return
    if (moveKey(move) === moveKey(line.moves[ply])) goTo(ply + 1)
    else setWrong(moveToSAN(position, move))
  }

  return (
    <section className="mates-course__line" data-main-line>
      <div className="opening-course__practice-header">
        <div><p className="opening-course__eyebrow">{m.mainLineEyebrow}</p><h3>{m.mainLineTitle}</h3></div>
        <strong>{ply} / {sans.length}</strong>
      </div>
      <div className="opening-course__board-section">
        <div className="opening-course__board-wrap">
          <Board position={position} lastMove={ply > 0 ? line.moves[ply - 1] : null} moveColor={end ? undefined : position.turn} onMove={tryMove} flipped={lesson.side === 'b'} />
        </div>
        <div className="opening-course__notation">
          <p className="opening-course__book" aria-live="polite">{opening ? <><b>{opening.code}</b> {openingName(opening, locale)}</> : m.lineStart}</p>
          <div className="opening-course__move-list">
            {sans.map((san, index) => (
              <button className={ply === index + 1 ? 'is-current' : undefined} disabled={index + 1 > reached} key={`${lesson.id}-${index}`} onClick={() => goTo(index + 1)} type="button">
                <span>{index % 2 === 0 ? `${index / 2 + 1}.` : `${(index + 1) / 2}…`}</span>{index + 1 <= reached ? san : '…'}
              </button>
            ))}
          </div>
          <div className="opening-course__note" aria-live="polite">
            <small>{ply === 0 ? m.lineStart : moveLabel(ply - 1, sans[ply - 1])}</small>
            <p>{wrong ? fill(m.notTheLine, { move: wrong }) : ply === 0 ? m.playLineHint : pick(lesson.line[ply - 1].note, locale)}</p>
          </div>
          {end && <div className="mates-course__result"><p className="opening-course__eyebrow">{fill(m.lineComplete, { name: `${lesson.eco} ${opening ? openingName(opening, locale) : lesson.bookName}` })}</p><p>{formatMoves(sans)}</p></div>}
          <div className="opening-course__controls">
            <button disabled={ply === 0} onClick={() => goTo(ply - 1)} type="button">{m.prevStep}</button>
            <button disabled={end} onClick={() => goTo(ply + 1)} type="button">{m.nextMove}</button>
            <button disabled={ply === 0} onClick={() => goTo(0)} type="button">{m.restartLine}</button>
            <Link to={`/explore?fen=${encodeURIComponent(toFEN(position))}`}>{m.openInAnalysis}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function OpeningCoursePage() {
  const { locale } = useI18n()
  const m = courseMessages(locale)
  const [params, setParams] = useSearchParams()
  const requested = openingLessons.findIndex((lesson) => lesson.id === params.get('lesson'))
  const [lessonIndex, setLessonIndex] = useState(requested >= 0 ? requested : 0)
  const [lineDone, setLineDone] = useState(false)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  // the opening chip's "learn this opening" link can change ?lesson= while this page is open
  const [seenRequest, setSeenRequest] = useState(requested)
  if (requested !== seenRequest) {
    setSeenRequest(requested)
    if (requested >= 0 && requested !== lessonIndex) { setLessonIndex(requested); setLineDone(false); setQuizAnswer(null) }
  }

  const lesson = openingLessons[lessonIndex]
  const selectedQuiz = quizAnswer === null ? null : lesson.quiz.choices[quizAnswer]

  function selectLesson(index: number) {
    setLessonIndex(index)
    setLineDone(false)
    setQuizAnswer(null)
    setParams(index === 0 ? {} : { lesson: openingLessons[index].id }, { replace: true })
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="mates-course opening-course">
      <div className="foundation-course__back"><Link to="/course">{m.allCourses}</Link><span>{fill(m.stageN, { n: 4 })} · {pick(stageTitle, locale)}</span></div>
      <section className="opening-course__hero">
        <div className="opening-course__hero-copy"><p className="opening-course__eyebrow">{fill(m.lessonsCount, { n: openingLessons.length })}</p><h2>{m.openingHeroTitle}</h2><p>{m.openingHeroCopy}</p></div>
      </section>

      <label className="opening-course__mobile-picker"><span>{m.chooseLesson}</span><select value={lessonIndex} onChange={(event) => selectLesson(Number(event.target.value))}>{openingLessons.map((item, index) => <option key={item.id} value={index}>{fill(m.lessonN, { n: item.number })} · {pick(item.title, locale)}</option>)}</select></label>

      <div className="opening-course__layout">
        <aside className="opening-course__sidebar" aria-label={m.contents}>
          <p className="opening-course__sidebar-title">{fill(m.lessonsCount, { n: openingLessons.length })}</p>
          <ol>{openingLessons.map((item, index) => <li key={item.id}><button aria-current={index === lessonIndex ? 'page' : undefined} className={index === lessonIndex ? 'is-active' : undefined} onClick={() => selectLesson(index)} type="button"><span>{String(item.number).padStart(2, '0')}</span><span><small>{item.eco}</small>{pick(item.title, locale)}</span></button></li>)}</ol>
        </aside>

        <article className="opening-course__lesson" data-lesson={lesson.id}>
          <header className="opening-course__lesson-header"><div><p>{fill(m.lessonN, { n: lesson.number })} · {lesson.eco}</p><h2>{pick(lesson.title, locale)}</h2><p>{pick(lesson.summary, locale)}</p></div><span className="opening-course__lesson-number">{String(lesson.number).padStart(2, '0')}</span></header>

          <section className="foundation-course__lecture">
            <p className="opening-course__eyebrow">{m.ideasEyebrow}</p>
            {lesson.ideas.map((idea, index) => <section key={idea.title.en}><span>{index + 1}</span><div><h3>{pick(idea.title, locale)}</h3><p>{pick(idea.body, locale)}</p></div></section>)}
            <div className="foundation-course__points"><h3>{m.plansTitle}</h3><ul><li><strong>{m.white}:</strong> {pick(lesson.plans.white, locale)}</li><li><strong>{m.black}:</strong> {pick(lesson.plans.black, locale)}</li></ul></div>
          </section>

          <MainLine key={`${lesson.id}-line`} lesson={lesson} m={m} locale={locale} onDone={() => setLineDone(true)} />

          {lesson.traps.map((trap, index) => <TrapCard key={`${lesson.id}-${trap.id}`} trap={trap} seed={lesson.number + index} m={m} locale={locale} />)}

          <section className="opening-course__quiz"><p className="opening-course__eyebrow">{m.quizEyebrow}</p><h3>{pick(lesson.quiz.prompt, locale)}</h3><div className="opening-course__answers">{lesson.quiz.choices.map((choice, index) => <button className={quizAnswer === index ? (choice.correct ? 'is-correct' : 'is-wrong') : undefined} key={choice.text.en} onClick={() => setQuizAnswer(index)} type="button"><span>{String.fromCharCode(65 + index)}</span>{pick(choice.text, locale)}</button>)}</div>{selectedQuiz && <p className={`opening-course__feedback ${selectedQuiz.correct ? 'is-correct' : 'is-wrong'}`} aria-live="polite">{pick(selectedQuiz.feedback, locale)}</p>}</section>

          {lesson.classic && <div className="mates-course__source"><div><small>{m.sourceHistorical}</small></div><Link to={`/explore?qipu=${encodeURIComponent(`classic-${lesson.classic}`)}`}>{m.classicLink}</Link></div>}

          <SpacedReviewCard key={`chess-opening-${lesson.id}`} lessonKey={`chess-opening-${lesson.id}`} prompts={lesson.reviewPrompts.map((prompt) => pick(prompt, locale))} ready={lineDone && Boolean(selectedQuiz?.correct)} readyHint={m.reviewReadyHint} labels={m} locale={locale} />
          <footer className="opening-course__lesson-footer"><button disabled={lessonIndex === 0} onClick={() => selectLesson(lessonIndex - 1)} type="button">{m.prevLesson}</button><span>{lesson.number} / {openingLessons.length}</span><button disabled={lessonIndex === openingLessons.length - 1} onClick={() => selectLesson(lessonIndex + 1)} type="button">{m.nextLesson}</button></footer>
        </article>
      </div>

      <footer className="opening-course__sources"><strong>{m.hubSourcesTitle}</strong><p>{m.openingSources}</p></footer>
    </div>
  )
}
