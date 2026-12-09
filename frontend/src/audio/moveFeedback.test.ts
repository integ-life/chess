import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove } from '../chess/movegen'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import type { Move, Position } from '../chess/types'
import { slideDuration } from '../components/board/geometry'
import { SECOND_PLY_GAP_MS, isCapture, planMoveCues } from './moveFeedback'
import { leadingSilence, pickVariant, soundPreferenceOn } from './sfx'
import { CUES } from './cues'

function line(fen: string, uci: string[]): { positions: Position[]; moves: Move[] } {
  const positions = [fromFEN(fen)]
  const moves = uci.map(moveFromICCS)
  for (const m of moves) positions.push(applyMove(positions[positions.length - 1], m))
  return { positions, moves }
}

const keys = (moves: Move[]) => moves.map(moveToICCS)

describe('planMoveCues', () => {
  it('a quiet move sounds when the slide lands, with a short haptic', () => {
    const { positions, moves } = line(START_FEN, ['e2e4'])
    expect(planMoveCues([], positions, moves, moveToICCS, true)).toEqual([
      { cue: 'move', delayMs: slideDuration(moves[0].from, moves[0].to) - 40, haptic: 'move' },
    ])
  })

  it('a capture (and en passant) uses the capture sound and the longer haptic', () => {
    const { positions, moves } = line(START_FEN, ['e2e4', 'd7d5', 'e4d5'])
    const cues = planMoveCues(keys(moves.slice(0, 2)), positions, moves, moveToICCS, true)
    expect(cues.map((c) => [c.cue, c.haptic])).toEqual([['capture', 'capture']])
    const ep = line(START_FEN, ['e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6'])
    expect(isCapture(ep.positions[4], ep.moves[4])).toBe(true)
  })

  it('a check adds the bell at the check flash and only the double-pulse haptic', () => {
    const { positions, moves } = line(START_FEN, ['e2e4', 'f7f6', 'd1h5'])
    const slide = slideDuration(moves[2].from, moves[2].to)
    expect(planMoveCues(keys(moves.slice(0, 2)), positions, moves, moveToICCS, true)).toEqual([
      { cue: 'move', delayMs: slide - 40, haptic: undefined },
      { cue: 'check', delayMs: slide + 40, haptic: 'check' },
    ])
  })

  it('without the slide (reduced motion) the move plays at once', () => {
    const { positions, moves } = line(START_FEN, ['e2e4'])
    expect(planMoveCues([], positions, moves, moveToICCS, false)[0].delayMs).toBe(0)
  })

  it('your move and the reply arriving together both sound, one after the other', () => {
    const { positions, moves } = line(START_FEN, ['e2e4', 'e7e5'])
    expect(planMoveCues([], positions, moves, moveToICCS, true).map((c) => [c.cue, c.delayMs])).toEqual([['move', 0], ['move', SECOND_PLY_GAP_MS]])
  })

  it('stays silent for polls, undo, resyncs and a different line', () => {
    const { positions, moves } = line(START_FEN, ['e2e4', 'e7e5', 'g1f3'])
    expect(planMoveCues(keys(moves), positions, moves, moveToICCS, true)).toEqual([])
    expect(planMoveCues(keys(moves), positions.slice(0, 3), moves.slice(0, 2), moveToICCS, true)).toEqual([])
    expect(planMoveCues([], positions, moves, moveToICCS, true)).toEqual([])
    expect(planMoveCues(['d2d4'], positions.slice(0, 2), moves.slice(0, 1), moveToICCS, true)).toEqual([])
  })
})

describe('sfx helpers', () => {
  it('sound is on unless switched off', () => {
    expect(soundPreferenceOn(null)).toBe(true)
    expect(soundPreferenceOn('on')).toBe(true)
    expect(soundPreferenceOn('off')).toBe(false)
  })

  it('never repeats the previous variant when there is a choice', () => {
    for (let last = 0; last < 3; last++) {
      for (const r of [0, 0.34, 0.67, 0.99]) {
        const v = pickVariant(3, last, () => r)
        expect(v).not.toBe(last)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThan(3)
      }
    }
    expect(pickVariant(1, 0)).toBe(0)
  })

  it('skips leading silence but keeps 1 ms of pre-roll', () => {
    const samples = new Float32Array(2000)
    samples[1000] = 0.5
    expect(leadingSilence(samples, 48000)).toBeCloseTo((1000 - 48) / 48000, 6)
    expect(leadingSilence(new Float32Array(10), 48000)).toBe(0)
  })

  it('every cue has an ogg and an mp3 file per variant, with 2-3 takes for move sounds', () => {
    for (const [name, def] of Object.entries(CUES)) {
      expect(def.variants.length, name).toBeGreaterThan(0)
      for (const v of def.variants) {
        expect(v.ogg, name).toMatch(/\.ogg/)
        expect(v.mp3, name).toMatch(/\.mp3/)
      }
    }
    expect(CUES.move.variants.length).toBeGreaterThanOrEqual(2)
    expect(CUES.capture.variants.length).toBeGreaterThanOrEqual(2)
  })
})
