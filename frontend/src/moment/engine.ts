// Epic end-of-game moment: the engine (ported from the design prototype proto/lib/epic.js, same in both repos).
// The whole moment is ONE pure function render(t): no state is carried between frames and every random number
// comes from a seeded generator. That gives, for free: tap-to-skip, frame sheets, the reduced-motion still and
// the share image (render a hero time into another canvas).
//
// Performance rules (design §5.1): no shadowBlur or ctx.filter per frame, no gradient per particle. Glows are one
// cached radial sprite drawn additively; the ray fan, seals, glyphs and title letters are baked once into sprites.

export type Ctx = CanvasRenderingContext2D

export interface Camera {
  /** scale about (ox, oy), viewport px */
  s: number
  ox: number
  oy: number
  /** shake, px */
  dx: number
  dy: number
  /** 0..1 grayscale of the page content */
  gray: number
}

export const NO_CAMERA: Camera = { s: 1, ox: 0, oy: 0, dx: 0, dy: 0, gray: 0 }

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Everything render() may read besides t. Rebuilt by the host every frame (the page may scroll). */
export interface MomentEnv {
  /** viewport size, CSS px */
  W: number
  H: number
  /** the board's playing surface on screen, untransformed (before the camera) */
  rect: Rect
  /** CSS px per board unit */
  unit: number
  cam: Camera
  /** share image: lighter veil, no "you" line, no flash, frozen particles */
  shareMode?: boolean
}

export interface Cue {
  at: number
  sfx?: string
  voice?: string
  gain?: number
  haptic?: number[]
}

export interface MomentScene {
  /** ms on the moment clock (0 = 300 ms after the mating move lands) */
  duration: number
  /** the time used for the reduced-motion still and the share image */
  hero: number
  /** when the result card rises (moment clock) */
  cardAt: number
  camera(t: number, env: MomentEnv): Camera
  render(t: number, ctx: Ctx, env: MomentEnv): void
  cues: Cue[]
  /** reduced motion: one soft hit and the voice lines, queued */
  reducedCues: Cue[]
}

// ---------- maths ----------
export function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Stable 32-bit hash of a string (FNV-1a), for seeding rng with the moment key. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const ease = {
  out3: (p: number) => 1 - (1 - p) ** 3,
  out5: (p: number) => 1 - (1 - p) ** 5,
  in2: (p: number) => p * p,
  in3: (p: number) => p * p * p,
  io3: (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p: number) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2,
}
/** slam: scale from `from` to 1 with one undershoot (reads as a heavy thing landing). p in 0..1 */
export const slam = (p: number, from = 3) => (p < 0.62 ? lerp(from, 0.93, ease.in3(p / 0.62)) : lerp(0.93, 1, ease.out3((p - 0.62) / 0.38)))
/** decaying shake starting at t0: returns {x, y} in px */
export function shake(t: number, t0: number, amp: number, dur: number, phase = 0): { x: number; y: number } {
  const p = (t - t0) / dur
  if (p < 0 || p > 1) return { x: 0, y: 0 }
  const k = amp * (1 - p) ** 2
  return { x: k * Math.sin(p * 31 + phase), y: k * Math.cos(p * 37 + phase * 1.7) }
}
/** analytic ballistic motion with linear drag k and gravity g (px/s^2); tau in seconds */
export function fly(x0: number, y0: number, vx: number, vy: number, k: number, g: number, tau: number): { x: number; y: number } {
  const e = (1 - Math.exp(-k * tau)) / k
  return { x: x0 + vx * e, y: y0 + (vy - g / k) * e + (g / k) * tau }
}

// ---------- sprites (built once, drawn many times) ----------
export type Sprite = HTMLCanvasElement & { w: number; h: number }

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

const cache = new Map<string, HTMLCanvasElement>()
export function glow(color: string): HTMLCanvasElement {
  const hit = cache.get(color)
  if (hit) return hit
  const c = canvas(128, 128)
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, color)
  gr.addColorStop(0.35, color.replace(/[\d.]+\)$/, '0.35)'))
  gr.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'))
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  cache.set(color, c)
  return c
}
/** draw a soft light blob; color must be rgba(r,g,b,a) */
export function blob(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1, add = true): void {
  if (alpha <= 0 || r <= 0) return
  ctx.save()
  ctx.globalAlpha *= alpha
  if (add) ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(glow(color), x - r, y - r, r * 2, r * 2)
  ctx.restore()
}
/** offscreen canvas helper; draw(g, w, h) in CSS px */
export function sprite(w: number, h: number, draw: (g: Ctx, w: number, h: number) => void, scale = 2): Sprite {
  const c = canvas(Math.ceil(w * scale), Math.ceil(h * scale)) as Sprite
  const g = c.getContext('2d')!
  g.scale(scale, scale)
  draw(g, w, h)
  c.w = w
  c.h = h
  return c
}
/** draw a sprite centred at x,y with scale and rotation */
export function stamp(ctx: Ctx, sp: Sprite, x: number, y: number, s = 1, rot = 0, alpha = 1): void {
  if (alpha <= 0) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  if (rot) ctx.rotate(rot)
  ctx.scale(s, s)
  ctx.drawImage(sp, -sp.w / 2, -sp.h / 2, sp.w, sp.h)
  ctx.restore()
}

// ---------- shared effects (all pure in t) ----------
/** light rays: the fan is painted once into a sprite; each frame is one rotated additive blit */
export function rays(ctx: Ctx, x: number, y: number, R: number, n: number, rot: number, alpha: number, rgb: string): void {
  if (alpha <= 0) return
  const key = `rays:${n}:${rgb}`
  let fan = cache.get(key)
  if (!fan) {
    const S = 384
    fan = canvas(S, S)
    const g = fan.getContext('2d')!
    const h = S / 2
    const gr = g.createRadialGradient(h, h, h * 0.08, h, h, h)
    gr.addColorStop(0, `rgba(${rgb},1)`)
    gr.addColorStop(0.5, `rgba(${rgb},.35)`)
    gr.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = gr
    g.beginPath()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const w = (Math.PI / n) * (i % 2 ? 0.34 : 0.56)
      g.moveTo(h, h)
      g.lineTo(h + Math.cos(a - w) * h, h + Math.sin(a - w) * h)
      g.lineTo(h + Math.cos(a + w) * h, h + Math.sin(a + w) * h)
      g.closePath()
    }
    g.fill()
    cache.set(key, fan)
  }
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha *= Math.min(1, alpha)
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.drawImage(fan, -R, -R, R * 2, R * 2)
  ctx.restore()
}
export function ring(ctx: Ctx, x: number, y: number, r: number, width: number, color: string, alpha: number): void {
  if (alpha <= 0 || r <= 0) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(0.01, width)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

export interface Particle {
  vx: number
  vy: number
  size: number
  rot: number
  spin: number
  flip: number
  flipV: number
  c: number
  born: number
  sway: number
  k: number
  life: number
  ox: number
  oy: number
}
export interface BurstOptions {
  dir: number
  spread: number
  v: [number, number]
  size: [number, number]
  colors: unknown[]
  k: [number, number]
  life: [number, number]
  stagger?: number
  jitter?: number
}
/** a burst of flecks/foil/sparks. Built once, drawn with drawFoil/drawSparks(t). */
export function makeBurst(seed: number, n: number, o: BurstOptions): Particle[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const a = o.dir + (r() - 0.5) * o.spread
    const v = lerp(o.v[0], o.v[1], r() ** 0.7)
    return {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      size: lerp(o.size[0], o.size[1], r()),
      rot: r() * 6.28,
      spin: (r() - 0.5) * 14,
      flip: r() * 6.28,
      flipV: lerp(6, 16, r()),
      c: Math.floor(r() * o.colors.length),
      born: r() * (o.stagger || 0),
      sway: r() * 6.28,
      k: lerp(o.k[0], o.k[1], r()),
      life: lerp(o.life[0], o.life[1], r()),
      ox: (r() - 0.5) * (o.jitter || 0),
      oy: (r() - 0.5) * (o.jitter || 0),
    }
  })
}
/** foil: thin rectangles that flip (shimmer), drift and fall. colors: [[face, back], ...] */
export function drawFoil(
  ctx: Ctx,
  ps: Particle[],
  t: number,
  t0: number,
  x0: number,
  y0: number,
  o: { g: number; colors: [string, string][]; ratio?: number; xs?: number[] },
): void {
  // hot path (a few hundred pieces): one setTransform per piece, no save/restore, off-screen pieces skipped
  const B = ctx.getTransform()
  const ratio = o.ratio || 0.5
  const W = ctx.canvas.width / B.a
  const H = ctx.canvas.height / B.d
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i]
    const tau = (t - t0 - p.born) / 1000
    if (tau <= 0 || tau > p.life) continue
    const m = fly(x0 + (o.xs ? o.xs[i] : p.ox), y0 + p.oy, p.vx, p.vy, p.k, o.g, tau)
    const x = m.x + Math.sin(p.sway + tau * 3) * 6
    if (x < -16 || x > W + 16 || m.y < -16 || m.y > H + 16) continue
    const f = Math.cos(p.flip + p.flipV * tau)
    const sy = Math.abs(f) * 0.9 + 0.1
    const a = p.rot + p.spin * tau
    const cs = Math.cos(a)
    const sn = Math.sin(a)
    ctx.setTransform(B.a * cs, B.d * sn, -B.a * sn * sy, B.d * cs * sy, B.a * x + B.e, B.d * m.y + B.f)
    ctx.globalAlpha = clamp((p.life - tau) / 0.35)
    ctx.fillStyle = f > 0.86 ? '#fffdf2' : f > 0 ? o.colors[p.c][0] : o.colors[p.c][1]
    ctx.fillRect(-p.size / 2, (-p.size * ratio) / 2, p.size, p.size * ratio)
  }
  ctx.setTransform(B)
  ctx.globalAlpha = 1
}
/** sparks: additive streaks (head glow + short tail along the velocity) */
export function drawSparks(
  ctx: Ctx,
  ps: Particle[],
  t: number,
  t0: number,
  x0: number,
  y0: number,
  o: { g: number; colors: string[]; tail?: number; head?: string; twinkle?: boolean },
): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  const head = o.head ? glow(o.head) : null
  for (const p of ps) {
    const tau = (t - t0 - p.born) / 1000
    if (tau <= 0 || tau > p.life) continue
    const a = fly(x0 + p.ox, y0 + p.oy, p.vx, p.vy, p.k, o.g, tau)
    const b = fly(x0 + p.ox, y0 + p.oy, p.vx, p.vy, p.k, o.g, Math.max(0, tau - (o.tail || 0.05)))
    const fade = clamp((p.life - tau) / (p.life * 0.6))
    const tw = o.twinkle ? 0.55 + 0.45 * Math.sin(p.flip + tau * p.flipV * 2) : 1
    ctx.globalAlpha = fade * tw
    ctx.strokeStyle = o.colors[p.c]
    ctx.lineWidth = p.size
    ctx.beginPath()
    ctx.moveTo(b.x, b.y)
    ctx.lineTo(a.x, a.y)
    ctx.stroke()
    if (head) ctx.drawImage(head, a.x - p.size * 3, a.y - p.size * 3, p.size * 6, p.size * 6)
  }
  ctx.restore()
}
export type Polyline = [number, number][]
/** seeded jagged cracks from a centre; returns polylines in local units of radius R */
export function makeCracks(seed: number, n: number, R: number): Polyline[] {
  const r = rng(seed)
  const out: Polyline[] = []
  for (let i = 0; i < n; i++) {
    let a = (i / n) * 6.283 + (r() - 0.5) * 0.7
    let x = 0
    let y = 0
    const pts: Polyline = [[0, 0]]
    const steps = 4 + Math.floor(r() * 3)
    for (let s = 0; s < steps; s++) {
      a += (r() - 0.5) * 0.9
      const d = (R / steps) * lerp(0.7, 1.3, r())
      x += Math.cos(a) * d
      y += Math.sin(a) * d
      pts.push([x, y])
      if (s > 0 && r() < 0.4) {
        const b = a + (r() < 0.5 ? 1 : -1) * lerp(0.5, 1.1, r())
        out.push([[x, y], [x + Math.cos(b) * d * 0.7, y + Math.sin(b) * d * 0.7]])
      }
    }
    out.push(pts)
  }
  return out
}
export function drawCracks(ctx: Ctx, cracks: Polyline[], x: number, y: number, p: number, color: string, width: number): void {
  if (p <= 0) return
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineJoin = 'bevel'
  ctx.beginPath()
  for (const pts of cracks) {
    const upto = p * (pts.length - 1)
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length; i++) {
      if (i <= upto) ctx.lineTo(pts[i][0], pts[i][1])
      else {
        const f = upto - (i - 1)
        if (f > 0) ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f))
        break
      }
    }
  }
  ctx.stroke()
  ctx.restore()
}

/** Map a board-unit point to the screen, through the camera (for effects drawn without the board transform). */
export function project(env: MomentEnv, bx: number, by: number): { x: number; y: number } {
  const m = env.cam
  const x = env.rect.x + bx * env.unit
  const y = env.rect.y + by * env.unit
  return { x: m.ox + (x - m.ox) * m.s + m.dx, y: m.oy + (y - m.oy) * m.s + m.dy }
}
/** ctx transform: board units, through the camera. */
export function boardSpace(c: Ctx, env: MomentEnv): void {
  const m = env.cam
  c.translate(m.dx, m.dy)
  c.translate(m.ox, m.oy)
  c.scale(m.s, m.s)
  c.translate(-m.ox, -m.oy)
  c.translate(env.rect.x, env.rect.y)
  c.scale(env.unit, env.unit)
}
