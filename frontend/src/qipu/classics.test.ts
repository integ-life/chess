// Every Library game and learning line is replayed through the app's own move generator, along the same
// path the UI uses (getPublicQipu → qipuToVariationTree), and checked for result, mate, ECO and notes.
import { describe, expect, it } from 'vitest'
import { START_FEN, fromFEN } from '../chess/fen'
import { applyMove, gameStatus } from '../chess/movegen'
import { moveFromICCS } from '../chess/notation'
import { moveToSAN } from '../chess/san'
import { languages, type Locale } from '../i18n'
import { libraryMessages } from '../libraryI18n'
import bookJson from '../opening/eco/eco-book.json'
import { buildOpeningBook, type EcoBookData } from '../opening/eco/matcher'
import { OPENING_FAMILIES } from '../opening/eco/families'
import { traceOpening } from '../opening/book'
import type { VariationNode } from '../stores/exploreStore'
import { classicGames } from './classics'
import { qipuToVariationTree } from './format'
import { CLASSIC_PREFIX, STUDY_PREFIX, anchorPly, classicMoves, getPublicQipu, libraryRecordIds } from './publicQipu'
import { libraryStudies } from './studies'

const book = buildOpeningBook(bookJson as unknown as EcoBookData, OPENING_FAMILIES)
const CJK = /[㐀-鿿]/

function mainline(root: VariationNode): VariationNode[] {
  const out: VariationNode[] = []
  let node = root
  while (node.children.length) { node = node.children[0]; out.push(node) }
  return out
}

describe('Library classic games', () => {
  it('ships a real collection with unique ids, all played and published by 1930', () => {
    expect(classicGames.length).toBeGreaterThanOrEqual(30)
    expect(new Set(classicGames.map((g) => g.id)).size).toBe(classicGames.length)
    for (const g of classicGames) expect(g.year, g.id).toBeLessThanOrEqual(1930)
  })

  for (const game of classicGames) {
    it(`${game.id} replays legally and matches its result, ECO and notes`, () => {
      const record = getPublicQipu(`${CLASSIC_PREFIX}${game.id}`, 'en')!
      const tree = qipuToVariationTree(record)
      const nodes = mainline(tree.root)
      const san = classicMoves(game)
      expect(nodes).toHaveLength(san.length)

      let pos = fromFEN(START_FEN)
      const played = []
      for (const [i, node] of nodes.entries()) {
        const move = moveFromICCS(node.move!)
        // canonical SAN, including + and #, must equal the stored score
        expect(moveToSAN(pos, move), `${game.id} ply ${i + 1}`).toBe(san[i])
        played.push(move)
        pos = applyMove(pos, move)
      }

      const status = gameStatus(pos)
      if (san[san.length - 1].endsWith('#')) {
        expect(status).toBe('checkmate')
        // the side that delivered mate won
        expect(game.result).toBe(pos.turn === 'b' ? '1-0' : '0-1')
      } else {
        expect(status).toBe('ongoing')
      }

      const trace = traceOpening(START_FEN, played, book)!
      expect(trace.plies[trace.plies.length - 1].opening?.code, `${game.id} ECO`).toBe(game.eco)

      expect(game.notes.length).toBeGreaterThan(0)
      for (const note of game.notes) {
        const { ply, san: noted } = anchorPly(note.at)
        expect(san[ply - 1], `${game.id} note ${note.at}`).toBe(noted)
        expect(nodes[ply - 1].note).toBe(note.en)
        expect(note.zh && CJK.test(note.zh)).toBe(true)
      }
      expect(game.summary.zh && CJK.test(game.summary.zh)).toBe(true)
      expect(game.sources.length).toBeGreaterThan(0)
      expect(tree.root.note).toContain(game.summary.en)
    })
  }

  it('uses the Chinese text in zh-CN and English elsewhere', () => {
    const game = classicGames[0]
    expect(getPublicQipu(`${CLASSIC_PREFIX}${game.id}`, 'zh-CN')!.summary).toBe(game.summary.zh)
    expect(getPublicQipu(`${CLASSIC_PREFIX}${game.id}`, 'de')!.summary).toBe(game.summary.en)
  })

  it('records Lasker–Thomas 1912 ending with 18.Kd2#, the move in the earliest sources', () => {
    const game = classicGames.find((g) => g.id === 'lasker-thomas-1912')!
    expect(classicMoves(game).at(-1)).toBe('Kd2#')
    expect(game.sources.join(' ')).toMatch(/Winter/)
    expect(game.sources.join(' ')).toMatch(/Chess Life, June 1962/)
  })
})

describe('Library learning lines', () => {
  for (const study of libraryStudies) {
    it(`${study.id} replays with a note on every move, a branch and the right ECO`, () => {
      for (const locale of ['en', 'zh-CN'] as Locale[]) {
        const tree = qipuToVariationTree(getPublicQipu(`${STUDY_PREFIX}${study.id}`, locale)!)
        const nodes = mainline(tree.root)
        expect(nodes).toHaveLength(study.line.length)
        expect(nodes.every((n) => n.note.length >= 6)).toBe(true)
        const branches = nodes.filter((n) => n.children.length > 1)
        expect(branches.length).toBeGreaterThan(0)
        let pos = fromFEN(START_FEN)
        const played = nodes.map((n) => { const m = moveFromICCS(n.move!); pos = applyMove(pos, m); return m })
        const trace = traceOpening(START_FEN, played, book)!
        expect(trace.plies.at(-1)!.opening?.code).toBe(study.eco)
        if (locale === 'zh-CN') expect(CJK.test(nodes[0].note)).toBe(true)
      }
    })
  }
})

describe('Library ids and strings', () => {
  it('resolves every Library id and nothing unknown', () => {
    for (const id of libraryRecordIds) expect(getPublicQipu(id), id).toBeDefined()
    expect(getPublicQipu('classic-no-such-game')).toBeUndefined()
    expect(getPublicQipu('canonical-0b47987beafadc3b')).toBeUndefined()
  })

  it('has every Library string in every interface locale, with no xiangqi wording', () => {
    const keys = Object.keys(libraryMessages.en)
    for (const { code } of languages) {
      const text = libraryMessages[code]
      expect(Object.keys(text).sort()).toEqual([...keys].sort())
      for (const value of Object.values(text)) {
        expect(value.trim().length).toBeGreaterThan(0)
        expect(value.replaceAll('国际象棋', '')).not.toMatch(/象棋|xiangqi|Chinese chess|ICCS|Pikafish/i)
      }
      if (code !== 'zh-CN' && code !== 'ja' && code !== 'ko') expect(CJK.test(Object.values(text).join(' '))).toBe(false)
    }
  })
})

describe('Analysis opening chip for a Library game', () => {
  it('follows the selected node: in book early, out of book later, localized', async () => {
    const { chipForNode } = await import('./exploreChip')
    const tree = qipuToVariationTree(getPublicQipu(`${CLASSIC_PREFIX}opera-1858`)!)
    const nodes = mainline(tree.root)
    expect(chipForNode(tree, tree.root.id, book, 'en')).toBeNull()
    const early = chipForNode(tree, nodes[3].id, book, 'en')!
    expect(early.inBook).toBe(true)
    expect(early.code).toBe('C41')
    const late = chipForNode(tree, nodes[32].id, book, 'en')!
    expect(late.inBook).toBe(false)
    expect(late.name).toBe('Philidor Defense')
    expect(late.exitMove).toBeGreaterThan(0)
    expect(chipForNode(tree, nodes[32].id, book, 'zh-CN')!.name).toMatch(CJK)
  })
})
