// Dev-only gate fixtures for the checkmate moment (loaded by PlayPage with ?lab=<id>&view=... under
// `import.meta.env.DEV`, and by the Playwright frame-sheet script). Every fixture is checked in
// mateLab.test.ts: the final move is legal, ends the game the stated way, and names the stated pattern.
export type LabView = 'winner' | 'loser' | 'neutral'

export interface LabFixture {
  id: string
  /** mate (or stalemate) in one: the side to move plays `finalMove` */
  fen: string
  finalMove: string
  expect: 'checkmate' | 'stalemate'
  /** classifyMate id, or null for a plain (unnamed) checkmate */
  pattern: string | null
  /** loser view: the defender is to move, plays `playerMove`, and the opponent answers `finalMove` */
  loser?: { fen: string; playerMove: string }
}

export const LAB_FIXTURES: LabFixture[] = [
  { id: 'back-rank', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', finalMove: 'a1a8', expect: 'checkmate', pattern: 'back-rank',
    loser: { fen: '6k1/1p3ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', playerMove: 'b7b6' } },
  { id: 'smothered', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', finalMove: 'g5f7', expect: 'checkmate', pattern: 'smothered',
    loser: { fen: '6rk/p5pp/8/6N1/8/8/8/6K1 b - - 0 1', playerMove: 'a7a6' } },
  { id: 'anastasia', fen: '8/4N1pk/8/3R4/8/8/8/6K1 w - - 0 1', finalMove: 'd5h5', expect: 'checkmate', pattern: 'anastasia',
    loser: { fen: '8/p3N1pk/8/3R4/8/8/8/6K1 b - - 0 1', playerMove: 'a7a6' } },
  // Greco's mate is a real pattern the classifier deliberately does not name: plain "Checkmate"
  { id: 'unnamed', fen: '7k/6p1/8/8/2B5/8/4Q3/K7 w - - 0 1', finalMove: 'e2h5', expect: 'checkmate', pattern: null,
    loser: { fen: '7k/p5p1/8/8/2B5/8/4Q3/K7 b - - 0 1', playerMove: 'a7a6' } },
  { id: 'stalemate', fen: '7k/8/5QK1/8/8/8/8/8 w - - 0 1', finalMove: 'f6f7', expect: 'stalemate', pattern: null },
  // the last move of four Mates lessons (course/mates-examples.json), for the card → lesson link
  { id: 'hook', fen: '1R6/4kp2/1p3N2/p2PP2p/8/8/5PPP/6K1 w - - 0 2', finalMove: 'b8e8', expect: 'checkmate', pattern: 'hook' },
  { id: 'morphy', fen: '7k/pp1b1p1p/5p2/8/8/8/PB6/2K3R1 w - - 0 2', finalMove: 'b2f6', expect: 'checkmate', pattern: 'morphy' },
  { id: 'epaulette', fen: '3rkr2/6pp/p1N5/4P3/8/7Q/PPP3PP/5RK1 w - - 0 2', finalMove: 'h3e6', expect: 'checkmate', pattern: 'epaulette' },
  { id: 'dovetail', fen: '2r1rb2/1Nn1kp1p/6p1/1B6/8/8/5PPQ/6K1 w - - 0 2', finalMove: 'h2d6', expect: 'checkmate', pattern: 'dovetail' },
]

/**
 * Review fixture: Légal's mate, 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#.
 * Named in book for the first moves (Philidor Defense), leaves book, ends in a named mate.
 */
export const LAB_REVIEW_MOVES = ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'f1c4', 'c8g4', 'b1c3', 'g7g6', 'f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5']

export function labFixture(id: string | null): LabFixture | null {
  return LAB_FIXTURES.find((f) => f.id === id) ?? null
}
