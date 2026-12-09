import { describe, expect, it } from 'vitest'
import { detectBlunder } from './blunder'
import { fromFEN, START_FEN } from './fen'
import { applyMove } from './movegen'
import { moveFromICCS, moveToICCS } from './notation'
import { moveFromSAN } from './san'

// generous budget in tests so results do not depend on machine speed
const check = (fen: string, uci: string) => detectBlunder(fromFEN(fen), moveFromICCS(uci), 5000)
const reply = (w: ReturnType<typeof check>) => (w ? moveToICCS(w.reply) : null)

describe('blunder warning (a) mate in one', () => {
  // White: Kg1 behind f2/g2/h2, rook d1 guards the back rank; Black: Kg8, Re8
  const BACK_RANK = '4r1k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'

  it('fires when the rook leaves the back rank', () => {
    const w = check(BACK_RANK, 'd1d4')
    expect(w?.kind).toBe('mate')
    expect(reply(w)).toBe('e8e1')
  })

  it('stays quiet after a safe move (luft)', () => {
    expect(check(BACK_RANK, 'h2h3')).toBeNull()
    expect(check(BACK_RANK, 'g2g3')).toBeNull()
  })
})

describe('blunder warning (b) hanging a piece', () => {
  it('fires when a knight steps onto a pawn-guarded square', () => {
    const w = check('4k3/8/3p4/8/8/5N2/8/4K3 w - - 0 1', 'f3e5')
    expect(w).toMatchObject({ kind: 'hang', piece: 'h' })
    expect(reply(w)).toBe('d6e5')
  })

  it('fires when the queen walks into a pawn', () => {
    const w = check('4k3/8/4p3/8/8/8/8/3QK3 w - - 0 1', 'd1d5')
    expect(w).toMatchObject({ kind: 'hang', piece: 'a' })
    expect(reply(w)).toBe('e6d5')
  })

  it('stays quiet when the square is defended (pawn takes knight, pawn takes back)', () => {
    expect(check('4k3/8/3p4/8/3P4/5N2/8/4K3 w - - 0 1', 'f3e5')).toBeNull()
  })

  it('stays quiet for an even trade (bishop takes knight, pawn takes back)', () => {
    expect(check('4k3/1p6/2n5/1B6/8/8/8/4K3 w - - 0 1', 'b5c6')).toBeNull()
  })

  it('stays quiet when the move uncovers a bigger counter-capture', () => {
    // Ne5 drops the knight to dxe5, but it opens the g2 bishop onto the a8 rook
    expect(check('r3k3/8/3p4/8/8/5N2/6B1/4K3 w - - 0 1', 'f3e5')).toBeNull()
  })

  it('stays quiet when the piece was already lost (pinned knight attacked by a pawn)', () => {
    expect(check('4k3/8/8/8/1b1p4/2N5/7P/4K3 w - - 0 1', 'h2h3')).toBeNull()
  })

  it('stays quiet for a sacrifice with check', () => {
    expect(check('4k3/8/8/8/2B5/8/8/4K3 w - - 0 1', 'c4f7')).toBeNull()
  })
})

describe('blunder warning: quiet in normal play', () => {
  it('never fires in the opening of a normal game', () => {
    let pos = fromFEN(START_FEN)
    for (const san of ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O']) {
      const m = moveFromSAN(pos, san)
      expect(detectBlunder(pos, m, 5000)).toBeNull()
      pos = applyMove(pos, m)
    }
  })

  it('treats running out of time as "nothing found"', () => {
    expect(detectBlunder(fromFEN('4k3/8/4p3/8/8/8/8/3QK3 w - - 0 1'), moveFromICCS('d1d5'), -1)).toBeNull()
  })
})

describe('blunder warning: no hanging-piece warning in a crisis', () => {
  it('stays quiet when the move blocks a check and the blocker is lost', () => {
    // Re6+ ; Nc4-e3 blocks with the knight, which the rook takes for free (a king move was safer)
    expect(check('4k3/8/4r3/8/2N5/8/8/4K3 w - - 0 1', 'c4e3')).toBeNull()
  })

  it('stays quiet when the opponent already threatened mate in one', () => {
    // Black threatens Re1#; Nc3-e2 blocks the file but drops the knight to Bxe2 (h3 was cleaner)
    expect(check('4r1k1/5ppp/8/1b6/8/2N5/5PPP/6K1 w - - 0 1', 'c3e2')).toBeNull()
  })
})
