import { describe, expect, it } from 'vitest'
import { resolveGameEnd } from '../chess/gameEnd'
import { languages } from '../i18n'
import { fillMessage, playMessages } from '../playI18n'
import { endCopy, endStatusLine } from './endCopy'
import { awayCountdown, formatCountdown } from './opponentAway'

describe('opponent away countdown', () => {
  it('counts down to the claim time and stops at zero', () => {
    const m = { status: 'active' as const, opponentAway: true, opponentClaimAtMs: 100_000 }
    expect(awayCountdown(m, 5_000)).toBe(95_000)
    expect(awayCountdown(m, 200_000)).toBe(0)
    expect(awayCountdown({ ...m, opponentAway: false }, 5_000)).toBeNull()
    expect(awayCountdown({ ...m, status: 'finished' as const }, 5_000)).toBeNull()
  })
  it('formats m:ss, rounding up', () => {
    expect(formatCountdown(95_000)).toBe('1:35')
    expect(formatCountdown(500)).toBe('0:01')
    expect(formatCountdown(0)).toBe('0:00')
  })
})

describe('abandoned games', () => {
  const finished = { status: 'finished', result: '1-0', resultReason: 'abandoned' }
  it('the claimant wins, the absentee loses, never "checkmate"', () => {
    const en = playMessages.en
    const win = endCopy(resolveGameEnd('ongoing', 'b', 20, null, finished, 'r')!, en, { finalTurn: 'b' })
    expect(win).toMatchObject({ headline: 'Your opponent left the game. You win.', score: '1–0', tone: 'win' })
    const loss = endCopy(resolveGameEnd('ongoing', 'b', 20, null, finished, 'b')!, en, { finalTurn: 'b' })
    expect(loss).toMatchObject({ headline: 'You were away too long and lost the game', tone: 'loss' })
    expect(endStatusLine(resolveGameEnd('ongoing', 'b', 20, null, finished, null), en)).toBe('Black left the game · White wins')
  })
  it('every language has every resume string, with its placeholders', () => {
    for (const { code } of languages) {
      const t = playMessages[code]
      for (const key of ['continueGame', 'continueAction', 'abandonAction', 'gameInProgress', 'returnToGame', 'opponentAwayWaiting', 'opponentAwayGone', 'claimWin', 'keepWaiting', 'abandonedWin', 'abandonedLoss', 'abandonedNeutral'] as const) {
        expect(t[key], `${code}.${key}`).toBeTruthy()
      }
      expect(fillMessage(t.continueGame, { opponent: 'X', n: 23 })).toMatch(/X.*23|23.*X/)
      expect(fillMessage(t.opponentAwayWaiting, { time: '1:30' })).toContain('1:30')
    }
  })
})
