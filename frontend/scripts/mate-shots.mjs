// Gate harness for the checkmate moment, named mates and the opening chip (dev only, not part of the build).
// Starts the Vite dev server, stubs the API with Playwright (signed-in user, engine replies, online matches,
// a saved game for review), plays the final move on the REAL PlayPage / ViewerPage and saves frame sheets.
//
//   PLAYWRIGHT=/path/to/node_modules/playwright node scripts/mate-shots.mjs [outDir] [filter]
//
// Fixtures: src/dev/mateLab.ts (PlayPage reads ?lab=<id>&view=winner|loser|neutral under import.meta.env.DEV).
// Frames: JS timers run on Playwright's fake clock (paused), CSS animations are paused and seeked to t ms.
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { createServer } = await import('vite')

const OUT = path.resolve(process.argv[2] || '/tmp/agent-tasks/xq-mate-openings/chess-shots')
const FILTER = process.argv[3] ? new RegExp(process.argv[3]) : null
mkdirSync(OUT, { recursive: true })
const PORT = 5199
const BASE = `http://localhost:${PORT}/`
const CHANGELOG_SEEN = '2026.12.09-mate-moment'

// keep in sync with src/dev/mateLab.ts (checked by mateLab.test.ts)
const FIX = {
  'back-rank': { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', final: 'a1a8', loser: { fen: '6k1/1p3ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', move: 'b7b6' } },
  smothered: { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', final: 'g5f7', loser: { fen: '6rk/p5pp/8/6N1/8/8/8/6K1 b - - 0 1', move: 'a7a6' } },
  anastasia: { fen: '8/4N1pk/8/3R4/8/8/8/6K1 w - - 0 1', final: 'd5h5', loser: { fen: '8/p3N1pk/8/3R4/8/8/8/6K1 b - - 0 1', move: 'a7a6' } },
  unnamed: { fen: '7k/6p1/8/8/2B5/8/4Q3/K7 w - - 0 1', final: 'e2h5', loser: { fen: '7k/p5p1/8/8/2B5/8/4Q3/K7 b - - 0 1', move: 'a7a6' } },
  stalemate: { fen: '7k/8/5QK1/8/8/8/8/8 w - - 0 1', final: 'f6f7' },
}
const REVIEW_MOVES = ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'f1c4', 'c8g4', 'b1c3', 'g7g6', 'f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5']
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const MATE_FRAMES = [0, 100, 330, 820, 1100, 1250, 1400, 1700, 2300, 3000]
const QUIET_FRAMES = [0, 200, 450, 720, 1000, 1500]
const PATTERN_FRAMES = [0, 380, 1000, 1700]
const SHORT_FRAMES = [0, 120, 400, 900, 1300, 1800, 2400]

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const DESKTOP = { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }

function onlineMatch(o) {
  return {
    id: 'lab-match', status: o.status, opponentType: o.opponentType ?? 'human', botThinking: false,
    playerColor: o.playerColor, turn: o.turn, initialFen: o.fen, fen: o.fen, moves: o.moves,
    redPlayer: 'Alice', blackPlayer: 'Bob', redTimeMs: o.redTimeMs ?? 287000, blackTimeMs: o.blackTimeMs ?? 241000, incrementMs: 0,
    result: o.result ?? '*', resultReason: o.reason,
  }
}

const json = (route, body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })

/** API stub. `state` is mutable per scenario: { resume, poll, engine, game, onResign } */
async function stubApi(page, state) {
  await page.route((u) => u.pathname.startsWith('/api/'), async (route) => {
    const url = new URL(route.request().url())
    const p = url.pathname.slice(4)
    const method = route.request().method()
    if (p === '/auth/me') return json(route, { id: 1, username: 'lab', createdAt: 0 })
    if (p === '/sync/push') return json(route, { applied: [] })
    if (p.startsWith('/sync/pull')) return json(route, { games: [], explorations: [], courseProgress: [], serverTime: 0 })
    if (p === '/engine/move') return json(route, { bestMove: state.engine ?? '0000', engine: { name: 'lab', protocol: 'uci' } })
    if (p === '/online/resume') return json(route, state.resume ?? null)
    // the harness opens matches through ?room= (the dev StrictMode double effect drops a resumed match)
    if (p.startsWith('/online/rooms/')) return json(route, state.resume)
    if (p.startsWith('/online/matches/')) {
      if (p.endsWith('/resign')) return json(route, state.onResign)
      if (p.endsWith('/move')) return json(route, state.onMove ?? state.poll)
      return json(route, state.poll ?? state.resume)
    }
    if (p.startsWith('/games/')) return json(route, state.game)
    return json(route, method === 'GET' ? [] : {})
  })
}

async function newPage(browser, ctxOpts, { theme = 'classic', locale = 'en', reduced = false } = {}) {
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: reduced ? 'reduce' : 'no-preference', locale })
  await ctx.addInitScript(([theme, locale, seen]) => {
    localStorage.setItem('chess.auth.token', 'lab-token')
    localStorage.setItem('chess.board.theme', theme)
    localStorage.setItem('chess.locale', locale)
    localStorage.setItem('chess.changelog.seen', seen)
  }, [theme, locale, CHANGELOG_SEEN])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('  pageerror:', e.message))
  page.on('console', (m) => { if (m.type() === 'error') console.log('  console:', m.text().slice(0, 200)) })
  page.on('dialog', (d) => d.accept())
  await page.clock.install()
  return { ctx, page }
}

async function pauseClock(page) {
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(now + 50)
}

async function clickSquare(page, name, flipped) {
  const box = await page.locator('svg.chess-board').first().boundingBox()
  const file = name.charCodeAt(0) - 97, rank = Number(name[1]) - 1
  const col = flipped ? 7 - file : file, row = flipped ? rank : 7 - rank
  const s = box.width / 8
  await page.mouse.click(box.x + (col + 0.5) * s, box.y + (row + 0.5) * s)
}

async function playUci(page, uci, flipped) {
  await clickSquare(page, uci.slice(0, 2), flipped)
  await clickSquare(page, uci.slice(2, 4), flipped)
}

async function freezeAll(page) {
  await page.evaluate(() => { for (const a of document.getAnimations()) a.pause() })
}
async function seek(page, t) {
  await page.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t } }, t)
}

/** Screenshot the board column (board + cards) of the play / review page. */
async function shotColumn(page) {
  const col = page.locator('.w-full.max-w-xl').first()
  return col.screenshot({ animations: 'allow' })
}

async function frames(page, times, { freeze = true } = {}) {
  if (freeze) await freezeAll(page)
  const out = []
  for (const t of times) {
    await seek(page, t)
    out.push({ t, png: await shotColumn(page) })
  }
  return out
}

async function sheet(browser, name, title, cells, cols = 5) {
  const page = await browser.newPage({ viewport: { width: 1800, height: 900 } })
  const w = 390
  const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#f5f5f4;font:13px ui-monospace,monospace;color:#44403c">
    <h1 style="font:600 15px system-ui;margin:14px 18px 0">${title}</h1>
    <div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:18px;padding:14px 18px 18px;align-items:start">
    ${cells.map((c) => `<figure style="margin:0"><figcaption style="line-height:2">${c.label}</figcaption><img style="width:${w}px;display:block;border-radius:6px;background:#fff" src="data:image/png;base64,${c.png.toString('base64')}"></figure>`).join('')}
    </div></body>`
  await page.setContent(html)
  await page.waitForLoadState('networkidle')
  const file = path.join(OUT, `${name}.png`)
  await page.screenshot({ path: file, fullPage: true })
  await page.close()
  console.log('  saved', file)
}

function save(name, png) {
  const file = path.join(OUT, `${name}.png`)
  writeFileSync(file, png)
  console.log('  saved', file)
}

async function settleAndPattern(page, { pattern = true } = {}) {
  await page.evaluate(() => { for (const a of document.getAnimations()) a.play() })
  await page.clock.runFor(3200)
  await page.waitForTimeout(80)
  if (!pattern || !(await page.locator('.pat-layer').count())) return []
  return frames(page, PATTERN_FRAMES)
}

// ── scenarios ──────────────────────────────────────────────────────────────

async function localMate(browser, { id, view, device = PHONE, deviceName = 'phone', theme = 'classic', locale = 'en', reduced = false, tag = '' }) {
  const f = FIX[id]
  const name = `local-${id}-${view}-${deviceName}${theme !== 'classic' ? `-${theme}` : ''}${locale !== 'en' ? `-${locale}` : ''}${reduced ? '-reduced' : ''}${tag}`
  if (FILTER && !FILTER.test(name)) return
  console.log(name)
  const { ctx, page } = await newPage(browser, device, { theme, locale, reduced })
  const state = { engine: f.final }
  await stubApi(page, state)
  await page.goto(`${BASE}#/play?lab=${id}&view=${view}`)
  await page.locator('svg.chess-board').first().waitFor()
  await page.waitForTimeout(300)
  await pauseClock(page)
  const flipped = view === 'loser'
  await playUci(page, view === 'loser' ? f.loser.move : f.final, flipped)
  const isMate = id !== 'stalemate'
  await page.locator(isMate ? '.mate-overlay' : '.result-card').first().waitFor({ timeout: 8000 })
  if (reduced) {
    save(name, await shotColumn(page))
    save(`${name}-page`, await page.screenshot({ fullPage: true }))
    await ctx.close()
    return
  }
  if (isMate) {
    // the mate flash: two pulses (opacity drops to ~.15 between them), then rests at .78
    await freezeAll(page)
    const op = []
    for (const t of [300, 520, 700, 900]) { await seek(page, t); op.push(await page.evaluate(() => getComputedStyle(document.querySelector('.board-check-sq')).opacity)) }
    console.log('  check-square opacity at 300/520/700/900 ms:', op.join(' / '))
  }
  const fr = await frames(page, isMate ? MATE_FRAMES : QUIET_FRAMES)
  const pat = await settleAndPattern(page, { pattern: isMate })
  await sheet(browser, name, `${name} — final move at 0 ms; pattern drawing starts when the plate lifts`, [
    ...fr.map((x) => ({ label: `${x.t} ms`, png: x.png })),
    ...pat.map((x) => ({ label: `pattern ${x.t} ms`, png: x.png })),
  ])
  await seek(page, 5000)
  save(`${name}-page`, await page.screenshot({ fullPage: true }))
  await ctx.close()
}

async function onlineScenario(browser, { name, device = PHONE, before, after, act = 'poll', flipped = false, framesAt = MATE_FRAMES, waitFor = '.mate-overlay', pattern = true, thenNewGame = false }) {
  if (FILTER && !FILTER.test(name)) return
  console.log(name)
  const { ctx, page } = await newPage(browser, device)
  const state = { resume: before, poll: before }
  await stubApi(page, state)
  await page.goto(`${BASE}#/play?room=LAB`)
  await page.locator('svg.chess-board').first().waitFor()
  await page.waitForTimeout(300)
  await pauseClock(page)
  if (act === 'poll') {
    state.poll = after
    await page.clock.runFor(1100)
  } else if (act === 'resign') {
    state.onResign = after
    await page.getByRole('button', { name: 'Resign' }).click()
  } else if (act === 'move') {
    state.onMove = after
    await playUci(page, after.moves[after.moves.length - 1], flipped)
  }
  await page.locator(waitFor).first().waitFor({ timeout: 8000 })
  const fr = await frames(page, framesAt)
  const pat = await settleAndPattern(page, { pattern })
  await sheet(browser, name, `${name} — end delivered by the server`, [
    ...fr.map((x) => ({ label: `${x.t} ms`, png: x.png })),
    ...pat.map((x) => ({ label: `pattern ${x.t} ms`, png: x.png })),
  ])
  await seek(page, 5000)
  save(`${name}-page`, await page.screenshot({ fullPage: true }))
  if (thenNewGame) {
    await page.getByRole('button', { name: 'New game' }).first().click()
    await page.waitForTimeout(400)
    const boards = await page.locator('svg.chess-board').count()
    console.log('  after "New game" in a finished room: url', new URL(page.url()).hash, '| boards on page:', boards)
    save(`${name}-after-new-game`, await page.screenshot({ fullPage: true }))
  }
  await ctx.close()
}

async function fairPlayChip(browser) {
  const name = 'online-live-human-chip-name-only-phone'
  if (FILTER && !FILTER.test(name)) return
  console.log(name)
  const { ctx, page } = await newPage(browser, PHONE)
  const live = onlineMatch({ fen: START, moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'a2a3'], status: 'active', playerColor: 'b', turn: 'b' })
  await stubApi(page, { resume: live, poll: live })
  await page.goto(`${BASE}#/play?room=LAB`)
  await page.locator('.opening-chip').first().waitFor()
  const tag = await page.locator('.opening-chip').first().evaluate((el) => el.tagName)
  const marker = await page.locator('.move-exit').count()
  console.log('  live human game: chip element', tag, '(expect SPAN) | out-of-book markers:', marker, '(expect 0)')
  save(name, await page.screenshot({ fullPage: true }))
  await ctx.close()
}

async function reloadFinished(browser) {
  const name = 'online-reload-finished-settled-phone'
  if (FILTER && !FILTER.test(name)) return
  console.log(name)
  const f = FIX.anastasia
  const { ctx, page } = await newPage(browser, PHONE)
  const finished = onlineMatch({ fen: f.loser.fen, moves: [f.loser.move, f.final], status: 'finished', playerColor: 'b', turn: 'b', result: '1-0', reason: 'checkmate' })
  await stubApi(page, { resume: finished, poll: finished })
  await page.goto(`${BASE}#/play?room=LAB`)
  await page.locator('.result-card').first().waitFor()
  await page.waitForTimeout(400)
  const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  console.log('  running animations on a reloaded finished game:', anims)
  save(name, await page.screenshot({ fullPage: true }))
  await ctx.close()
}

async function review(browser, device, deviceName) {
  const name = `review-${deviceName}`
  if (FILTER && !FILTER.test(name)) return
  console.log(name)
  const { ctx, page } = await newPage(browser, device)
  const game = { id: 'lab-review', title: "Légal's mate (lab)", redPlayer: 'Légal', blackPlayer: 'Saint Brie', result: '1-0', initialFen: START, moves: REVIEW_MOVES, source: 'play', createdAt: 0, updatedAt: 0, deleted: false }
  await stubApi(page, { game })
  await page.goto(`${BASE}#/games/lab-review?remote=1`)
  await page.locator('.result-card').first().waitFor()
  await page.locator('.opening-chip').first().waitFor()
  await page.waitForTimeout(400)
  save(`${name}-final-settled`, await page.screenshot({ fullPage: true }))
  // tap the out-of-book chip: jumps to the exit move and expands the card
  await page.locator('.opening-chip').first().click()
  await page.waitForTimeout(250)
  save(`${name}-exit-move-chip-open`, await page.screenshot({ fullPage: true }))
  // walk through the opening: chip appears, deepens, goes grey
  const cells = []
  for (const step of [1, 2, 3, 4, 5, 6, 7, 8]) {
    await page.locator('table span.cursor-pointer').nth(step - 1).click()
    await page.waitForTimeout(120)
    const card = page.locator('.moves-header').first()
    cells.push({ label: `step ${step}`, png: await card.screenshot() })
  }
  await sheet(browser, `${name}-chip-steps`, `${name} — opening chip by step (Philidor → out of book)`, cells, 4)
  // short version: one step back from the end, then one step forward
  await page.locator('table span.cursor-pointer').last().click()
  await page.waitForTimeout(150)
  await pauseClock(page)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(150)
  await page.keyboard.press('ArrowRight')
  await page.locator('.mate-overlay.is-playing').first().waitFor({ timeout: 8000 })
  const fr = await frames(page, SHORT_FRAMES)
  await sheet(browser, `${name}-short-version`, `${name} — single step onto the final move: short version, once per visit`, fr.map((x) => ({ label: `${x.t} ms`, png: x.png })), 4)
  await ctx.close()
}

const browser = await chromium.launch()
const server = await createServer({ root, logLevel: 'error', server: { port: PORT, strictPort: true }, clearScreen: false })
await server.listen()
try {
  // bot play, every fixture, winner and loser
  await localMate(browser, { id: 'back-rank', view: 'winner' })
  await localMate(browser, { id: 'back-rank', view: 'loser' })
  await localMate(browser, { id: 'back-rank', view: 'winner', device: DESKTOP, deviceName: 'desktop' })
  await localMate(browser, { id: 'back-rank', view: 'loser', device: DESKTOP, deviceName: 'desktop' })
  await localMate(browser, { id: 'smothered', view: 'winner' })
  await localMate(browser, { id: 'smothered', view: 'loser' })
  await localMate(browser, { id: 'anastasia', view: 'winner' })
  await localMate(browser, { id: 'anastasia', view: 'loser', device: DESKTOP, deviceName: 'desktop' })
  await localMate(browser, { id: 'unnamed', view: 'winner' })
  await localMate(browser, { id: 'unnamed', view: 'loser' })
  await localMate(browser, { id: 'stalemate', view: 'winner' })
  await localMate(browser, { id: 'smothered', view: 'neutral' })
  // themes, locale, reduced motion
  for (const theme of ['rosewood', 'neon', 'starlight']) await localMate(browser, { id: 'back-rank', view: 'winner', theme })
  await localMate(browser, { id: 'smothered', view: 'loser', theme: 'neon' })
  await localMate(browser, { id: 'anastasia', view: 'winner', locale: 'zh-CN' })
  await localMate(browser, { id: 'back-rank', view: 'winner', reduced: true })

  // online: the end arrives from the server
  const a = FIX.anastasia
  await onlineScenario(browser, {
    name: 'online-opponent-mates-loser-phone',
    before: onlineMatch({ fen: a.loser.fen, moves: [a.loser.move], status: 'active', playerColor: 'b', turn: 'r' }),
    after: onlineMatch({ fen: a.loser.fen, moves: [a.loser.move, a.final], status: 'finished', playerColor: 'b', turn: 'b', result: '1-0', reason: 'checkmate' }),
  })
  const s = FIX.smothered
  await onlineScenario(browser, {
    name: 'online-winner-move-phone', act: 'move',
    before: onlineMatch({ fen: s.fen, moves: [], status: 'active', playerColor: 'r', turn: 'r' }),
    after: onlineMatch({ fen: s.fen, moves: [s.final], status: 'finished', playerColor: 'r', turn: 'b', result: '1-0', reason: 'checkmate' }),
  })
  await onlineScenario(browser, {
    name: 'online-spectator-neutral-phone',
    before: onlineMatch({ fen: s.fen, moves: [], status: 'active', playerColor: '', turn: 'r' }),
    after: onlineMatch({ fen: s.fen, moves: [s.final], status: 'finished', playerColor: '', turn: 'b', result: '1-0', reason: 'checkmate' }),
  })
  const mid = 'r1bq1rk1/ppp2ppp/2n5/3np3/8/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 8'
  await onlineScenario(browser, {
    name: 'online-opponent-resigns-winner-phone', framesAt: QUIET_FRAMES, waitFor: '.result-card', pattern: false,
    before: onlineMatch({ fen: mid, moves: [], status: 'active', playerColor: 'b', turn: 'r' }),
    after: onlineMatch({ fen: mid, moves: [], status: 'finished', playerColor: 'b', turn: 'r', result: '0-1', reason: 'resign' }),
  })
  await onlineScenario(browser, {
    name: 'online-you-resign-loser-phone', act: 'resign', framesAt: QUIET_FRAMES, waitFor: '.result-card', pattern: false,
    before: onlineMatch({ fen: mid, moves: [], status: 'active', playerColor: 'r', turn: 'r' }),
    after: onlineMatch({ fen: mid, moves: [], status: 'finished', playerColor: 'r', turn: 'r', result: '0-1', reason: 'resign' }),
  })
  await onlineScenario(browser, {
    name: 'online-timeout-loser-phone', framesAt: QUIET_FRAMES, waitFor: '.result-card', pattern: false,
    before: onlineMatch({ fen: mid, moves: [], status: 'active', playerColor: 'r', turn: 'r', redTimeMs: 900 }),
    after: onlineMatch({ fen: mid, moves: [], status: 'finished', playerColor: 'r', turn: 'r', result: '0-1', reason: 'timeout', redTimeMs: 0 }),
  })
  await onlineScenario(browser, {
    name: 'online-timeout-spectator-neutral-phone', framesAt: QUIET_FRAMES, waitFor: '.result-card', pattern: false,
    before: onlineMatch({ fen: mid, moves: [], status: 'active', playerColor: '', turn: 'r', redTimeMs: 900 }),
    after: onlineMatch({ fen: mid, moves: [], status: 'finished', playerColor: '', turn: 'r', result: '0-1', reason: 'timeout', redTimeMs: 0 }),
  })
  await onlineScenario(browser, {
    name: 'online-timeout-winner-phone', framesAt: QUIET_FRAMES, waitFor: '.result-card', pattern: false, thenNewGame: true,
    before: onlineMatch({ fen: mid, moves: [], status: 'active', playerColor: 'b', turn: 'r', redTimeMs: 900 }),
    after: onlineMatch({ fen: mid, moves: [], status: 'finished', playerColor: 'b', turn: 'r', result: '0-1', reason: 'timeout', redTimeMs: 0 }),
  })
  await fairPlayChip(browser)
  await reloadFinished(browser)

  // review with the opening chip
  await review(browser, PHONE, 'phone')
  await review(browser, DESKTOP, 'desktop')
} finally {
  await server.close()
  await browser.close()
}
