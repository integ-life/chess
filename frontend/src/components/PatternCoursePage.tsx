// Line-drill course page (the Mates track): explanation, a step-by-step drill where the learner finds
// every attacking move (on the board or from three choices), a concept check, a transfer position and
// spaced review. Every line is replayed through the move generator (course/mates.test.ts).
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toFEN } from '../chess/fen'
import { moveToSAN } from '../chess/san'
import type { Move, Position } from '../chess/types'
import { acceptedMoves, buildDrillLine, drillChoices, formatLine, moveKey } from '../course/pattern'
import type { DrillLine, DrillStep } from '../course/pattern'
import type { MateLesson, MateLessonId } from '../course/mates'
import { courseMessages, fill, pick, type CourseMessages } from '../courseI18n'
import { useI18n, type Locale } from '../i18n'
import Board from './board/Board'
import SpacedReviewCard from './SpacedReviewCard'

type Verdict = { kind: 'correct' | 'also' | 'shown' | 'wrong' | 'trap'; san: string; note?: string }
const isSolved = (verdict: Verdict | null) => verdict !== null && ['correct', 'also', 'shown'].includes(verdict.kind)

function judge(position: Position, step: DrillStep, move: Move, locale: Locale): Verdict {
  const san = moveToSAN(position, move)
  const accepted = acceptedMoves(position, step).map(moveKey)
  if (moveKey(move) === accepted[0]) return { kind: 'correct', san }
  if (accepted.includes(moveKey(move))) return { kind: 'also', san }
  const trap = step.traps?.find((item) => item.san === san)
  return trap ? { kind: 'trap', san, note: pick(trap.note, locale) } : { kind: 'wrong', san }
}

function VerdictBox({ verdict, step, m, locale }: { verdict: Verdict; step: DrillStep; m: CourseMessages; locale: Locale }) {
  const good = isSolved(verdict)
  return (
    <div className={`opening-course__feedback ${good ? 'is-correct' : 'is-wrong'}`} aria-live="polite">
      <strong>{verdict.kind === 'shown' ? step.san : verdict.kind === 'correct' ? fill(m.correct, { move: verdict.san }) : verdict.kind === 'also' ? fill(m.alsoCorrect, { move: verdict.san, main: step.san }) : verdict.note ?? fill(m.wrongMove, { move: verdict.san })}</strong>
      {good && <p>{pick(step.why, locale)}</p>}
    </div>
  )
}

interface Props {
  lessons: MateLesson[]
  examples: Record<MateLessonId, DrillLine>
  transferExamples: Record<MateLessonId, DrillLine>
  stageNumber: number
  stageTitle: { zh: string; en: string }
  heroTitle: { zh: string; en: string }
  heroCopy: { zh: string; en: string }
}

export default function PatternCoursePage({ lessons, examples, transferExamples, stageNumber, stageTitle, heroTitle, heroCopy }: Props) {
  const { locale } = useI18n()
  const m = courseMessages(locale)
  const [params, setParams] = useSearchParams()
  const requested = lessons.findIndex((lesson) => lesson.id === params.get('lesson'))
  const [lessonIndex, setLessonIndex] = useState(requested >= 0 ? requested : 0)
  const [stepIndex, setStepIndex] = useState(0)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  const [transferRevealed, setTransferRevealed] = useState(false)
  const [transferVerdict, setTransferVerdict] = useState<Verdict | null>(null)
  // a "learn this mate" link can change ?lesson= while this page is already open
  const [seenRequest, setSeenRequest] = useState(requested)
  if (requested !== seenRequest) {
    setSeenRequest(requested)
    if (requested >= 0 && requested !== lessonIndex) {
      setLessonIndex(requested); setStepIndex(0); setVerdict(null); setQuizAnswer(null); setTransferRevealed(false); setTransferVerdict(null)
    }
  }

  const lesson = lessons[lessonIndex]
  const example = examples[lesson.id]
  const transfer = transferExamples[lesson.id]
  const line = useMemo(() => buildDrillLine(example), [example])
  const transferLine = useMemo(() => buildDrillLine(transfer), [transfer])
  const position = line.positions[stepIndex]
  const step: DrillStep | undefined = example.steps[stepIndex]
  const solveSide = line.positions[example.steps.findIndex((item) => item.solve)]?.turn ?? 'r'
  const sideName = (turn: 'r' | 'b') => (turn === 'r' ? m.white : m.black)
  const choices = useMemo(() => (step?.solve ? drillChoices(position, step, lessonIndex + stepIndex) : []), [lessonIndex, position, step, stepIndex])
  const transferStart = transferLine.positions[0]
  const transferStep = transfer.steps[0]
  const transferChoices = useMemo(() => drillChoices(transferStart, transferStep, lessonIndex + 7), [lessonIndex, transferStart, transferStep])
  const stepSolved = isSolved(verdict)
  const transferSolved = isSolved(transferVerdict)
  const done = stepIndex === example.steps.length
  const selectedQuiz = quizAnswer === null ? null : lesson.quiz.choices[quizAnswer]

  function selectLesson(index: number) {
    setLessonIndex(index)
    setStepIndex(0)
    setVerdict(null)
    setQuizAnswer(null)
    setTransferRevealed(false)
    setTransferVerdict(null)
    setParams(index === 0 ? {} : { lesson: lessons[index].id }, { replace: true })
  }

  function goTo(index: number) {
    setStepIndex(index)
    setVerdict(null)
  }

  function tryMove(move: Move) {
    if (!step?.solve || stepSolved) return
    setVerdict(judge(position, step, move, locale))
  }

  function tryTransfer(move: Move) {
    if (transferSolved) return
    setTransferVerdict(judge(transferStart, transferStep, move, locale))
  }

  const boardPosition = stepSolved ? line.positions[stepIndex + 1] : position
  const boardLast = stepSolved ? line.moves[stepIndex] : stepIndex > 0 ? line.moves[stepIndex - 1] : null
  const transferBoard = transferSolved ? transferLine.positions[1] : transferStart

  return (
    <div className="mates-course opening-course">
      <div className="foundation-course__back"><Link to="/course">{m.allCourses}</Link><span>{fill(m.stageN, { n: stageNumber })} · {pick(stageTitle, locale)}</span></div>
      <section className="opening-course__hero">
        <div className="opening-course__hero-copy"><p className="opening-course__eyebrow">{fill(m.lessonsCount, { n: lessons.length })}</p><h2>{pick(heroTitle, locale)}</h2><p>{pick(heroCopy, locale)}</p></div>
      </section>

      <label className="opening-course__mobile-picker"><span>{m.chooseLesson}</span><select value={lessonIndex} onChange={(event) => selectLesson(Number(event.target.value))}>{lessons.map((item, index) => <option key={item.id} value={index}>{fill(m.lessonN, { n: index + 1 })} · {pick(item.title, locale)}</option>)}</select></label>

      <div className="opening-course__layout">
        <aside className="opening-course__sidebar" aria-label={m.contents}><p className="opening-course__sidebar-title">{fill(m.lessonsCount, { n: lessons.length })}</p><ol>{lessons.map((item, index) => <li key={item.id}><button aria-current={index === lessonIndex ? 'page' : undefined} className={index === lessonIndex ? 'is-active' : undefined} onClick={() => selectLesson(index)} type="button"><span>{String(index + 1).padStart(2, '0')}</span><span>{pick(item.title, locale)}</span></button></li>)}</ol></aside>

        <article className="opening-course__lesson" data-lesson={lesson.id}>
          <header className="opening-course__lesson-header"><div><p>{fill(m.lessonN, { n: lessonIndex + 1 })}</p><h2>{pick(lesson.title, locale)}</h2><p>{pick(lesson.summary, locale)}</p></div><span className="opening-course__lesson-number">{String(lessonIndex + 1).padStart(2, '0')}</span></header>

          <section className="foundation-course__lecture">{lesson.explanation.map((section, index) => <section key={section.title.en}><span>{index + 1}</span><div><h3>{pick(section.title, locale)}</h3><p>{pick(section.body, locale)}</p></div></section>)}<div className="foundation-course__points"><h3>{m.patternHeading}</h3><ul>{lesson.pattern.map((point) => <li key={point.en}>{pick(point, locale)}</li>)}</ul></div></section>

          <section className="mates-course__line">
            <div className="opening-course__practice-header"><div><p className="opening-course__eyebrow">{m.drillEyebrow}</p><h3>{pick(example.title, locale)}</h3></div><strong>{stepIndex} / {example.steps.length}</strong></div>
            <div className="opening-course__board-section">
              <div className="opening-course__board-wrap"><Board key={`${lesson.id}-main`} position={boardPosition} lastMove={boardLast} moveColor={step?.solve && !stepSolved ? position.turn : undefined} onMove={tryMove} flipped={solveSide === 'b'} /></div>
              <div className="opening-course__drill-panel">
                <div className="mates-course__steps" aria-label={m.drillTitle}>{line.sans.map((san, index) => <button className={stepIndex === index ? 'is-current' : undefined} disabled={index > stepIndex} key={`${lesson.id}-${index}`} onClick={() => goTo(index)} type="button"><span>{index + 1}</span>{index < stepIndex ? san : '…'}</button>)}</div>
                {step && !step.solve && <>
                  <p className="opening-course__eyebrow">{fill(m.replyPlayed, { side: sideName(position.turn), move: line.sans[stepIndex] })}</p>
                  <p>{pick(step.why, locale)}</p>
                  <button className="opening-course__stage-next" onClick={() => goTo(stepIndex + 1)} type="button">{m.continueLine}</button>
                </>}
                {step?.solve && <>
                  <p className="opening-course__eyebrow">{fill(m.findMove, { side: sideName(position.turn) })}</p>
                  <p>{m.boardOrButtons}</p>
                  <div className="opening-course__answers">{choices.map((move, index) => { const key = moveKey(move); const picked = verdict && verdict.san === moveToSAN(position, move); return <button className={picked ? (stepSolved ? 'is-correct' : 'is-wrong') : undefined} disabled={stepSolved} key={key} onClick={() => tryMove(move)} type="button"><span>{String.fromCharCode(65 + index)}</span>{moveToSAN(position, move)}</button> })}</div>
                  {verdict && <VerdictBox verdict={verdict} step={step} m={m} locale={locale} />}
                  {stepSolved
                    ? <button className="opening-course__stage-next" onClick={() => goTo(stepIndex + 1)} type="button">{m.continueLine}</button>
                    : <button className="opening-course__stage-next" onClick={() => setVerdict({ kind: 'shown', san: line.sans[stepIndex] })} type="button">{m.showAnswer}</button>}
                </>}
                {done && <div className="mates-course__result"><p className="opening-course__eyebrow">{m.lineDone}</p><h4>{pick(lesson.title, locale)}</h4><p>{formatLine(line.positions[0], line.sans)}</p></div>}
                <div className="opening-course__controls"><button disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)} type="button">{m.prevStep}</button><button disabled={stepIndex === 0} onClick={() => goTo(0)} type="button">{m.restartLine}</button><Link to={`/explore?fen=${encodeURIComponent(toFEN(position))}`}>{m.openInAnalysis}</Link></div>
              </div>
            </div>
            <div className="mates-course__source"><div><small>{example.source === 'historical' ? m.sourceHistorical : m.sourceConstructed}</small><span>{pick(example.sourceNote, locale)}</span></div></div>
          </section>

          <section className="opening-course__quiz"><p className="opening-course__eyebrow">{m.quizEyebrow}</p><h3>{pick(lesson.quiz.prompt, locale)}</h3><div className="opening-course__answers">{lesson.quiz.choices.map((choice, index) => <button className={quizAnswer === index ? (choice.correct ? 'is-correct' : 'is-wrong') : undefined} key={choice.text.en} onClick={() => setQuizAnswer(index)} type="button"><span>{String.fromCharCode(65 + index)}</span>{pick(choice.text, locale)}</button>)}</div>{selectedQuiz && <p className={`opening-course__feedback ${selectedQuiz.correct ? 'is-correct' : 'is-wrong'}`} aria-live="polite">{pick(selectedQuiz.feedback, locale)}</p>}</section>

          <section className="course-transfer opening-course__quiz">
            <p className="opening-course__eyebrow">{m.transferEyebrow}</p><h3>{fill(m.transferTitle, { name: pick(lesson.title, locale) })}</h3>
            <p>{pick(transfer.title, locale)}</p>
            <div className="opening-course__board-section">
              <div className="opening-course__board-wrap"><Board key={`${lesson.id}-transfer`} position={transferBoard} lastMove={transferSolved ? transferLine.moves[0] : null} moveColor={transferSolved ? undefined : transferStart.turn} onMove={tryTransfer} flipped={transferStart.turn === 'b'} /></div>
              <div className="opening-course__drill-panel"><p className="opening-course__eyebrow">{fill(m.findMove, { side: sideName(transferStart.turn) })}</p>
                {!transferRevealed && !transferVerdict ? <div className="opening-course__blind"><p>{m.transferIntro}</p><button onClick={() => setTransferRevealed(true)} type="button">{m.transferReveal}</button></div>
                  : <div className="opening-course__answers">{transferChoices.map((move, index) => { const picked = transferVerdict && transferVerdict.san === moveToSAN(transferStart, move); return <button className={picked ? (transferSolved ? 'is-correct' : 'is-wrong') : undefined} disabled={transferSolved} key={moveKey(move)} onClick={() => tryTransfer(move)} type="button"><span>{String.fromCharCode(65 + index)}</span>{moveToSAN(transferStart, move)}</button> })}</div>}
                {transferVerdict && <VerdictBox verdict={transferVerdict} step={transferStep} m={m} locale={locale} />}
                {transferSolved && <>
                  <p>{fill(m.solution, { line: formatLine(transferStart, transferLine.sans) })}</p>
                  <p>{pick(lesson.transferNote, locale)}</p>
                  <div className="opening-course__note"><small>{m.defenseTitle}</small><p>{pick(lesson.defenseNote, locale)}</p></div>
                </>}
                <div className="opening-course__controls"><Link to={`/explore?fen=${encodeURIComponent(transfer.fen)}`}>{m.openInAnalysis}</Link></div>
              </div>
            </div>
          </section>

          <SpacedReviewCard key={`chess-mates-${lesson.id}`} lessonKey={`chess-mates-${lesson.id}`} prompts={lesson.reviewPrompts.map((prompt) => pick(prompt, locale))} ready={done && Boolean(selectedQuiz?.correct)} readyHint={m.reviewReadyHint} labels={m} locale={locale} />
          <footer className="opening-course__lesson-footer"><button disabled={lessonIndex === 0} onClick={() => selectLesson(lessonIndex - 1)} type="button">{m.prevLesson}</button><span>{lessonIndex + 1} / {lessons.length}</span><button disabled={lessonIndex === lessons.length - 1} onClick={() => selectLesson(lessonIndex + 1)} type="button">{m.nextLesson}</button></footer>
        </article>
      </div>
    </div>
  )
}
