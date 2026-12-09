// Chess epic end moment (design §3, ported from proto/chess.html). Idiom: the theatre.
// Win  = house lights down, one spotlight, a gold beam, the king goes down, a gold-foil title on a black glass
//        band, foil confetti from two cannons, brass and timpani.
// Lose = colour drains, one cold spotlight, the king cracks and goes over in slow motion, a pale title.
// Board units: viewBox 800 × 800. Times: ms on the moment clock (0 = T0 + 300).
import {
  blob,
  boardSpace,
  drawCracks,
  drawFoil,
  drawSparks,
  ease,
  fly,
  glow,
  lerp,
  makeBurst,
  makeCracks,
  NO_CAMERA,
  project,
  rays,
  ring,
  rng,
  seg,
  shake,
  slam,
  sprite,
  stamp,
  type Camera,
  type Ctx,
  type Cue,
  type MomentEnv,
  type MomentScene,
  type Sprite,
} from './engine'
import { chessCardAt, chessSceneDuration, kingFalls, splitTitle, type ChessMomentKind, type MomentVariant, type MomentView, type Pt } from './chessTiming'

export interface ChessSceneInput {
  kind: ChessMomentKind
  view: MomentView
  /** named mate (winner / neutral only): id for the voice line, title already localised and upper-cased */
  pattern: { id: string; title: string } | null
  /** the mated / resigning / stalemated king, square centre in board units */
  king: Pt
  /** the piece that gives mate (the beam starts there); null = no beam */
  checker: Pt | null
  /** spotlight holes in the veil: the net (king first) */
  net: Pt[]
  /** the king's colours on this board theme (computed fill / stroke of the Board's piece) */
  kingFill: string
  kingStroke: string
  /** the big title, already translated and upper-cased (CHECKMATE / STALEMATE / YOU WIN / 将死 …) */
  title: string
  /** named mate: the small kicker above the pattern name (CHECKMATE) */
  kicker: string
  /** the line under the band, already translated (You win · 1–0 …) */
  line: string
  /** voice ids in order (chessVoiceIds) */
  voices: string[]
  seed: number
  reduced?: boolean
  variant?: MomentVariant
  lite?: boolean
}

const SERIF = '"Didot", "Bodoni 72", "Playfair Display", "Noto Serif Display", Georgia, "Times New Roman", "Songti SC", "Noto Serif CJK SC", serif'
const KING_FONT = '82px "Arial Unicode MS", "Noto Sans Symbols 2", "Segoe UI Symbol", serif'
type Tone = 'gold' | 'silver' | 'pale'
interface Letter {
  sp: Sprite | null
  x: number
}
interface TitleSprites {
  letters: Letter[]
  F: number
  K: number
}

/** One sprite per letter, so letters can land one by one. Sizes are board units. */
function titleSprites(text: string, maxW: number, maxF: number, tone: Tone): TitleSprites {
  const m = document.createElement('canvas').getContext('2d')!
  const weight = tone === 'pale' ? 400 : 700
  const track = tone === 'pale' ? 0.2 : 0.07
  const chars = [...text]
  const width = (F: number) => {
    m.font = `${weight} ${F}px ${SERIF}`
    return chars.reduce((a, ch) => a + m.measureText(ch).width + F * track, -F * track)
  }
  const F = Math.min(maxF, (maxF * maxW) / Math.max(1, width(maxF)))
  m.font = `${weight} ${F}px ${SERIF}`
  let x = -width(F) / 2
  const K = 0.5 // sprite px per board unit (drawn at 2x, so ~1 device px per board unit at 390)
  const letters = chars.map((ch) => {
    const w = m.measureText(ch).width
    const pad = F * 0.34
    const sp =
      ch === ' '
        ? null
        : sprite((w + pad * 2) * K, F * 1.5 * K, (g) => {
            g.scale(K, K)
            g.font = `${weight} ${F}px ${SERIF}`
            g.textAlign = 'center'
            g.textBaseline = 'alphabetic'
            const bx = w / 2 + pad
            const by = F * 1.1
            if (tone === 'pale') {
              g.shadowColor = 'rgba(0,0,0,.9)'
              g.shadowBlur = F * 0.25
              g.fillStyle = '#d5dbe5'
              g.fillText(ch, bx, by)
              return
            }
            g.lineJoin = 'round'
            g.shadowColor = tone === 'gold' ? 'rgba(255,160,30,.85)' : 'rgba(190,210,255,.7)'
            g.shadowBlur = F * 0.24
            g.strokeStyle = tone === 'gold' ? '#2e1c02' : '#0f172a'
            g.lineWidth = F * 0.07
            g.strokeText(ch, bx, by)
            g.shadowBlur = 0
            const gr = g.createLinearGradient(0, by - F * 0.74, 0, by + F * 0.02)
            if (tone === 'gold') {
              gr.addColorStop(0, '#fffbe8')
              gr.addColorStop(0.42, '#f8d264')
              gr.addColorStop(0.5, '#a86f10')
              gr.addColorStop(0.58, '#f1c552')
              gr.addColorStop(1, '#fff1bd')
            } else {
              gr.addColorStop(0, '#ffffff')
              gr.addColorStop(0.45, '#cfd8e6')
              gr.addColorStop(0.5, '#7c8798')
              gr.addColorStop(0.58, '#d9e1ee')
              gr.addColorStop(1, '#ffffff')
            }
            g.fillStyle = gr
            g.fillText(ch, bx, by)
          })
    const out = { sp, x: x + w / 2 }
    x += w + F * track
    return out
  })
  return { letters, F, K }
}

const FOIL: [string, string][] = [
  ['#ffe7a0', '#b8811a'],
  ['#f8d264', '#8a5a08'],
  ['#fff6dc', '#d9b25a'],
  ['#f3ead6', '#c9bfa5'],
  ['#1e293b', '#f8d264'],
  ['#ffffff', '#e2e8f0'],
]

export function buildChessScene(input: ChessSceneInput): MomentScene {
  const { kind, view } = input
  const variant = input.variant ?? 'full'
  const reduced = Boolean(input.reduced)
  const still = reduced || variant === 'short'
  const lite = Boolean(input.lite)
  const lose = view === 'loser'
  const major = kind === 'checkmate'
  const pat = major && !lose ? input.pattern : null
  const isDraw = kind === 'draw' || kind === 'stalemate'
  const falls = kingFalls(kind)
  const K = input.king
  const C = input.checker
  const fallSide = 1
  const TIP = 80 // end pose = the Board's `.board-king-tip`: 80° clockwise about 50% 55% of the glyph box
  // title band: on a rank boundary near the centre, away from the king
  const TY = Math.abs(K.y - 400) < 190 ? (K.y < 400 ? 560 : 240) : 400

  const HIT = 430
  const TITLE = 620
  const lines = pat ? splitTitle(pat.title) : [input.title]
  const tone: Tone = lose ? 'pale' : isDraw ? 'silver' : 'gold'
  const titles = lines.map((ln) => titleSprites(ln, lose ? 600 : 700, pat ? (lines.length > 1 ? 104 : 118) : major ? 118 : 104, tone))
  const kicker = pat ? titleSprites(input.kicker, 330, 34, 'gold') : null
  const nLetters = titles.reduce((a, tl) => a + tl.letters.length, 0)
  const LAND = TITLE + nLetters * 24 + 150
  const OUT = major ? (lose ? 2500 : pat ? 2950 : 2500) : lose ? 1400 : 1700
  const DUR = OUT + 500
  const lineH = titles[0].F * 1.02
  const bandH = lines.length * lineH + (pat ? 64 : 0) + 76

  const r0 = input.seed
  const cracks = makeCracks(r0 + 9, 3, 30)
  const nConf = Math.round((major ? 120 : 46) * (lite ? 0.5 : 1))
  const cannon = (seed: number, dir: number) =>
    makeBurst(r0 + seed, nConf, { dir, spread: 0.95, v: [520, 1250], size: [5, 12], colors: FOIL, k: [1.5, 2.6], life: [2.0, 2.9], stagger: 140, jitter: 10 })
  const confL = cannon(61, -Math.PI * 0.36)
  const confR = cannon(62, -Math.PI * 0.64)
  const conf2L = pat ? cannon(63, -Math.PI * 0.42) : []
  const conf2R = pat ? cannon(64, -Math.PI * 0.58) : []
  const embers = makeBurst(r0 + 65, lite ? 30 : 60, { dir: 0, spread: 6.283, v: [200, 820], size: [1.6, 3.4], colors: ['#fff8dc', '#ffd76a', '#ffab3d'], k: [3, 5.5], life: [0.4, 0.9] })
  const dust = makeBurst(r0 + 66, lite ? 13 : 26, { dir: -Math.PI / 2, spread: 2.6, v: [40, 210], size: [10, 26], colors: ['x'], k: [3, 5], life: [0.6, 1.1] })
  const tw = rng(r0 + 67)
  const twinkles = Array.from({ length: 22 }, () => ({ x: (tw() - 0.5) * 820, y: (tw() - 0.5) * (bandH + 150), at: tw() * 1500, s: 8 + tw() * 16 }))
  const motes = Array.from({ length: 30 }, () => ({ x: tw(), y: tw(), v: 12 + tw() * 26, s: 0.8 + tw() * 1.6, ph: tw() * 6 }))
  // the transform the host set before render (device pixels): the title is drawn from it, without the zoom
  let base: DOMMatrix | null = null

  /** how far the king has gone over, in degrees */
  function tip(t: number): number {
    if (!falls) return 0
    if (still) return TIP
    if (lose) return TIP * (major ? ease.io3(seg(t, 700, 1560)) : ease.io3(seg(t, 200, 720))) + (major ? fallSide * 3 * Math.sin(seg(t, 1560, 1800) * Math.PI) * -1 : 0)
    const a = HIT - (major ? 0 : 230)
    if (t < a) return 0
    if (t < a + 330) return TIP * ease.in2(seg(t, a, a + 330))
    if (t < a + 430) return TIP * (1 - 0.12 * Math.sin(seg(t, a + 330, a + 430) * Math.PI))
    return TIP * (1 - 0.035 * Math.sin(seg(t, a + 430, a + 520) * Math.PI))
  }

  function camera(t: number, env: MomentEnv): Camera {
    if (still) return NO_CAMERA
    const k = { x: env.rect.x + K.x * env.unit, y: env.rect.y + K.y * env.unit }
    const outro = 1 - ease.io3(seg(t, OUT, DUR))
    if (lose) {
      const sh = major ? shake(t, 1560, 5, 300) : { x: 0, y: 0 }
      return { s: 1 + (major ? 0.08 : 0.02) * ease.out3(seg(t, 0, 2200)) * outro, ox: k.x, oy: k.y, dx: sh.x, dy: sh.y, gray: ease.out3(seg(t, 0, 600)) * outro * (major ? 1 : 0.7) }
    }
    if (!major) {
      const sh = isDraw ? { x: 0, y: 0 } : shake(t, 300, 4, 220)
      return { s: 1, ox: k.x, oy: k.y, dx: sh.x, dy: sh.y, gray: 0 }
    }
    const push = 0.12 * ease.out3(seg(t, 0, 430)) + 0.05 * (t >= HIT ? seg(t, HIT, HIT + 40) - ease.out3(seg(t, HIT + 40, HIT + 300)) : 0)
    const a = shake(t, HIT, 10, 320)
    const s2 = shake(t, HIT + 330, 6, 260, 2)
    const s3 = shake(t, LAND - 90, 7, 300, 4)
    return { s: 1 + push * outro, ox: k.x, oy: k.y, dx: a.x + s2.x + s3.x, dy: a.y + s2.y + s3.y, gray: 0 }
  }

  function veil(c: Ctx, env: MomentEnv, t: number, alpha: number, rgb: string): void {
    c.fillStyle = `rgba(${rgb},${alpha * (env.shareMode ? 0.7 : 1)})` // share image: lighter veil, the position must be readable
    c.fillRect(-20, -20, env.W + 40, env.H + 40)
    const holes = input.net.length ? input.net : falls || kind === 'stalemate' ? [K] : []
    if (!holes.length) return
    c.save()
    boardSpace(c, env)
    c.globalCompositeOperation = 'destination-out'
    const hp = 0.6 + 0.4 * ease.out3(seg(t, 0, 300))
    const hole = glow('rgba(0,0,0,1)')
    for (const p of holes) {
      const r = (p.x === K.x && p.y === K.y ? 150 : 104) * hp
      c.globalAlpha = 0.92
      c.drawImage(hole, p.x - r, p.y - r, r * 2, r * 2)
    }
    c.restore()
  }

  /** the spotlight: a soft cone from above the screen down to the king */
  function cone(c: Ctx, env: MomentEnv, alpha: number, rgb: string, wide: number): void {
    if (alpha <= 0 || wide <= 0) return
    const k = project(env, K.x, K.y)
    const top = { x: env.W / 2 + (k.x - env.W / 2) * 0.35, y: -30 }
    c.save()
    c.globalCompositeOperation = 'lighter'
    const gr = c.createLinearGradient(top.x, top.y, k.x, k.y)
    gr.addColorStop(0, `rgba(${rgb},0)`)
    gr.addColorStop(0.5, `rgba(${rgb},${alpha * 0.5})`)
    gr.addColorStop(1, `rgba(${rgb},${alpha})`)
    c.fillStyle = gr
    c.beginPath()
    c.moveTo(top.x - 10, top.y)
    c.lineTo(top.x + 10, top.y)
    c.lineTo(k.x + wide, k.y + 14)
    c.lineTo(k.x - wide, k.y + 14)
    c.closePath()
    c.fill()
    c.restore()
    blob(c, k.x, k.y + 8, wide * 1.5, `rgba(${rgb},1)`, alpha * 0.9)
  }

  /** the king, drawn on the canvas so that it can fall (the Board hides its own king while this plays).
   *  Leaves the context in the king's rotated frame: the caller restores (cracks fall with him). */
  function king(c: Ctx, t: number): void {
    c.save()
    c.translate(K.x, K.y + 9)
    c.rotate((tip(t) * Math.PI) / 180)
    c.translate(0, -9)
    c.font = KING_FONT
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 3
    c.lineJoin = 'round'
    c.strokeStyle = input.kingStroke
    c.strokeText('♚', 0, 5)
    c.fillStyle = input.kingFill
    c.fillText('♚', 0, 5)
  }

  function title(c: Ctx, env: MomentEnv, t: number, at: number, out: number, sweepAt: number): void {
    c.save()
    if (base) c.setTransform(base)
    c.translate(env.cam.dx + env.rect.x, env.cam.dy + env.rect.y)
    c.scale(env.unit, env.unit)
    try {
      titleBody(c, t, at, out, sweepAt)
    } finally {
      c.restore()
    }
  }
  function titleBody(c: Ctx, t: number, at: number, out: number, sweepAt: number): void {
    // black glass band with two hairlines
    const bp = ease.out3(seg(t, at - 140, at + 120))
    if (bp <= 0) return
    const hair = tone === 'gold' ? '246,205,96' : tone === 'silver' ? '203,213,225' : '148,163,184'
    c.save()
    c.globalAlpha *= out
    const h = bandH * bp
    const gr = c.createLinearGradient(0, TY - h / 2, 0, TY + h / 2)
    gr.addColorStop(0, 'rgba(6,9,18,.5)')
    gr.addColorStop(0.5, 'rgba(6,9,18,.86)')
    gr.addColorStop(1, 'rgba(6,9,18,.5)')
    c.fillStyle = gr
    c.fillRect(-200, TY - h / 2, 1200, h)
    for (const s of [-1, 1]) {
      const lg = c.createLinearGradient(-100, 0, 900, 0)
      lg.addColorStop(0, `rgba(${hair},0)`)
      lg.addColorStop(0.5, `rgba(${hair},1)`)
      lg.addColorStop(1, `rgba(${hair},0)`)
      c.fillStyle = lg
      c.fillRect(400 - 520 * bp, TY + s * (h / 2 - 9) - 1.5, 1040 * bp, 3)
    }
    c.restore()
    let n = 0
    const y0 = TY - ((lines.length - 1) * lineH) / 2 + (pat ? 26 : 0)
    if (kicker)
      kicker.letters.forEach((L, i) => {
        const p = ease.out3(seg(t, at - 60 + i * 14, at + 140 + i * 14))
        if (L.sp) stamp(c, L.sp, 400 + L.x * (1.5 - 0.3 * p), y0 - lineH * 0.74, 1 / kicker.K, 0, p * out)
      })
    titles.forEach((tl, li) =>
      tl.letters.forEach((L) => {
        const a0 = at + n++ * 24
        if (!L.sp) return
        const y = y0 + li * lineH
        if (tone === 'pale') {
          const p = ease.out3(seg(t, at, at + 700))
          stamp(c, L.sp, 400 + L.x * (1.22 - 0.22 * p), y, 1 / tl.K, 0, p * out)
          return
        }
        const p = seg(t, a0, a0 + 150)
        if (p <= 0) return
        blob(c, 400 + L.x, y, tl.F * 0.9, 'rgba(255,214,120,1)', (1 - seg(t, a0 + 90, a0 + 380)) * 0.8)
        stamp(c, L.sp, 400 + L.x, y - (1 - ease.out3(p)) * 30, (1 / tl.K) * slam(p, 1.45), 0, seg(t, a0, a0 + 50) * out)
      }),
    )
    // the light that runs across the foil
    const sw = seg(t, sweepAt, sweepAt + 620)
    if (tone !== 'pale' && sw > 0 && sw < 1) {
      c.save()
      c.transform(1, 0, -0.35, 1, 0, 0)
      blob(c, lerp(-60, 860, sw) + TY * 0.35, TY, bandH * 0.62, 'rgba(255,250,230,1)', 0.55 * Math.sin(sw * Math.PI) * out)
      c.restore()
    }
  }

  function underline(c: Ctx, env: MomentEnv, text: string, y: number, alpha: number, color: string): void {
    if (!text || alpha <= 0 || env.shareMode) return // the share image is not about "you"
    const p = project(env, 400, y)
    c.save()
    c.globalAlpha *= alpha
    c.font = `600 15px ${SERIF}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const chars = [...text.toLocaleUpperCase()]
    const gap = 3.2
    const w = chars.reduce((a, ch) => a + c.measureText(ch).width + gap, -gap)
    c.fillStyle = color
    let x = p.x - w / 2
    for (const ch of chars) {
      const cw = c.measureText(ch).width
      c.fillText(ch, x + cw / 2, p.y)
      x += cw + gap
    }
    c.restore()
  }

  function glints(c: Ctx, env: MomentEnv, t: number, list: typeof twinkles, t0: number, spread: number, yScale: number, color: string, out: number): void {
    for (const s of list) {
      const p = seg(env.shareMode ? s.at * spread + t0 + 130 : t, t0 + s.at * spread, t0 + s.at * spread + 420)
      if (p <= 0 || p >= 1) continue
      const x = 400 + s.x
      const y = TY + s.y * yScale
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = Math.sin(p * Math.PI) * out
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x - s.s, y)
      c.quadraticCurveTo(x, y, x, y - s.s)
      c.quadraticCurveTo(x, y, x + s.s, y)
      c.quadraticCurveTo(x, y, x, y + s.s)
      c.quadraticCurveTo(x, y, x - s.s, y)
      c.fill()
      c.restore()
    }
  }

  // ---------- WIN (and neutral) ----------
  function renderWin(t: number, c: Ctx, env: MomentEnv): void {
    const out = 1 - ease.io3(seg(t, OUT, DUR))
    const hold = seg(t, LAND - 100, LAND + 200)
    veil(c, env, t, ease.out3(seg(t, 0, 280)) * 0.86 * out, '5,8,20')
    cone(c, env, ease.out3(seg(t, 60, 380)) * 0.3 * out, '255,236,190', 34)
    c.save()
    boardSpace(c, env)
    rays(c, 400, TY, 760, 18, lite || still ? 0 : t * 0.00022, 0.44 * hold * out, '255,212,110')
    // 1. the beam: from the mating piece to the king
    const sp = seg(t, 250, HIT)
    const sf = 1 - seg(t, HIT, HIT + 260)
    if (C && sp > 0 && sf > 0) {
      const hx = lerp(C.x, K.x, ease.in2(sp))
      const hy = lerp(C.y, K.y, ease.in2(sp))
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.lineCap = 'round'
      for (const [w, col, a] of [
        [56, 'rgba(255,170,40,', 0.25],
        [22, 'rgba(255,224,130,', 0.6],
        [7, 'rgba(255,255,255,', 1],
      ] as const) {
        const gr = c.createLinearGradient(C.x, C.y, hx, hy)
        gr.addColorStop(0, `${col}${a * 0.25 * sf})`)
        gr.addColorStop(1, `${col}${a * sf})`)
        c.strokeStyle = gr
        c.lineWidth = w
        c.beginPath()
        c.moveTo(C.x, C.y)
        c.lineTo(hx, hy)
        c.stroke()
      }
      c.restore()
      blob(c, hx, hy, 100, 'rgba(255,244,210,1)', sf)
      blob(c, C.x, C.y, 90, 'rgba(255,214,120,1)', sf * 0.7)
    }
    // 2. the king is hit and goes down
    const hit = seg(t, HIT, HIT + 560)
    if (t >= HIT) {
      ring(c, K.x, K.y, 40 + 520 * ease.out5(hit), 22 * (1 - hit) + 1, '#ffe08a', (1 - hit) * out)
      ring(c, K.x, K.y, 40 + 300 * ease.out5(seg(t, HIT + 60, HIT + 620)), 8, '#ffffff', (1 - seg(t, HIT + 60, HIT + 620)) * 0.8)
      blob(c, K.x, K.y, 120, 'rgba(255,200,90,1)', 0.7 * (1 - hit) * out)
    }
    king(c, t)
    c.restore()
    if (t >= HIT + 330 && !still && !env.shareMode) {
      // dust where it lands
      const tau = (t - HIT - 330) / 1000
      for (const p of dust) {
        if (tau > p.life) continue
        const m = fly(K.x + fallSide * 26, K.y + 34, p.vx * 1.6, p.vy * 0.6, p.k, -60, tau)
        blob(c, m.x, m.y, p.size * (1 + tau * 2.4), 'rgba(235,225,205,1)', 0.3 * (1 - tau / p.life), false)
      }
    }
    if (t >= HIT && !still && !env.shareMode) drawSparks(c, embers, t, HIT, K.x, K.y, { g: 900, colors: ['#fff8dc', '#ffd76a', '#ffab3d'], tail: 0.045, head: 'rgba(255,214,120,1)' })
    // 3. the title (without the zoom)
    title(c, env, t, TITLE, out, LAND + 120)
    // 4. glints around the title
    if (!still) glints(c, env, t, twinkles, LAND, 1, 1, '#fff6d6', out)
    c.restore()
    // 5. foil confetti from two cannons below the board
    if (!still) {
      const y = env.rect.y + env.rect.h + 70
      const tt = env.shareMode ? LAND + 520 : t
      const opt = { g: 640, colors: FOIL, ratio: 0.5 }
      drawFoil(c, confL, tt, LAND - 60, -14, y, opt)
      drawFoil(c, confR, tt, LAND + 60, env.W + 14, y, opt)
      if (pat) {
        drawFoil(c, conf2L, tt, LAND + 520, -14, y, opt)
        drawFoil(c, conf2R, tt, LAND + 600, env.W + 14, y, opt)
      }
    }
    underline(c, env, input.line, TY + bandH / 2 + 34, seg(t, LAND + 120, LAND + 420) * out, '#f6dc9a')
    const fl = Math.max((1 - seg(t, HIT, HIT + 130)) * (t >= HIT ? 0.7 : 0), (1 - seg(t, LAND - 90, LAND + 60)) * (t >= LAND - 90 ? 0.16 : 0))
    if (fl > 0 && !still && !env.shareMode) {
      c.fillStyle = `rgba(255,248,228,${fl})`
      c.fillRect(0, 0, env.W, env.H)
    }
  }

  // ---------- LOSE ----------
  function renderLose(t: number, c: Ctx, env: MomentEnv): void {
    const out = 1 - ease.io3(seg(t, OUT, DUR))
    veil(c, env, t, ease.out3(seg(t, 0, 700)) * 0.74 * out, '6,9,16')
    for (let i = 0; i < 4; i++) blob(c, i % 2 ? env.W + 30 : -30, i < 2 ? -20 : env.H + 20, 330, 'rgba(0,0,0,1)', 0.85 * ease.out3(seg(t, 0, 1400)) * out, false)
    cone(c, env, ease.out3(seg(t, 100, 900)) * 0.26 * out, '214,226,245', falls ? 30 : 0)
    // motes drifting up through the light
    if (!still && !env.shareMode && major) {
      const k = project(env, K.x, K.y)
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.fillStyle = '#dbe4f3'
      for (const m of motes) {
        const y = k.y + 20 - ((m.y * 260 + (t / 1000) * m.v) % 260)
        const x = k.x + (m.x - 0.5) * 70 * (1 - (k.y - y) / 420) + Math.sin(t / 700 + m.ph) * 4
        c.globalAlpha = 0.5 * out * ease.out3(seg(t, 300, 1100)) * Math.sin(((k.y - y) / 260) * Math.PI)
        c.fillRect(x, y, m.s, m.s)
      }
      c.restore()
    }
    c.save()
    boardSpace(c, env)
    if (falls) {
      king(c, t)
      if (major) {
        // the crack: dark with a thin cold edge, in the king's own frame so it falls with him
        const cp = still ? 1 : seg(t, 330, 600)
        drawCracks(c, cracks, 1, 6, cp, `rgba(226,232,240,${0.8 * out})`, 3)
        drawCracks(c, cracks, 0, 5, cp, `rgba(6,8,12,${out})`, 1.8)
      }
      c.restore()
      if (major && t >= 1560 && !still && !env.shareMode) {
        const tau = (t - 1560) / 1000
        for (const p of dust) {
          if (tau > p.life) continue
          const m = fly(K.x + fallSide * 26, K.y + 34, p.vx * 1.2, p.vy * 0.5, p.k, -40, tau)
          blob(c, m.x, m.y, p.size * (1 + tau * 2.2), 'rgba(214,226,245,1)', 0.22 * (1 - tau / p.life), false)
        }
      }
    }
    title(c, env, t, major ? 900 : 300, out, 1e9)
    c.restore()
    underline(c, env, input.line, TY + bandH / 2 + 34, seg(t, major ? 1400 : 600, major ? 1800 : 900) * out, '#cbd5e1')
  }

  // ---------- proportionate endings ----------
  const L0 = 300 + nLetters * 24 + 150
  function renderMinor(t: number, c: Ctx, env: MomentEnv): void {
    const out = 1 - ease.io3(seg(t, OUT, DUR))
    const hold = seg(t, L0 - 100, L0 + 200)
    veil(c, env, t, ease.out3(seg(t, 0, 260)) * 0.66 * out, '5,8,20')
    c.save()
    boardSpace(c, env)
    if (!isDraw) rays(c, 400, TY, 600, 16, lite || still ? 0 : t * 0.0002, 0.26 * hold * out, '255,206,96')
    if (kind === 'stalemate') {
      c.setLineDash([18, 12])
      ring(c, K.x, K.y, 58, 5, '#cbd5e1', seg(t, 100, 400) * out)
      c.setLineDash([])
    }
    if (falls) {
      king(c, t)
      c.restore()
    }
    title(c, env, t, 300, out, L0 + 100)
    if (isDraw && !still) glints(c, env, t, twinkles.slice(0, 10), L0, 0.5, 0.8, '#eef2f8', out)
    c.restore()
    if (!still && !isDraw) {
      const y = env.rect.y + env.rect.h + 70
      const tt = env.shareMode ? L0 + 520 : t
      drawFoil(c, confL, tt, L0 - 60, -14, y, { g: 640, colors: FOIL, ratio: 0.5 })
      drawFoil(c, confR, tt, L0 + 40, env.W + 14, y, { g: 640, colors: FOIL, ratio: 0.5 })
    }
    underline(c, env, input.line, TY + bandH / 2 + 34, seg(t, L0 + 60, L0 + 320) * out, isDraw ? '#e2e8f0' : '#f6dc9a')
  }

  const drawScene = lose ? renderLose : major ? renderWin : renderMinor
  const HERO = lose ? (major ? 2100 : 1000) : major ? LAND + 520 : 1150
  const duration = chessSceneDuration(kind, view, Boolean(pat), variant, reduced)
  function render(t: number, c: Ctx, env: MomentEnv): void {
    if (t >= duration || t < 0) return
    base = c.getTransform()
    if (still && !env.shareMode) {
      // reduced motion and the review version: the finished picture fades in and out. No camera, no particles, no flash.
      const a = seg(t, 0, variant === 'short' ? 160 : 220) * (1 - seg(t, duration - 320, duration))
      if (a <= 0) return
      c.globalAlpha = a
      drawScene(HERO, c, env)
      c.globalAlpha = 1
      return
    }
    drawScene(t, c, env)
  }

  // audio cue sheet (design §6.2); sfx names are synth recipes, voice ids are files
  const voices = input.voices
  let cues: Cue[]
  if (lose) {
    cues = major
      ? [{ at: 0, sfx: 'drop' }, { at: 0, sfx: 'cello' }, { at: 330, sfx: 'crackStone', haptic: [40] }, { at: 900, sfx: 'pianoLow' }, ...voices.map((v) => ({ at: 1050, voice: v })), { at: 1560, sfx: 'thud' }]
      : [{ at: 0, sfx: 'drop' }, ...(falls ? [{ at: 700, sfx: 'thud' }] : [])]
  } else if (major) {
    cues = [
      { at: 0, sfx: 'riser' },
      ...(C ? [{ at: 250, sfx: 'beam' }] : []),
      { at: HIT, sfx: 'hit', haptic: [30] },
      { at: TITLE, sfx: 'sting' },
      { at: HIT + 330, sfx: 'thud' },
      // the pattern name, or Checkmate! / 将死！
      ...voices.map((v) => ({ at: TITLE + 180, voice: v })),
      { at: LAND - 60, sfx: 'confetti', haptic: [18, 40, 40] },
      { at: LAND + 60, sfx: 'confetti' },
      { at: LAND + 150, sfx: 'sparkle' },
      ...(pat ? [{ at: LAND + 520, sfx: 'confetti' }, { at: LAND + 600, sfx: 'confetti' }] : []),
    ]
  } else if (isDraw) {
    cues = [{ at: 300, sfx: 'tick' }, { at: 520, sfx: 'chime' }, ...voices.map((v) => ({ at: 620, voice: v }))]
  } else {
    cues = [{ at: 0, sfx: 'riser' }, ...(falls ? [{ at: 200, sfx: 'thud' }] : []), { at: 300, sfx: 'chime' }, { at: 300 + nLetters * 24 + 90, sfx: 'confetti', haptic: [18, 40, 40] }]
  }
  cues.sort((a, b) => a.at - b.at)
  // reduced motion: one soft hit and the voice (sound is not motion); the voice bus queues the lines
  const softHit = lose ? (major ? 'pianoLow' : 'tick') : 'chime'
  const reducedCues: Cue[] = [{ at: 0, sfx: softHit }, ...voices.map((v) => ({ at: 120, voice: v }))]
  const shortCues: Cue[] = [{ at: 120, sfx: lose ? 'thud' : isDraw ? 'chime' : 'hit' }]

  return {
    duration,
    hero: HERO,
    cardAt: chessCardAt(kind, view, variant, reduced),
    camera,
    render,
    cues: variant === 'short' ? shortCues : reduced ? reducedCues : cues,
    reducedCues,
  }
}
