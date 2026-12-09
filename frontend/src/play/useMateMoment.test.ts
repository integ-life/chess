import { describe, expect, it } from 'vitest'
import { FULL_SETTLE, QUIET_SETTLE, SHORT_SETTLE, VEIL_AT, planMoment } from './useMateMoment'

const mate = { kind: 'checkmate' as const, finalPly: 20 }

describe('planMoment', () => {
  it('plays the full moment when the final move was just played; moment at T0 + 300', () => {
    const p = planMoment({ end: mate, runningPly: 19, plyAt: 1000, now: 1000, reducedMotion: false, mode: 'live' })
    expect(p).toEqual({ phase: 'playing', variant: 'full', baseDelay: VEIL_AT, settleAfter: FULL_SETTLE })
  })
  it('anchors on T0, not on when the server said "finished": a late end shortens the wait', () => {
    const p = planMoment({ end: mate, runningPly: 19, plyAt: 1000, now: 1100, reducedMotion: false, mode: 'live' })
    expect(p.baseDelay).toBe(200)
    expect(p.settleAfter).toBe(200 + FULL_SETTLE - VEIL_AT)
    const late = planMoment({ end: mate, runningPly: 19, plyAt: 1000, now: 3000, reducedMotion: false, mode: 'live' })
    expect(late.baseDelay).toBe(0) // max(T0 + 300, Te): the veil starts now, everything keeps its offset
    expect(late.phase).toBe('playing')
  })
  it('is settled for a game first seen finished (reload, reopened match, review opened at the end)', () => {
    expect(planMoment({ end: mate, runningPly: null, plyAt: 0, now: 5, reducedMotion: false, mode: 'live' }).phase).toBe('settled')
    expect(planMoment({ end: mate, runningPly: 3, plyAt: 0, now: 5, reducedMotion: false, mode: 'review' }).phase).toBe('settled')
  })
  it('plays the 1.9 s still with reduced motion', () => {
    expect(planMoment({ end: mate, runningPly: 19, plyAt: 0, now: 0, reducedMotion: true, mode: 'live' })).toEqual({ phase: 'playing', variant: 'full', baseDelay: VEIL_AT, settleAfter: VEIL_AT + 1900 })
  })
  it('scene lengths: named mate +450 ms, the loser\'s smaller endings 300 ms shorter, no moment for aborted', () => {
    expect(planMoment({ end: mate, runningPly: 19, plyAt: 0, now: 0, reducedMotion: false, mode: 'live', view: 'winner', named: true }).settleAfter).toBe(FULL_SETTLE + 450)
    expect(planMoment({ end: mate, runningPly: 19, plyAt: 0, now: 0, reducedMotion: false, mode: 'live', view: 'loser' }).settleAfter).toBe(FULL_SETTLE)
    expect(planMoment({ end: { kind: 'resign', finalPly: 9 }, runningPly: 9, plyAt: 0, now: 0, reducedMotion: false, mode: 'live', view: 'loser' }).settleAfter).toBe(VEIL_AT + QUIET_SETTLE - 300)
    expect(planMoment({ end: { kind: 'aborted', finalPly: 0 }, runningPly: 0, plyAt: 0, now: 0, reducedMotion: false, mode: 'live' }).settleAfter).toBe(VEIL_AT + 1500)
  })
  it('plays the short version once in review on a single forward step', () => {
    const p = planMoment({ end: mate, runningPly: 19, plyAt: 0, now: 0, reducedMotion: false, mode: 'review' })
    expect(p).toEqual({ phase: 'playing', variant: 'short', baseDelay: VEIL_AT, settleAfter: SHORT_SETTLE })
    expect(planMoment({ end: mate, runningPly: 19, plyAt: 0, now: 0, reducedMotion: false, mode: 'review', shortPlayed: true }).phase).toBe('settled')
  })
  it('quiet endings: stalemate after the move, resign / timeout on the same ply', () => {
    const st = planMoment({ end: { kind: 'stalemate', finalPly: 9 }, runningPly: 8, plyAt: 0, now: 0, reducedMotion: false, mode: 'live' })
    expect(st).toEqual({ phase: 'playing', variant: 'quiet', baseDelay: VEIL_AT, settleAfter: VEIL_AT + QUIET_SETTLE })
    const rs = planMoment({ end: { kind: 'resign', finalPly: 9 }, runningPly: 9, plyAt: 0, now: 60000, reducedMotion: false, mode: 'live' })
    expect(rs).toEqual({ phase: 'playing', variant: 'quiet', baseDelay: 0, settleAfter: QUIET_SETTLE })
    expect(planMoment({ end: { kind: 'timeout', finalPly: 9 }, runningPly: null, plyAt: 0, now: 0, reducedMotion: false, mode: 'live' }).phase).toBe('settled')
  })
})
