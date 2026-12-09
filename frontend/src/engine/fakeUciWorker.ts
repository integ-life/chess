// A scripted stand-in for the Stockfish worker, for unit tests (not used by the app).
import type { WorkerLike } from './uci'

export interface FakeSearch {
  go: string
  position: string
  options: string[]
}

export interface FakeUciWorkerOptions {
  /** answer to a `go`: info lines + the bestmove (without the "bestmove " prefix); null = keep thinking until `stop` */
  answer?: (search: FakeSearch) => { infos?: string[]; bestmove: string } | null
  /** never answer `uci` (a broken / stuck engine) */
  silent?: boolean
  /** bestmove printed for a search that is stopped */
  stoppedMove?: string
  /** info lines a stopped search still prints before its bestmove */
  stoppedInfos?: string[]
}

export class FakeUciWorker implements WorkerLike {
  onmessage: ((ev: { data: unknown }) => void) | null = null
  onerror: ((ev: unknown) => void) | null = null
  sent: unknown[] = []
  /** the transfer list of every postMessage that had one */
  transfers: unknown[][] = []
  searches: FakeSearch[] = []
  terminated = false
  private options: string[] = []
  private position = ''
  private running: FakeSearch | null = null
  private opts: FakeUciWorkerOptions

  constructor(opts: FakeUciWorkerOptions = {}) {
    this.opts = opts
  }

  /** lines are delivered asynchronously, like a real worker */
  emit(...lines: string[]) {
    for (const line of lines) queueMicrotask(() => this.onmessage?.({ data: line }))
  }

  postMessage(message: unknown, transfer?: unknown[]) {
    this.sent.push(message)
    if (transfer) this.transfers.push(transfer)
    if (typeof message !== 'string') return
    if (this.opts.silent) return
    if (message === 'uci') this.emit('id name Fake', 'uciok')
    else if (message === 'isready') this.emit('readyok')
    else if (message.startsWith('setoption')) this.options.push(message)
    else if (message.startsWith('position')) this.position = message
    else if (message === 'stop') {
      if (this.running) {
        this.running = null
        this.emit(...(this.opts.stoppedInfos ?? []), `bestmove ${this.opts.stoppedMove ?? 'a7a6'}`)
      }
    } else if (message.startsWith('go')) {
      const search = { go: message, position: this.position, options: [...this.options] }
      this.searches.push(search)
      this.options = []
      const answer = this.opts.answer ? this.opts.answer(search) : { infos: ['info depth 1 multipv 1 score cp 20 pv e7e5'], bestmove: 'e7e5' }
      if (!answer) {
        this.running = search
        return
      }
      this.emit(...(answer.infos ?? []), `bestmove ${answer.bestmove}`)
    }
  }

  terminate() {
    this.terminated = true
  }
}
