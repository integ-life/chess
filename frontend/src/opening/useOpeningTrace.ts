// Load the opening book lazily (own chunk) and trace a game through it. Re-renders once the book arrives.
import { useEffect, useMemo, useState } from 'react'
import type { Move } from '../chess/types'
import { loadOpeningBook, loadedOpeningBook, traceOpening, type OpeningTrace } from './book'

export function useOpeningTrace(initialFen: string | null | undefined, moves: readonly Move[]): OpeningTrace | null {
  const [book, setBook] = useState(loadedOpeningBook)
  useEffect(() => {
    if (book) return
    let cancelled = false
    loadOpeningBook().then((b) => { if (!cancelled) setBook(b) }).catch((err) => console.warn('opening book failed to load', err))
    return () => { cancelled = true }
  }, [book])
  return useMemo(() => (book && initialFen ? traceOpening(initialFen, moves, book) : null), [book, initialFen, moves])
}
