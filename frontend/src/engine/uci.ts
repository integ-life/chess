// UCI client for the on-device engine, 2026-12-09. Speaks to Stockfish.js over a Worker-like port
// (postMessage of UCI text, one line per message event). Pure enough to unit-test with a fake worker.
//
// Protocol rules this client keeps:
// - one search at a time; a new search (or cancel) sends `stop` to the running one, and the `bestmove`
//   that the stopped search still prints is dropped, never credited to the next `go`;
// - every search starts with `position fen <initial> moves …` so the engine sees repetitions;
// - `uci`/`readyok` must arrive within `initTimeoutMs`, otherwise init fails (the caller falls back).
import { goCommand, levelOptions, levelSettings, pickLine, type LevelSettings, type UciInfo } from './levels'

export interface WorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void
  terminate(): void
  onmessage: ((ev: { data: unknown }) => void) | null
  onerror: ((ev: unknown) => void) | null
}

export interface EngineProgress {
  loaded: number
  total: number
  percent: number
}

export interface UciClientOptions {
  initTimeoutMs?: number
  /** a search that has not answered after this long is abandoned (engine stuck) */
  searchTimeoutMs?: number
  /** a MessagePort to post into the worker for download progress (Stockfish.js `progressPort`) */
  progressPort?: unknown
}

export interface MoveResult {
  bestMove: string
  /** White's view, like the server's /engine/move */
  scoreCp?: number
  scoreMate?: number
  pv: string[]
  level: number
}

export interface AnalysisInfo {
  depth: number
  /** White's view, like the server's /engine/analyze stream (backend/internal/api/engine.go) */
  scoreCp?: number
  scoreMate?: number
  pv: string[]
}

/** Parse one `info` line; null for anything that is not a scored PV line (bounds, currmove, strings). */
export function parseInfo(line: string): UciInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null
  if (/ (upperbound|lowerbound) /.test(line)) return null
  const t = line.split(/\s+/)
  let depth = -1
  let multipv = 1
  let cp: number | undefined
  let mate: number | undefined
  let pv: string[] = []
  for (let i = 1; i < t.length; i++) {
    switch (t[i]) {
      case 'depth': depth = Number(t[++i]); break
      case 'multipv': multipv = Number(t[++i]); break
      case 'score':
        if (t[i + 1] === 'cp') cp = Number(t[i + 2])
        else if (t[i + 1] === 'mate') mate = Number(t[i + 2])
        i += 2
        break
      case 'pv': pv = t.slice(i + 1); i = t.length; break
    }
  }
  if (depth < 0 || !Number.isFinite(depth) || (cp === undefined && mate === undefined)) return null
  return { depth, multipv, cp, mate, pv }
}

/** `position` command for a game: the start FEN plus the moves since, so repetitions are known. */
export function positionCommand(initialFen: string, moves: readonly string[] = []): string {
  return `position fen ${initialFen}${moves.length ? ` moves ${moves.join(' ')}` : ''}`
}

/** Side to move after `moves` from `initialFen`. */
function whiteToMove(initialFen: string, plies: number): boolean {
  const white = initialFen.trim().split(/\s+/)[1] !== 'b'
  return plies % 2 === 0 ? white : !white
}

interface Search {
  id: number
  cancelled: boolean
  lines: Map<number, UciInfo>
  onInfo?: (info: UciInfo) => void
  resolve: (r: { bestmove: string; lines: Map<number, UciInfo> }) => void
  reject: (err: Error) => void
  timer?: ReturnType<typeof setTimeout>
}

export class EngineCancelled extends Error {
  constructor() {
    super('engine search cancelled')
    this.name = 'EngineCancelled'
  }
}

export class UciClient {
  private worker: WorkerLike
  private ready: Promise<void> | null = null
  /** searches that sent `go` and still owe a `bestmove`, oldest first */
  private pending: Search[] = []
  private nextId = 1
  private waiters: Array<{ match: (line: string) => boolean; done: () => void; fail: (err: Error) => void }> = []
  private dead: Error | null = null
  private opts: Required<Omit<UciClientOptions, 'progressPort'>>

  constructor(worker: WorkerLike, opts: UciClientOptions = {}) {
    this.worker = worker
    this.opts = { initTimeoutMs: opts.initTimeoutMs ?? 20000, searchTimeoutMs: opts.searchTimeoutMs ?? 15000 }
    worker.onmessage = (ev) => this.onLine(typeof ev.data === 'string' ? ev.data : '')
    worker.onerror = () => this.fail(new Error('engine worker error'))
    // the WASM download starts as soon as the worker script runs: hand over the progress port at once
    // (a MessagePort has to be transferred, not copied)
    if (opts.progressPort) worker.postMessage({ progressPort: opts.progressPort }, [opts.progressPort as Transferable])
  }

  get failed(): Error | null {
    return this.dead
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd)
  }

  private waitFor(match: (line: string) => boolean, timeoutMs: number, what: string): Promise<void> {
    if (this.dead) return Promise.reject(this.dead)
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiters = this.waiters.filter((w) => w !== waiter)
        reject(new Error(`engine timeout: ${what}`))
      }, timeoutMs)
      const waiter = {
        match,
        done: () => {
          clearTimeout(timer)
          resolve()
        },
        fail: (err: Error) => {
          clearTimeout(timer)
          reject(err)
        },
      }
      this.waiters.push(waiter)
    })
  }

  private onLine(raw: string) {
    for (const line of raw.split('\n')) {
      if (!line) continue
      const w = this.waiters.find((x) => x.match(line))
      if (w) {
        this.waiters = this.waiters.filter((x) => x !== w)
        w.done()
      }
      if (line.startsWith('bestmove')) {
        const s = this.pending.shift()
        if (!s) continue
        if (s.timer) clearTimeout(s.timer)
        if (s.cancelled) continue // the answer of a stopped search: dropped
        s.resolve({ bestmove: line.split(/\s+/)[1] ?? '(none)', lines: s.lines })
        continue
      }
      const info = parseInfo(line)
      if (info) {
        // the engine runs searches in order: an info line belongs to the oldest search still owed a bestmove
        // (a stopped one prints its last lines before its bestmove; those are dropped)
        const s = this.pending[0]
        if (s && !s.cancelled) {
          s.lines.set(info.multipv, info)
          s.onInfo?.(info)
        }
      }
    }
  }

  private fail(err: Error) {
    if (this.dead) return
    this.dead = err
    for (const s of this.pending) {
      if (s.timer) clearTimeout(s.timer)
      if (!s.cancelled) s.reject(err)
    }
    this.pending = []
    // init waiting for uciok / readyok fails at once (a worker that cannot load must not wait for the timeout)
    const waiters = this.waiters
    this.waiters = []
    for (const w of waiters) w.fail(err)
    try {
      this.worker.terminate()
    } catch {
      // already gone
    }
  }

  /** `uci` → `uciok`, Threads 1, `isready` → `readyok`. Rejects on timeout (and the client is dead). */
  init(): Promise<void> {
    if (!this.ready) {
      this.ready = (async () => {
        try {
          const uciok = this.waitFor((l) => l === 'uciok', this.opts.initTimeoutMs, 'uciok')
          this.send('uci')
          await uciok
          this.send('setoption name Threads value 1')
          await this.isReady(this.opts.initTimeoutMs)
        } catch (err) {
          this.fail(err instanceof Error ? err : new Error(String(err)))
          throw err
        }
      })()
    }
    return this.ready
  }

  private isReady(timeoutMs = 5000): Promise<void> {
    const p = this.waitFor((l) => l === 'readyok', timeoutMs, 'readyok')
    this.send('isready')
    return p
  }

  /** Stop the running search, if any; its bestmove is dropped. */
  cancel() {
    const running = this.pending.filter((s) => !s.cancelled)
    if (!running.length) return
    for (const s of running) {
      s.cancelled = true
      if (s.timer) clearTimeout(s.timer)
      s.reject(new EngineCancelled())
    }
    this.send('stop')
  }

  private async search(setup: string[], go: string, onInfo?: (info: UciInfo) => void) {
    await this.init()
    this.cancel()
    if (this.dead) throw this.dead
    const id = this.nextId++
    for (const cmd of setup) this.send(cmd)
    return new Promise<{ bestmove: string; lines: Map<number, UciInfo> }>((resolve, reject) => {
      const s: Search = { id, cancelled: false, lines: new Map(), onInfo, resolve, reject }
      s.timer = setTimeout(() => {
        if (s.cancelled) return
        s.cancelled = true
        reject(new Error('engine timeout: bestmove'))
        this.send('stop')
      }, this.opts.searchTimeoutMs)
      this.pending.push(s)
      this.send(go)
    })
  }

  /** The computer's move at `level` for the game `initialFen` + `moves` (UCI strings). */
  async bestMove(initialFen: string, moves: readonly string[], level: number, random: () => number = Math.random): Promise<MoveResult> {
    const s: LevelSettings = levelSettings(level)
    const { bestmove, lines } = await this.search([...levelOptions(s), positionCommand(initialFen, moves)], goCommand(s))
    if (!bestmove || bestmove === '(none)') throw new Error('engine has no move')
    const { move, info } = pickLine(lines, bestmove, s, random)
    const sign = whiteToMove(initialFen, moves.length) ? 1 : -1
    const res: MoveResult = { bestMove: move, pv: info?.pv ?? [move], level: s.level }
    if (info?.mate !== undefined) res.scoreMate = info.mate * sign
    else if (info?.cp !== undefined) res.scoreCp = info.cp * sign
    return res
  }

  /** Full-strength analysis of one position; `onInfo` streams the main line. Resolves when the search ends. */
  async analyze(fen: string, onInfo: (info: AnalysisInfo) => void, movetime = 8000): Promise<void> {
    const setup = ['setoption name MultiPV value 1', 'setoption name UCI_LimitStrength value false', positionCommand(fen)]
    const sign = whiteToMove(fen, 0) ? 1 : -1
    await this.search(setup, `go movetime ${movetime}`, (info) => {
      if (info.multipv !== 1) return
      onInfo({
        depth: info.depth,
        scoreCp: info.cp === undefined ? undefined : info.cp * sign,
        scoreMate: info.mate === undefined ? undefined : info.mate * sign,
        pv: info.pv,
      })
    })
  }

  terminate() {
    this.cancel()
    this.fail(new Error('engine terminated'))
  }
}
