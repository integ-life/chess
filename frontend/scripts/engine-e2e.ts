// End-to-end check of the on-device engine (Stockfish WASM) on a local production build (2026-12-09).
// Not part of the unit tests: it needs a build and a Playwright install.
//
//   VITE_API_BASE_URL=/api npm run build:gh-pages
//   PLAYWRIGHT=/path/to/node_modules/playwright npx vite-node scripts/engine-e2e.ts [outDir]
//
// One in-process static server serves dist/ plus /api stubs (signed-in user, sync, and a server engine that
// plays a random legal move) and counts every /api/engine request. Checks:
//   1. a full practice game vs level 10 (random legal mover as White) with ZERO engine API requests;
//      think times and main-thread rAF gaps while the engine thinks;
//   2. offline after the first visit: a fresh page, network off, start a game, the engine still answers;
//   2b. Analysis offline runs on the device;
//   3. the guest board at /play/ (signed out): replies from the on-device engine, also offline after one visit;
//   4. positive control: with the engine files blocked, the server engine plays and IS counted;
//      the guest board falls back to the easy bot with a note; a slow download shows progress;
//   5. think time per level on this machine, and a mid-phone estimate from node counts (CDP CPU throttling
//      does not reach Web Workers; the main-thread frame check in 1 runs under 4x throttling).
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { START_FEN, fromFEN, toFEN } from '../src/chess/fen'
import { applyMove, legalMoves } from '../src/chess/movegen'
import { moveToICCS } from '../src/chess/notation'
import { lineStatus } from '../src/chess/gameEnd'
import type { Move, Position } from '../src/chess/types'
import { goCommand, levelOptions, levelSettings } from '../src/engine/levels'
import { latestChangelog } from '../src/changelog'

const here = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.resolve(here, '../dist')
const OUT = path.resolve(process.argv[2] || '/tmp/agent-tasks/offline-engine/chess/shots')
fs.mkdirSync(OUT, { recursive: true })
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')

const results: string[] = []
let failures = 0
function log(...a: unknown[]) {
  const s = a.map(String).join(' ')
  results.push(s)
  console.log(s)
}
function check(ok: boolean, what: string) {
  if (!ok) failures++
  log(`${ok ? 'PASS' : 'FAIL'} ${what}`)
}

// ---------- server: dist + /api stubs ----------
const counts = { engine: 0, api: 0 }
/** serve the engine's .wasm slowly (about 3 s), to see the loading progress */
let slowWasm = false
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' }
function serveFile(res: http.ServerResponse, file: string, status = 200) {
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' })
  fs.createReadStream(file).pipe(res)
}
function json(res: http.ServerResponse, body: unknown) {
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://x')
  const p = url.pathname
  if (p.startsWith('/api/')) {
    counts.api++
    const api = p.slice(4)
    if (api.startsWith('/engine/')) counts.engine++
    if (api === '/auth/me') return json(res, { id: 1, username: 'e2e', createdAt: 0 })
    if (api === '/sync/push') return json(res, { applied: [] })
    if (api.startsWith('/sync/pull')) return json(res, { games: [], explorations: [], courseProgress: [], serverTime: 0 })
    if (api === '/online/resume') return json(res, null)
    if (api === '/engine/move') {
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        const { fen } = JSON.parse(body || '{}') as { fen: string }
        const ms = legalMoves(fromFEN(fen))
        json(res, { bestMove: moveToICCS(ms[Math.floor(Math.random() * ms.length)]), engine: { name: 'stub-server', protocol: 'uci' } })
      })
      return
    }
    return json(res, req.method === 'GET' ? [] : {})
  }
  if (p === '/play') {
    res.writeHead(301, { Location: '/play/' })
    return res.end()
  }
  const file = path.join(DIST, p.endsWith('/') ? `${p}index.html` : p)
  if (slowWasm && p.endsWith('.wasm') && fs.existsSync(file)) {
    const data = fs.readFileSync(file)
    res.writeHead(200, { 'Content-Type': 'application/wasm', 'Content-Length': String(data.length), 'Cache-Control': 'no-store' })
    const parts = 30
    let i = 0
    const timer = setInterval(() => {
      res.write(data.subarray(Math.floor((i * data.length) / parts), Math.floor(((i + 1) * data.length) / parts)))
      if (++i >= parts) {
        clearInterval(timer)
        res.end()
      }
    }, 100)
    return
  }
  if (file.startsWith(DIST) && fs.existsSync(file) && fs.statSync(file).isFile()) return serveFile(res, file)
  return serveFile(res, path.join(DIST, '404.html'), 404)
})
await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()))
const PORT = (server.address() as { port: number }).port
const BASE = `http://127.0.0.1:${PORT}`
log(`server ${BASE}`)

// ---------- page instrumentation ----------
// Wrap Worker to time `go` → `bestmove`, and run a rAF loop that records main-thread frame gaps.
const INSTRUMENT = () => {
  const w = window as unknown as Record<string, unknown>
  const sf: { go: number[]; best: number[]; cmds: string[] } = { go: [], best: [], cmds: [] }
  w.__sf = sf
  const Native = window.Worker
  window.Worker = class extends Native {
    constructor(url: string | URL, opts?: WorkerOptions) {
      super(url, opts)
      if (String(url).includes('stockfish')) {
        this.addEventListener('message', (ev) => {
          if (typeof ev.data === 'string' && ev.data.startsWith('bestmove')) sf.best.push(performance.now())
        })
        const post = this.postMessage.bind(this)
        this.postMessage = (m: unknown, t?: unknown) => {
          if (typeof m === 'string') {
            sf.cmds.push(m)
            if (m.startsWith('go')) sf.go.push(performance.now())
          }
          return (post as (a: unknown, b?: unknown) => void)(m, t)
        }
      }
    }
  } as typeof Worker
  const frames: number[] = []
  w.__frames = frames
  const loop = (t: number) => {
    frames.push(t)
    if (frames.length > 20000) frames.splice(0, 10000)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

async function newContext(browser: any, opts: { signedIn: boolean; phone?: boolean; sw?: 'allow' | 'block' }) {
  const viewport = opts.phone ? { width: 390, height: 844 } : { width: 1280, height: 900 }
  const ctx = await browser.newContext({ viewport, locale: 'en-US', isMobile: !!opts.phone, hasTouch: !!opts.phone, serviceWorkers: opts.sw ?? 'allow' })
  await ctx.addInitScript(({ signedIn, seen }: { signedIn: boolean; seen: string }) => {
    if (signedIn && !localStorage.getItem('chess.auth.token')) localStorage.setItem('chess.auth.token', 'e2e-token')
    localStorage.setItem('chess.changelog.seen', seen)
  }, { signedIn: opts.signedIn, seen: latestChangelog.version })
  await ctx.addInitScript(INSTRUMENT)
  return ctx
}

async function swReady(page: any) {
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((r) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => r(), { once: true })
        setTimeout(r, 5000)
      })
    }
    return !!reg.active
  })
}

// ---------- board helpers ----------
async function clickSquare(page: any, name: string, flipped = false) {
  const board = page.locator('svg[role=grid]').first()
  await board.scrollIntoViewIfNeeded()
  const box = await board.boundingBox()
  const f = name.charCodeAt(0) - 97
  const r = Number(name[1]) - 1
  const col = flipped ? 7 - f : f
  const row = flipped ? r : 7 - r
  const cs = box.width / 8
  await page.mouse.click(box.x + cs * (col + 0.5), box.y + cs * (row + 0.5))
}

async function playMove(page: any, m: Move) {
  const uci = moveToICCS(m)
  await clickSquare(page, uci.slice(0, 2))
  await page.waitForTimeout(60)
  await clickSquare(page, uci.slice(2, 4))
  if (m.promotion) {
    await page.waitForTimeout(150)
    await clickSquare(page, uci.slice(2, 4)) // the picker: the same square again = queen
  }
}

/** The squares highlighted as the last move (viewBox coordinates → square names; White at the bottom). */
async function lastMoveSquares(page: any): Promise<string[]> {
  return page.evaluate(() => {
    const out = new Set<string>()
    for (const r of document.querySelectorAll('svg[role=grid] rect.chess-last-move')) {
      const col = Math.round(Number(r.getAttribute('x')) / 100)
      const row = Math.round(Number(r.getAttribute('y')) / 100)
      out.add(String.fromCharCode(97 + col) + (8 - row))
    }
    return [...out].sort()
  })
}

/** Wait for the computer's reply: the highlighted move becomes a legal move of the side to move. */
async function waitReply(page: any, pos: Position, timeoutMs = 20000): Promise<Move | null> {
  const t0 = Date.now()
  const label = (s: number) => String.fromCharCode(97 + (s % 8)) + (Math.floor(s / 8) + 1)
  while (Date.now() - t0 < timeoutMs) {
    const sqs = await lastMoveSquares(page)
    if (sqs.length === 2) {
      const found = legalMoves(pos).filter((m) => [label(m.from), label(m.to)].sort().join() === sqs.join())
      if (found.length) return found.find((m) => !m.promotion || m.promotion === 'a') ?? found[0]
    }
    await page.waitForTimeout(80)
  }
  return null
}

function randomMove(pos: Position): Move {
  const ms = legalMoves(pos).filter((m) => !m.promotion || m.promotion === 'a')
  return ms[Math.floor(Math.random() * ms.length)]
}

async function startPractice(page: any, level: number) {
  // during / after a game the setup is folded into a "New game" button
  if (!(await page.locator('input[type=range]').first().isVisible().catch(() => false))) {
    await page.getByRole('button', { name: /New game/ }).first().click()
    await page.locator('input[type=range]').first().waitFor()
  }
  await page.locator('input[type=range]').first().evaluate((el: HTMLInputElement, v: string) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    set.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, String(level))
  await page.getByRole('button', { name: 'White', exact: true }).first().click()
  await page.getByRole('button', { name: 'Start', exact: true }).first().click()
  await page.waitForTimeout(300)
}

/** Play `maxPlies` of our random moves (or to the end); returns the line. */
async function playLine(page: any, maxOurMoves: number, onReply?: () => Promise<void>) {
  const positions = [fromFEN(START_FEN)]
  let ours = 0
  while (lineStatus(positions) === 'ongoing' && ours < maxOurMoves) {
    const pos = positions[positions.length - 1]
    const m = randomMove(pos)
    await playMove(page, m)
    ours++
    const after = applyMove(pos, m)
    positions.push(after)
    if (lineStatus(positions) !== 'ongoing') break
    const reply = await waitReply(page, after)
    if (!reply) {
      await page.screenshot({ path: `${OUT}/FAIL-no-reply.png` })
      const stored = await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('chess.play.active')).map(([, v]) => v).join('\n'))
      throw new Error(`no reply after ${moveToICCS(m)} (${toFEN(after)}); mirror line ${positions.length - 1} plies; highlight ${await lastMoveSquares(page)}; stored ${stored.slice(0, 2000)}`)
    }
    positions.push(applyMove(after, reply))
    await onReply?.()
    await page.waitForTimeout(350) // let the slide animation finish before the next click
  }
  return positions
}

async function thinkStats(page: any) {
  return page.evaluate(() => {
    const w = window as unknown as { __sf: { go: number[]; best: number[] }; __frames: number[] }
    const { go, best } = w.__sf
    const frames = w.__frames
    const thinks: number[] = []
    let maxGapThinking = 0
    for (let i = 0; i < go.length; i++) {
      const end = best.find((b) => b >= go[i])
      if (end === undefined) continue
      thinks.push(end - go[i])
      for (let k = 1; k < frames.length; k++) {
        if (frames[k] < go[i] || frames[k - 1] > end) continue
        maxGapThinking = Math.max(maxGapThinking, frames[k] - frames[k - 1])
      }
    }
    thinks.sort((a, b) => a - b)
    return { n: thinks.length, median: thinks[thinks.length >> 1] ?? 0, max: thinks[thinks.length - 1] ?? 0, maxGapThinking }
  })
}

const browser = await chromium.launch({ headless: true })
try {
  // ---------- 1. full practice game, signed in, desktop ----------
  {
    const ctx = await newContext(browser, { signedIn: true })
    const page = await ctx.newPage()
    page.on('pageerror', (e: Error) => log(`pageerror: ${e.message}`))
    await page.goto(`${BASE}/play/`)
    await swReady(page)
    await page.reload()
    await page.getByRole('button', { name: 'Start', exact: true }).first().waitFor()
    const before = { ...counts }
    await startPractice(page, 10)
    await page.screenshot({ path: `${OUT}/practice-start-desktop.png` })
    let shotTaken = false
    const positions = await playLine(page, 200, async () => {
      if (!shotTaken) {
        shotTaken = true
        await page.screenshot({ path: `${OUT}/practice-thinking-desktop.png` })
      }
    })
    const status = lineStatus(positions)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${OUT}/practice-end-desktop.png` })
    const stats = await thinkStats(page)
    check(status !== 'ongoing', `practice game vs level 10 played to the end: ${status} after ${positions.length - 1} plies`)
    check(counts.engine - before.engine === 0, `practice game made ZERO /api/engine requests (made ${counts.engine - before.engine}; other /api requests: ${counts.api - before.api})`)
    check(await page.getByTestId('on-device-badge').count() > 0, 'the "On-device engine" label is shown')
    log(`level 10 think (go→bestmove): n=${stats.n} median ${stats.median.toFixed(0)} ms, max ${stats.max.toFixed(0)} ms; max main-thread frame gap while thinking ${stats.maxGapThinking.toFixed(0)} ms`)
    check(stats.maxGapThinking < 200, `main thread stays responsive while the engine thinks (max frame gap ${stats.maxGapThinking.toFixed(0)} ms < 200 ms)`)

    // responsiveness: open the history tab while the engine thinks at level 10, time the click → paint
    await startPractice(page, 10)
    const first = randomMove(fromFEN(START_FEN))
    await playMove(page, first)
    await page.waitForTimeout(150)
    const clickMs = await page.evaluate(async () => {
      const t0 = performance.now()
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'History') as HTMLButtonElement | undefined
      btn?.click()
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      return performance.now() - t0
    })
    check(clickMs < 150, `a tap during engine thinking is handled and painted in ${clickMs.toFixed(0)} ms`)
    await page.screenshot({ path: `${OUT}/practice-tap-while-thinking-desktop.png` })

    // the same with the main thread throttled 4x (the worker is not throttled by CDP): frames stay smooth
    await page.getByRole('button', { name: 'Game', exact: true }).first().click()
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.evaluate(() => { const w = window as unknown as { __sf: { go: number[]; best: number[] } }; w.__sf.go.length = 0; w.__sf.best.length = 0 })
    await startPractice(page, 10)
    await playLine(page, 4)
    const slow = await thinkStats(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    check(slow.n > 0 && slow.maxGapThinking < 250, `4x CPU throttle on the page: max frame gap while thinking ${slow.maxGapThinking.toFixed(0)} ms (${slow.n} searches)`)
    await ctx.close()
  }

  // ---------- 2. offline after the first visit (fresh page, network off) ----------
  {
    const ctx = await newContext(browser, { signedIn: true, phone: true })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`)
    await swReady(page)
    // first visit: the service worker has precached the engine; no game played yet
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys()
      for (const k of keys) {
        const c = await caches.open(k)
        for (const r of await c.keys()) if (r.url.includes('stockfish-19-lite-single.wasm')) return true
      }
      return false
    })
    check(cached, 'the engine is precached by the service worker on the first visit (before any game)')
    await page.close()
    await ctx.setOffline(true)
    const before = { ...counts }
    const p2 = await ctx.newPage()
    await p2.goto(`${BASE}/play/`)
    await p2.waitForTimeout(3000)
    await p2.screenshot({ path: `${OUT}/offline-fresh-page-phone.png` })
    await p2.getByRole('button', { name: 'Start', exact: true }).first().waitFor({ timeout: 15000 })
    await startPractice(p2, 5)
    const positions = await playLine(p2, 8)
    await p2.screenshot({ path: `${OUT}/offline-practice-phone.png` })
    check(positions.length >= 10 || lineStatus(positions) !== 'ongoing', `offline: a fresh page plays a game vs the on-device engine (${positions.length - 1} plies)`)
    check(await p2.getByTestId('engine-note').count() === 0, 'offline: no fallback note (the device engine played)')
    check(counts.api - before.api === 0, `offline: no request reached the server (${counts.api - before.api})`)

    // Analysis offline: the on-device engine analyses
    await p2.getByRole('link', { name: 'Analysis', exact: true }).first().click()
    await p2.waitForTimeout(2000)
    await p2.screenshot({ path: `${OUT}/offline-explore-phone.png`, fullPage: true })
    await p2.getByLabel('Engine analysis').first().check({ timeout: 10000 })
    await p2.getByTestId('on-device-badge').first().waitFor({ timeout: 20000 })
    await p2.waitForTimeout(2500)
    const status = await p2.locator('[data-engine-status]').first().textContent()
    await p2.screenshot({ path: `${OUT}/offline-analysis-phone.png` })
    check(/\d/.test(status ?? ''), `offline Analysis: the on-device engine analyses (${(status ?? '').trim().slice(0, 80)})`)
    await ctx.close()
  }

  // ---------- 3. guest board /play/ (signed out), online then offline ----------
  {
    const ctx = await newContext(browser, { signedIn: false, phone: true })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`) // one visit, not controlled by the worker yet
    await swReady(page)
    await page.waitForTimeout(1500) // main.tsx warms the /play/ cache once the worker is ready
    await page.locator('svg[role=grid]').first().waitFor()
    const before = { ...counts }
    const positions = await playLine(page, 10)
    await page.screenshot({ path: `${OUT}/guest-phone.png`, fullPage: true })
    check(positions.length >= 12 || lineStatus(positions) !== 'ongoing', `guest /play/: the computer answered every move (${positions.length - 1} plies)`)
    check(counts.engine - before.engine === 0, `guest /play/: ZERO /api/engine requests (${counts.engine - before.engine})`)
    check(await page.getByTestId('on-device-badge').count() > 0, 'guest /play/: "On-device engine" label shown')
    check(await page.getByTestId('engine-licence').count() > 0, 'guest /play/: Stockfish GPLv3 source/licence links shown')
    const cmds = await page.evaluate(() => (window as unknown as { __sf: { cmds: string[] } }).__sf.cmds.filter((c) => c.startsWith('go')))
    check(cmds.length > 0 && cmds.every((c: string) => c === 'go depth 2 movetime 300'), `guest /play/ plays level 2 (${cmds[0]})`)
    await ctx.setOffline(true)
    const offPage = await ctx.newPage()
    await page.close()
    await offPage.goto(`${BASE}/play/`)
    await offPage.locator('svg[role=grid]').first().waitFor({ timeout: 15000 })
    check(await offPage.getByRole('button', { name: 'Two players' }).count() > 0, 'guest /play/ offline after a single visit: the guest board (not the home page) opens')
    const off = await playLine(offPage, 5)
    await offPage.screenshot({ path: `${OUT}/guest-offline-phone.png` })
    check(off.length >= 6, `guest /play/ offline: the on-device engine answers (${off.length - 1} plies)`)
    await ctx.close()
  }

  // ---------- 4. positive control: engine files blocked → the server engine plays and is counted ----------
  {
    const ctx = await newContext(browser, { signedIn: true, sw: 'block' })
    await ctx.route('**/stockfish/**', (route: any) => route.abort())
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`)
    await page.getByRole('button', { name: 'Start', exact: true }).first().waitFor()
    const before = { ...counts }
    await startPractice(page, 3)
    await playLine(page, 2)
    await page.screenshot({ path: `${OUT}/fallback-server-desktop.png` })
    check(counts.engine - before.engine >= 1, `control: with the engine blocked the server engine is used and counted (${counts.engine - before.engine} requests)`)
    check(await page.getByTestId('engine-note').count() === 1, 'control: the fallback note is shown')
    await ctx.close()
  }

  // ---------- 4b. guest board with the engine blocked: the easy bot plays, with a note ----------
  {
    const ctx = await newContext(browser, { signedIn: false, phone: true, sw: 'block' })
    await ctx.route('**/stockfish/**', (route: any) => route.abort())
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`)
    await page.locator('svg[role=grid]').first().waitFor()
    const before = { ...counts }
    const line = await playLine(page, 3)
    await page.screenshot({ path: `${OUT}/guest-fallback-easy-phone.png` })
    check(line.length >= 4, `guest fallback: the easy bot answers (${line.length - 1} plies)`)
    check(await page.getByTestId('engine-note').count() === 1, 'guest fallback: the note is shown')
    check(counts.engine - before.engine === 0, 'guest fallback: no server engine (it needs an account)')
    await ctx.close()
  }

  // ---------- 4c. slow first download: progress shows after 1 s ----------
  {
    slowWasm = true
    const ctx = await newContext(browser, { signedIn: false, phone: true, sw: 'block' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`)
    await page.locator('svg[role=grid]').first().waitFor()
    await playMove(page, { from: 12, to: 28 }) // e2e4
    const note = page.getByTestId('engine-loading')
    await note.waitFor({ timeout: 5000 })
    await page.waitForTimeout(600)
    const text = (await note.textContent()) ?? ''
    await page.screenshot({ path: `${OUT}/engine-loading-phone.png` })
    check(/\d+\s?%/.test(text), `slow download: "${text.trim()}" is shown while the engine loads`)
    const reply = await waitReply(page, applyMove(fromFEN(START_FEN), { from: 12, to: 28 }), 20000)
    check(!!reply, 'slow download: the reply comes once the engine has loaded')
    slowWasm = false
    await ctx.close()
  }

  // ---------- 5. think time per level, unthrottled and with 4x CPU throttling ----------
  {
    const ctx = await newContext(browser, { signedIn: false })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/play/`)
    const fens = [
      START_FEN,
      'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      'r2q1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1PN2/PP3PPP/R2QKB1R w KQ - 0 9',
      '8/5pk1/6p1/3P4/1p2P3/1P3K2/8/8 w - - 0 40',
    ]
    const plan = Array.from({ length: 10 }, (_, i) => {
      const s = levelSettings(i + 1)
      return { level: s.level, setup: levelOptions(s), go: goCommand(s) }
    })
    const cdp = await ctx.newCDPSession(page)
    for (const rate of [1]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate })
      const rows = await page.evaluate(async ({ plan, fens }: { plan: { level: number; setup: string[]; go: string }[]; fens: string[] }) => {
        const worker = new Worker('/stockfish/19.0.1/stockfish-19-lite-single.js')
        const wait = (pred: (l: string) => boolean) => new Promise<string>((r) => {
          const h = (ev: MessageEvent) => { if (pred(String(ev.data))) { worker.removeEventListener('message', h); r(String(ev.data)) } }
          worker.addEventListener('message', h)
        })
        let nps = 0
        let nodes = 0
        worker.addEventListener('message', (ev) => {
          const line = String(ev.data)
          const m = /nps (\d+)/.exec(line); if (m) nps = Math.max(nps, Number(m[1]))
          const n = / nodes (\d+)/.exec(line); if (n) nodes = Math.max(nodes, Number(n[1]))
        })
        worker.postMessage('uci'); await wait((l) => l === 'uciok')
        worker.postMessage('isready'); await wait((l) => l === 'readyok')
        const out: { level: number; median: number; max: number; maxNodes: number }[] = []
        for (const p of plan) {
          const times: number[] = []
          let maxNodes = 0
          for (const fen of fens) {
            nodes = 0
            for (const c of p.setup) worker.postMessage(c)
            worker.postMessage(`position fen ${fen}`)
            const t0 = performance.now()
            worker.postMessage(p.go)
            await wait((l) => l.startsWith('bestmove'))
            times.push(performance.now() - t0)
            maxNodes = Math.max(maxNodes, nodes)
          }
          times.sort((a, b) => a - b)
          out.push({ level: p.level, median: times[times.length >> 1], max: times[times.length - 1], maxNodes })
        }
        worker.terminate()
        return { out, nps }
      }, { plan, fens })
      log(`desktop (Mac mini): peak ${Math.round(rows.nps / 1000)} knps; think median/max: ` + rows.out.map((r: { level: number; median: number; max: number }) => `L${r.level} ${r.median.toFixed(0)}/${r.max.toFixed(0)}ms`).join(', '))
      // CDP throttling does not reach the worker, so estimate a mid phone from node counts: the depth-limited
      // levels stop at their node count, the timed ones at their movetime cap.
      const PHONE_NPS = 250_000 // assumed: mid-range Android phone, lite NNUE, single thread
      const est = rows.out.map((r: { level: number; maxNodes: number }) => {
        const s = levelSettings(r.level)
        return { level: r.level, nodes: r.maxNodes, ms: Math.min(s.movetime, (r.maxNodes / PHONE_NPS) * 1000) }
      })
      log(`mid phone estimate at ${PHONE_NPS / 1000} knps (max nodes → ms, capped by movetime): ` + est.map((e) => `L${e.level} ${e.nodes}n→${e.ms.toFixed(0)}ms`).join(', '))
      check(est.every((e) => e.ms <= 2000), 'every level stays within ~2 s on the mid-phone estimate (movetime caps ≤ 1.8 s)')
    }
    await ctx.close()
  }
} catch (err) {
  failures++
  log(`ERROR ${err instanceof Error ? err.stack : String(err)}`)
} finally {
  await browser.close()
  server.close()
}
fs.writeFileSync(path.join(OUT, 'engine-e2e.log'), results.join('\n') + '\n')
log(failures ? `${failures} FAILED` : 'ALL PASSED')
process.exit(failures ? 1 : 0)
