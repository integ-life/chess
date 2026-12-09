import { describe, expect, it } from 'vitest'
import { fromFEN } from '../chess/fen'
import { resolveGameEnd } from '../chess/gameEnd'
import { MATE_PATTERNS } from '../chess/matePatterns'
import { moveFromICCS } from '../chess/notation'
import { languages } from '../i18n'
import { playMessages } from '../playI18n'
import { endCopy, endStatusLine, patternText, scoreFor, scoresheetMove } from './endCopy'

const en = playMessages.en
const zh = playMessages['zh-CN']
const end = (kind: Parameters<typeof resolveGameEnd>[0], turn: 'r' | 'b', viewer: 'r' | 'b' | null, match: Parameters<typeof resolveGameEnd>[4] = null) =>
  resolveGameEnd(kind, turn, 10, null, match, viewer)!

describe('endCopy', () => {
  it('checkmate: distinct winner, loser and neutral views; the real result, never flipped', () => {
    const pattern = patternText(MATE_PATTERNS.scholars, 'en')
    const w = endCopy(end('checkmate', 'b', 'r'), en, { finalTurn: 'b', moveLine: '4. Qxf7#', pattern })
    expect(w).toMatchObject({ headline: 'Checkmate. You win.', sub: '4. Qxf7#', score: '1–0', tone: 'win', quip: 'Four moves. Everyone falls for it once.' })
    const l = endCopy(end('checkmate', 'b', 'b'), en, { finalTurn: 'b', moveLine: '4. Qxf7#', pattern })
    expect(l).toMatchObject({ headline: 'Checkmate.', score: '1–0', tone: 'loss', quip: 'Everyone falls for it once. That was yours.' })
    const n = endCopy(end('checkmate', 'r', null), zh, { finalTurn: 'r', moveLine: '2… Qh4#' })
    expect(n).toMatchObject({ headline: '将死 · 黑方胜', score: '0–1', tone: 'win', quip: '' })
  })
  it('stalemate is a draw with no winner, even when the server says 1-0', () => {
    const c = endCopy(end('stalemate', 'b', 'r', { status: 'finished', result: '1-0', resultReason: 'stalemate' }), en, { finalTurn: 'b' })
    expect(c).toMatchObject({ headline: 'Stalemate. Draw.', sub: 'Black is not in check and has no legal move', score: '½–½', tone: 'draw' })
    expect(c.headline).not.toMatch(/Checkmate|win/i)
  })
  it('resign and timeout never say checkmate', () => {
    const m = { status: 'finished', result: '0-1', resultReason: 'resign' }
    expect(endCopy(end('ongoing', 'r', 'b', m), en, { finalTurn: 'r', moveLine: '14… Nd5' })).toMatchObject({ headline: 'Your opponent resigned. You win.', sub: 'after 14… Nd5', score: '0–1' })
    expect(endCopy(end('ongoing', 'r', 'r', m), en, { finalTurn: 'r' }).headline).toBe('You resigned')
    expect(endCopy(end('ongoing', 'r', null, m), en, { finalTurn: 'r', moveLine: '14… Nd5' })).toMatchObject({ headline: 'White resigned', sub: 'Black wins · after 14… Nd5' })
    const t = { status: 'finished', result: '1-0', resultReason: 'timeout' }
    expect(endCopy(end('ongoing', 'b', null, t), en, { finalTurn: 'b' }).headline).toBe("Black's flag fell")
    expect(endCopy(end('ongoing', 'b', 'b', t), en, { finalTurn: 'b' }).headline).toBe('You ran out of time')
    expect(endStatusLine(end('ongoing', 'b', null, t), zh)).toBe('黑方超时 · 白方胜')
  })
  it('agreed draws and unknown ends', () => {
    expect(endCopy(end('ongoing', 'r', 'r', { status: 'finished', result: '1/2-1/2', resultReason: 'draw-agreement' }), en, { finalTurn: 'r' })).toMatchObject({ headline: 'Draw agreed', score: '½–½' })
    const u = endCopy(end('ongoing', 'r', 'r', { status: 'finished', result: '1-0', resultReason: 'mystery' }), en, { finalTurn: 'r' })
    expect(u).toMatchObject({ headline: 'Game over', score: '' })
    expect(scoreFor(end('ongoing', 'r', 'r', { status: 'finished', result: '1-0', resultReason: 'mystery' }))).toBe('')
  })
  it('automatic draws: grey ½–½ with the reason named, in every view', () => {
    const cases = [
      ['threefold', 'Draw by threefold repetition', 'The same position came up a third time', '三次重复局面，和棋'],
      ['fifty-move', 'Draw by the fifty-move rule', 'Fifty moves by each side without a capture or a pawn move', '五十回合规则，和棋'],
      ['insufficient-material', 'Draw: insufficient material', 'Neither side has enough pieces left to checkmate', '子力不足，和棋'],
    ] as const
    for (const [kind, headline, sub, zhHeadline] of cases) {
      for (const viewer of ['r', 'b', null] as const) {
        expect(endCopy(end(kind, 'r', viewer), en, { finalTurn: 'r', moveLine: '40. Nf3' })).toMatchObject({ headline, sub, score: '½–½', tone: 'draw', quip: '' })
      }
      expect(endCopy(end(kind, 'b', 'r'), zh, { finalTurn: 'b' }).headline).toBe(zhHeadline)
      expect(endStatusLine(end(kind, 'b', null), en)).toBe(headline)
    }
  })
  it('an aborted online game shows no score and says why', () => {
    const a = endCopy(end('ongoing', 'r', 'b', { status: 'finished', result: '*', resultReason: 'aborted' }), en, { finalTurn: 'r' })
    expect(a).toMatchObject({ headline: 'Game aborted', score: '', tone: 'draw' })
    expect(a.sub).toMatch(/two minutes/)
  })
  it('writes the scoresheet move in SAN with the move number', () => {
    const pos = fromFEN('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4')
    expect(scoresheetMove(pos, moveFromICCS('h5f7'), 7)).toBe('4. Qxf7#')
    const fool = fromFEN('rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2')
    expect(scoresheetMove(fool, moveFromICCS('d8h4'), 4)).toBe('2… Qh4#')
  })
})

describe('playI18n end keys', () => {
  it('every locale has every key, and placeholders survive translation', () => {
    const keys = Object.keys(en) as (keyof typeof en)[]
    for (const { code } of languages) {
      for (const k of keys) {
        const v = playMessages[code][k]
        expect(typeof v, `${code}.${k}`).toBe('string')
        if (k === 'toMove') continue
        expect(v.length, `${code}.${k}`).toBeGreaterThan(0)
        for (const ph of en[k].match(/\{\w+\}/g) ?? []) expect(v, `${code}.${k} keeps ${ph}`).toContain(ph)
      }
    }
  })
})
