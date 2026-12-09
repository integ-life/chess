// Library "Resources" tab: classic games (public domain, our own commentary) and two annotated opening
// lines. Every item opens in Analysis (/explore?qipu=<id>). Counts come from the data, nothing else.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { START_FEN } from '../chess/fen'
import { moveFromICCS } from '../chess/notation'
import { useI18n, type Locale } from '../i18n'
import { fillLibrary, libraryMessages } from '../libraryI18n'
import { loadOpeningBook, loadedOpeningBook, traceOpening } from '../opening/book'
import { openingName } from '../opening/chipState'
import { classicGames, type ClassicEra, type ClassicGame } from '../qipu/classics'
import { CLASSIC_PREFIX, STUDY_PREFIX, classicMoves, classicTitle, localize, sanLineToUci } from '../qipu/publicQipu'
import { libraryStudies } from '../qipu/studies'

type EraFilter = 'all' | ClassicEra
const eras: EraFilter[] = ['all', 'romantic', 'classical', 'modern']

function useBook() {
  const [book, setBook] = useState(loadedOpeningBook)
  useEffect(() => {
    if (book) return
    let cancelled = false
    loadOpeningBook().then((b) => { if (!cancelled) setBook(b) }).catch((err) => console.warn('opening book failed to load', err))
    return () => { cancelled = true }
  }, [book])
  return book
}

/** ECO code (from the data, tested against the book) and the localized book name once the book is loaded. */
function useOpeningNames(locale: Locale): Map<string, string> {
  const book = useBook()
  return useMemo(() => {
    const names = new Map<string, string>()
    if (!book) return names
    for (const game of classicGames) {
      const moves = sanLineToUci(classicMoves(game)).map(moveFromICCS)
      const trace = traceOpening(START_FEN, moves, book)
      const info = trace?.plies[trace.plies.length - 1].opening
      if (info) names.set(game.id, openingName(info, locale))
    }
    return names
  }, [book, locale])
}

export default function QipuResourcesPage() {
  const { locale } = useI18n()
  const text = libraryMessages[locale]
  const [era, setEra] = useState<EraFilter>('all')
  const openingNames = useOpeningNames(locale)
  const count = useMemo(() => new Intl.NumberFormat(locale), [locale])
  const eraLabel: Record<EraFilter, string> = { all: text.eraAll, romantic: text.eraRomantic, classical: text.eraClassical, modern: text.eraModern }
  const shown = era === 'all' ? classicGames : classicGames.filter((game) => game.era === era)
  const resultLabel = (r: ClassicGame['result']) => (r === '1-0' ? text.resultWhite : r === '0-1' ? text.resultBlack : text.resultDraw)

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm md:p-7">
        <p className="text-sm font-semibold tracking-wide text-amber-800">{text.eyebrow}</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-3xl font-bold text-amber-950">{text.title}</h2>
          <span className="text-lg font-semibold tabular-nums text-amber-900" data-testid="classic-count">
            {fillLibrary(text.gameCount, { count: count.format(classicGames.length) })}
          </span>
        </div>
        <p className="mt-3 max-w-3xl text-base leading-7 text-gray-700">{text.intro}</p>
      </section>

      <section aria-label={text.filterAria}>
        <div className="flex flex-wrap gap-2" role="group" aria-label={text.filterAria}>
          {eras.map((value) => {
            const active = value === era
            const n = value === 'all' ? classicGames.length : classicGames.filter((g) => g.era === value).length
            return (
              <button
                aria-pressed={active}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium ${active ? 'border-amber-800 bg-amber-800 text-white' : 'border-amber-200 bg-white text-amber-950 hover:bg-amber-50'}`}
                key={value}
                onClick={() => setEra(value)}
                type="button"
              >
                {eraLabel[value]} <span className={`tabular-nums ${active ? 'text-amber-100' : 'text-gray-500'}`}>· {count.format(n)}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {shown.map((game) => {
            const plies = classicMoves(game).length
            return (
              <article className="flex min-w-0 flex-col rounded-lg border border-amber-200 bg-white p-4" key={game.id} data-testid="classic-card">
                <p className="text-xs font-medium text-amber-800">
                  {localize(game.event, locale)} · {game.year}
                </p>
                <h3 className="mt-1 break-words text-base font-semibold leading-6 text-amber-950">{classicTitle(game, locale)}</h3>
                <p className="mt-1 text-sm text-gray-600">
                  <span className="font-semibold tabular-nums">{game.result}</span> ({resultLabel(game.result)}) · {fillLibrary(text.moveCount, { count: Math.ceil(plies / 2) })}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  <b className="font-semibold text-amber-900">{game.eco}</b>
                  {openingNames.get(game.id) && <> · {openingNames.get(game.id)}</>}
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-700">{localize(game.summary, locale)}</p>
                <div className="mt-auto pt-4">
                  <Link
                    className="inline-flex min-h-11 items-center rounded-md bg-amber-700 px-3 text-sm font-medium text-white hover:bg-amber-800"
                    to={`/explore?qipu=${encodeURIComponent(`${CLASSIC_PREFIX}${game.id}`)}`}
                  >
                    {text.openInAnalysis}
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-bold text-amber-950">{text.studiesTitle}</h3>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">{text.studiesIntro}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {libraryStudies.map((study) => (
            <article className="rounded-lg border border-amber-200 bg-white p-4" key={study.id} data-testid="study-card">
              <h4 className="text-base font-semibold text-amber-950">{localize(study.title, locale)}</h4>
              <p className="mt-2 text-sm leading-6 text-gray-700">{localize(study.summary, locale)}</p>
              <Link
                className="mt-4 inline-flex min-h-11 items-center rounded-md border border-amber-300 px-3 text-sm font-medium text-amber-900 hover:bg-amber-50"
                to={`/explore?qipu=${encodeURIComponent(`${STUDY_PREFIX}${study.id}`)}`}
              >
                {text.openStudy}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-amber-200 pt-5">
        <h3 className="text-base font-semibold text-amber-950">{text.sourcesTitle}</h3>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">{text.sourcesBody}</p>
      </section>
    </div>
  )
}
