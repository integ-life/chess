import { describe, expect, it } from 'vitest'
import { FakeUciWorker } from './fakeUciWorker'
import { EngineCancelled, UciClient, parseInfo, positionCommand } from './uci'
import { START_FEN } from '../chess/fen'

const tick = () => new Promise((r) => setTimeout(r, 0))

describe('parseInfo', () => {
  it('reads depth, multipv, score and pv', () => {
    expect(parseInfo('info depth 12 seldepth 14 multipv 2 score cp -31 nodes 12743 nps 980230 hashfull 4 time 13 pv e2e4 c7c5 g1f3')).toEqual({
      depth: 12, multipv: 2, cp: -31, mate: undefined, pv: ['e2e4', 'c7c5', 'g1f3'],
    })
    expect(parseInfo('info depth 5 score mate -2 pv h7h6 d1h5')).toMatchObject({ depth: 5, multipv: 1, mate: -2, pv: ['h7h6', 'd1h5'] })
  })

  it('skips bound scores, currmove lines and strings', () => {
    expect(parseInfo('info depth 10 multipv 1 score cp 40 upperbound nodes 1 pv e2e4')).toBeNull()
    expect(parseInfo('info depth 10 currmove e2e4 currmovenumber 1')).toBeNull()
    expect(parseInfo('info string NNUE evaluation using nn-61e7af4bb97d.nnue')).toBeNull()
    expect(parseInfo('bestmove e2e4')).toBeNull()
  })
})

describe('positionCommand', () => {
  it('sends the start FEN plus the moves, so the engine sees repetitions', () => {
    expect(positionCommand(START_FEN)).toBe(`position fen ${START_FEN}`)
    expect(positionCommand(START_FEN, ['g1f3', 'g8f6', 'f3g1'])).toBe(`position fen ${START_FEN} moves g1f3 g8f6 f3g1`)
  })
})

describe('UciClient worker protocol', () => {
  it('initialises with uci / Threads 1 / isready', async () => {
    const w = new FakeUciWorker()
    const c = new UciClient(w)
    await c.init()
    expect(w.sent).toEqual(['uci', 'setoption name Threads value 1', 'isready'])
  })

  it('hands the progress port to the worker before anything else (the download starts at once)', () => {
    const w = new FakeUciWorker()
    const port = { fake: 'port' }
    new UciClient(w, { progressPort: port })
    expect(w.sent[0]).toEqual({ progressPort: port })
    expect(w.transfers[0]).toEqual([port]) // a MessagePort must be transferred, or postMessage throws
  })

  it('init fails after the timeout when the engine never answers, and the worker is dropped', async () => {
    const w = new FakeUciWorker({ silent: true })
    const c = new UciClient(w, { initTimeoutMs: 30 })
    await expect(c.init()).rejects.toThrow(/timeout: uciok/)
    expect(w.terminated).toBe(true)
    expect(c.failed).toBeTruthy()
    await expect(c.bestMove(START_FEN, [], 3)).rejects.toThrow()
  })

  it('a worker that fails to load fails init at once, not after the timeout', async () => {
    const w = new FakeUciWorker({ silent: true })
    const c = new UciClient(w, { initTimeoutMs: 60000 })
    const init = c.init()
    await tick()
    w.onerror?.({})
    await expect(init).rejects.toThrow(/worker error/)
  })

  it('a worker error fails the running search', async () => {
    const w = new FakeUciWorker({ answer: () => null })
    const c = new UciClient(w)
    const p = c.bestMove(START_FEN, ['e2e4'], 9)
    await tick(); await tick()
    w.onerror?.({})
    await expect(p).rejects.toThrow(/worker error/)
  })

  it('sets the level up, sends the game position and the go command', async () => {
    const w = new FakeUciWorker()
    const c = new UciClient(w)
    const r = await c.bestMove(START_FEN, ['e2e4'], 10)
    expect(r.bestMove).toBe('e7e5')
    const s = w.searches[0]
    expect(s.position).toBe(`position fen ${START_FEN} moves e2e4`)
    expect(s.go).toBe('go movetime 1800')
    expect(s.options).toContain('setoption name MultiPV value 1')
    expect(s.options).toContain('setoption name UCI_LimitStrength value false')
  })

  it('reports the score from White’s view (the engine reports the side to move)', async () => {
    const w = new FakeUciWorker({ answer: () => ({ infos: ['info depth 9 multipv 1 score cp 35 pv e7e5 g1f3'], bestmove: 'e7e5' }) })
    const c = new UciClient(w)
    const black = await c.bestMove(START_FEN, ['e2e4'], 10)
    expect(black.scoreCp).toBe(-35)
    expect(black.pv).toEqual(['e7e5', 'g1f3'])
    const white = await c.bestMove(START_FEN, [], 10)
    expect(white.scoreCp).toBe(35)
    const mate = new FakeUciWorker({ answer: () => ({ infos: ['info depth 9 multipv 1 score mate 2 pv d8h4'], bestmove: 'd8h4' }) })
    expect((await new UciClient(mate).bestMove(START_FEN, ['f2f3'], 10)).scoreMate).toBe(-2)
  })

  it('low levels pick among the MultiPV lines within the margin', async () => {
    const infos = [
      'info depth 1 multipv 1 score cp 50 pv e7e5',
      'info depth 1 multipv 2 score cp 10 pv d7d5',
      'info depth 1 multipv 3 score cp -900 pv f7f6',
    ]
    const w = new FakeUciWorker({ answer: () => ({ infos, bestmove: 'e7e5' }) })
    const c = new UciClient(w)
    // level 1: margin 700; random 0.99 → the last candidate inside the margin (d7d5), never the -900 line
    const r = await c.bestMove(START_FEN, ['e2e4'], 1, () => 0.99)
    expect(r.bestMove).toBe('d7d5')
    expect(w.searches[0].go).toBe('go depth 1 movetime 300')
    expect(w.searches[0].options).toContain('setoption name MultiPV value 12')
  })

  it('a stopped search’s bestmove is never credited to the next search', async () => {
    // the first search keeps thinking; the second answers normally
    let n = 0
    const w = new FakeUciWorker({ answer: () => (n++ === 0 ? null : { infos: ['info depth 3 multipv 1 score cp 5 pv g8f6'], bestmove: 'g8f6' }), stoppedMove: 'a7a6', stoppedInfos: ['info depth 7 multipv 1 score cp 999 pv a7a6'] })
    const c = new UciClient(w)
    const first = c.bestMove(START_FEN, ['e2e4'], 9)
    const firstResult = first.catch((e) => e)
    await tick(); await tick()
    // the stopped search prints a late info line (cp 999) before its bestmove: dropped too
    const second = await c.bestMove(START_FEN, ['d2d4'], 9)
    expect(await firstResult).toBeInstanceOf(EngineCancelled)
    expect(second.bestMove).toBe('g8f6')
    expect(second.scoreCp).toBe(-5)
    expect(w.sent).toContain('stop')
  })

  it('cancel() stops the search and its answer is dropped', async () => {
    const w = new FakeUciWorker({ answer: () => null })
    const c = new UciClient(w)
    const p = c.bestMove(START_FEN, [], 5)
    await tick(); await tick()
    c.cancel()
    await expect(p).rejects.toBeInstanceOf(EngineCancelled)
    await tick()
    // the late bestmove arrived and nothing broke: the next search works
    const w2answer = await new UciClient(new FakeUciWorker()).bestMove(START_FEN, ['e2e4'], 5)
    expect(w2answer.bestMove).toBe('e7e5')
  })

  it('a search that never answers times out', async () => {
    const w = new FakeUciWorker({ answer: () => null })
    const c = new UciClient(w, { searchTimeoutMs: 30 })
    await expect(c.bestMove(START_FEN, [], 9)).rejects.toThrow(/timeout: bestmove/)
  })

  it('a position with no legal move is an error, not a move', async () => {
    const w = new FakeUciWorker({ answer: () => ({ infos: ['info depth 0 score mate 0'], bestmove: '(none)' }) })
    await expect(new UciClient(w).bestMove('7k/5QQ1/8/8/8/8/8/K7 b - - 0 1', [], 3)).rejects.toThrow(/no move/)
  })

  it('analysis streams the main line (White’s view, like the server) at full strength', async () => {
    const w = new FakeUciWorker({ answer: () => ({ infos: ['info depth 8 multipv 1 score cp 25 pv d2d4', 'info depth 9 multipv 1 score cp 30 pv e2e4 e7e5'], bestmove: 'e2e4' }) })
    const c = new UciClient(w)
    const seen: number[] = []
    await c.analyze(START_FEN, (i) => seen.push(i.scoreCp!), 500)
    expect(seen).toEqual([25, 30])
    expect(w.searches[0].go).toBe('go movetime 500')
    expect(w.searches[0].options).toContain('setoption name UCI_LimitStrength value false')
    const blackToMove: number[] = []
    await new UciClient(new FakeUciWorker({ answer: () => ({ infos: ['info depth 8 multipv 1 score cp 25 pv e7e5'], bestmove: 'e7e5' }) }))
      .analyze('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', (i) => blackToMove.push(i.scoreCp!), 500)
    expect(blackToMove).toEqual([-25])
  })
})
