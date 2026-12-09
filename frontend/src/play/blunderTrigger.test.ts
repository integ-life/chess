import { describe, expect, it } from 'vitest'
import { blunderWarningActive, shouldCheckMove } from './blunderTrigger'
import { blunderCopy } from './blunderCopy'
import { readBlunderWarningEnabled } from '../stores/blunderWarningStore'
import { moveFromICCS } from '../chess/notation'

describe('when the blunder check runs', () => {
  const at = (gameKey: string, length: number) => ({ gameKey, length })
  it('runs only for one new move by a human in the same game', () => {
    expect(shouldCheckMove(at('local-1', 4), at('local-1', 5), 'r', ['r'])).toBe(true)
    expect(shouldCheckMove(at('local-1', 4), at('local-1', 5), 'b', ['r', 'b'])).toBe(true)
  })
  it('skips the computer move, page load, a new or resumed game, undo and multi-move jumps', () => {
    expect(shouldCheckMove(at('local-1', 5), at('local-1', 6), 'b', ['r'])).toBe(false)
    expect(shouldCheckMove(null, at('local-1', 6), 'r', ['r'])).toBe(false)
    expect(shouldCheckMove(at('local-1', 0), at('local-2', 1), 'r', ['r'])).toBe(false)
    expect(shouldCheckMove(at('local-1', 6), at('local-1', 5), 'r', ['r'])).toBe(false)
    expect(shouldCheckMove(at('local-1', 0), at('local-1', 12), 'r', ['r'])).toBe(false)
  })
})

describe('blunder warning copy and setting', () => {
  const reply = moveFromICCS('d6e5')
  it('writes English and zh-CN messages', () => {
    expect(blunderCopy('en').message({ kind: 'mate', reply }, 'Qh2#', 'b')).toBe('Careful: this lets Black mate in one (Qh2#)')
    expect(blunderCopy('en').message({ kind: 'hang', reply, piece: 'h' }, 'dxe5', 'b')).toBe('Careful: Black can take your knight with dxe5')
    expect(blunderCopy('zh-CN').message({ kind: 'hang', reply, piece: 'a' }, 'dxe5', 'b')).toBe('这步之后对方可以 dxe5 吃掉你的后')
    expect(blunderCopy('de').undo).toBe('Undo')
  })
  it('is on by default and remembers "off"', () => {
    expect(readBlunderWarningEnabled(null)).toBe(true)
    expect(readBlunderWarningEnabled({ getItem: () => 'off' })).toBe(false)
  })
})

describe('when the blunder warning bar may show', () => {
  it('only during a local game that is still going', () => {
    expect(blunderWarningActive({ online: false, preview: false, gameOver: false })).toBe(true)
  })
  it('hides as soon as the game ends (never over the loss scene or the result card)', () => {
    expect(blunderWarningActive({ online: false, preview: false, gameOver: true })).toBe(false)
  })
  it('never in online / rated games or the setup preview', () => {
    expect(blunderWarningActive({ online: true, preview: false, gameOver: false })).toBe(false)
    expect(blunderWarningActive({ online: false, preview: true, gameOver: false })).toBe(false)
  })
})
