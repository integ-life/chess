import type { LandingKey } from './copy/en'

export interface MatePuzzle {
  fen: string
  /** The mating piece's square in UCI (only used for the hint highlight; the kernel judges the answer). */
  hintFrom: string
  line: LandingKey
}

// Five mate-in-one positions, White to move, exactly one mating move each
// (checked with python-chess and again with the app's own kernel in landing.test.ts).
export const PUZZLES: MatePuzzle[] = [
  { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', hintFrom: 'a1', line: 'h.p1' }, // Ra8#
  { fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', hintFrom: 'b1', line: 'h.p2' }, // Rb8#
  { fen: '5rk1/5ppp/8/8/6Q1/8/1B6/6K1 w - - 0 1', hintFrom: 'g4', line: 'h.p3' }, // Qxg7#
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', hintFrom: 'h5', line: 'h.p4' }, // Qxf7#
  { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', hintFrom: 'g5', line: 'h.p5' }, // Nf7#
]

export const PUZZLE_STORAGE_KEY = 'chess.guest.puzzles'

export function savedProgress(): number {
  try {
    const n = Number(sessionStorage.getItem(PUZZLE_STORAGE_KEY))
    return Number.isInteger(n) && n >= 0 && n <= PUZZLES.length ? n : 0
  } catch {
    return 0
  }
}

export function saveProgress(n: number): void {
  try {
    sessionStorage.setItem(PUZZLE_STORAGE_KEY, String(n))
  } catch {
    // private mode: progress just is not kept
  }
}
