// Synthesised SFX for the end-of-game moment (design §6.3, ported from proto/lib/sfx.js; same file in both repos).
// Every recipe is (ctx, out, t0) => seconds and uses only nodes that exist in OfflineAudioContext.
// No samples, no licences. They register as `synth` cues in the shared audio module, so they go through the
// one mute switch, the sfx bus (ducked under the announcer) and the master limiter.
import { registerCues } from '../audio/sfx'
import type { CueDef } from '../audio/cues'

type Ctx = BaseAudioContext
type Env = [number, number, 'lin'?][]

const noiseCache = new WeakMap<Ctx, AudioBuffer>()
function noise(c: Ctx): AudioBuffer {
  const hit = noiseCache.get(c)
  if (hit) return hit
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = b.getChannelData(0)
  let s = 1234567
  for (let i = 0; i < d.length; i++) {
    s = (s * 1664525 + 1013904223) | 0
    d[i] = (s >>> 8) / 8388608 - 1
  }
  noiseCache.set(c, b)
  return b
}
let seed = 7
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) | 0
  return (seed >>> 8) / 16777216
}
function env(p: AudioParam, t: number, pts: Env): void {
  p.setValueAtTime(pts[0][1], t + pts[0][0])
  for (let i = 1; i < pts.length; i++) {
    const v = Math.max(pts[i][1], 0.0001)
    if (pts[i][2] === 'lin') p.linearRampToValueAtTime(v, t + pts[i][0])
    else p.exponentialRampToValueAtTime(v, t + pts[i][0])
  }
}
function osc(c: Ctx, out: AudioNode, t: number, type: OscillatorType, f: number | Env, g: Env, dur: number): OscillatorNode {
  const o = c.createOscillator()
  const a = c.createGain()
  o.type = type
  if (Array.isArray(f)) env(o.frequency, t, f)
  else o.frequency.setValueAtTime(f, t)
  env(a.gain, t, g)
  o.connect(a).connect(out)
  o.start(t)
  o.stop(t + dur)
  return o
}
function nz(c: Ctx, out: AudioNode, t: number, type: BiquadFilterType, f: number | Env, q: number, g: Env, dur: number, off = 0): void {
  const s = c.createBufferSource()
  const fl = c.createBiquadFilter()
  const a = c.createGain()
  s.buffer = noise(c)
  s.loop = true
  fl.type = type
  fl.Q.value = q
  if (Array.isArray(f)) env(fl.frequency, t, f)
  else fl.frequency.setValueAtTime(f, t)
  env(a.gain, t, g)
  s.connect(fl).connect(a).connect(out)
  s.start(t, off)
  s.stop(t + dur)
}
/** struck metal: inharmonic partials, the high ones bloom late and die early */
function metal(c: Ctx, out: AudioNode, t: number, f0: number, ratios: number[], o: { gain: number; decay: number; bloom?: number; glide?: number }): void {
  const bloom = o.bloom ?? 0.02
  const glide = o.glide ?? 1
  ratios.forEach((r, i) => {
    const f = f0 * r
    const d = o.decay / (1 + i * 0.3)
    osc(c, out, t, 'sine', [[0, f * glide], [0.35, f]], [[0, 0.0001], [0.006 + i * bloom, o.gain / (i + 1) ** 0.75], [d, 0.0001]], d + 0.05)
  })
}

type Recipe = (c: Ctx, o: AudioNode, t: number) => number

export const SFX_RECIPES: Record<string, Recipe> = {
  // ---- xiangqi ----
  whoosh: (c, o, t) => (nz(c, o, t, 'bandpass', [[0, 350], [0.3, 2600]], 1.2, [[0, 0.0001], [0.24, 0.55], [0.4, 0.0001]], 0.42), 0.42),
  blade: (c, o, t) => (nz(c, o, t, 'bandpass', [[0, 7000], [0.2, 1600]], 3, [[0, 0.0001], [0.03, 0.5], [0.24, 0.0001]], 0.26), osc(c, o, t, 'sine', [[0, 2400], [0.18, 700]], [[0, 0.0001], [0.02, 0.1], [0.2, 0.0001]], 0.22), 0.26),
  drum: (c, o, t) => (osc(c, o, t, 'sine', [[0, 130], [0.3, 46]], [[0, 0.0001], [0.006, 1], [0.6, 0.0001]], 0.65), osc(c, o, t, 'triangle', [[0, 260], [0.12, 90]], [[0, 0.0001], [0.004, 0.35], [0.16, 0.0001]], 0.2), nz(c, o, t, 'lowpass', 900, 0.7, [[0, 0.7], [0.07, 0.0001]], 0.08), 0.65),
  drumHi: (c, o, t) => (osc(c, o, t, 'sine', [[0, 210], [0.14, 96]], [[0, 0.0001], [0.004, 0.8], [0.26, 0.0001]], 0.3), nz(c, o, t, 'bandpass', 1400, 1, [[0, 0.45], [0.04, 0.0001]], 0.05), 0.3),
  stamp: (c, o, t) => (osc(c, o, t, 'sine', [[0, 92], [0.2, 38]], [[0, 0.0001], [0.008, 1], [0.32, 0.0001]], 0.36), nz(c, o, t, 'lowpass', 420, 0.7, [[0, 0.8], [0.09, 0.0001]], 0.1), 0.36),
  gong: (c, o, t) => (metal(c, o, t, 104, [1, 1.49, 2.01, 2.43, 2.95, 3.62, 4.31, 5.19, 6.4], { gain: 0.3, decay: 3, bloom: 0.022, glide: 1.035 }), nz(c, o, t, 'bandpass', [[0, 1800], [0.25, 4200], [1.6, 2400]], 0.8, [[0, 0.0001], [0.18, 0.16], [1.8, 0.0001]], 1.9), 3.05),
  gongSmall: (c, o, t) => (metal(c, o, t, 392, [1, 1.51, 2.02, 2.7, 3.4, 4.6], { gain: 0.24, decay: 1.1, bloom: 0.008, glide: 0.93 }), 1.15),
  crack: (c, o, t) => {
    seed = 11
    for (let i = 0; i < 6; i++) {
      const d = rnd() * 0.16
      nz(c, o, t + d, 'highpass', 2200 + rnd() * 2500, 0.7, [[0, 0.5], [0.014, 0.0001]], 0.02, rnd())
    }
    for (const f of [1700, 2900, 4300]) nz(c, o, t + rnd() * 0.08, 'bandpass', f, 24, [[0, 0.9], [0.1, 0.0001]], 0.12, rnd())
    return 0.3
  },
  firework: (c, o, t) => {
    seed = 23
    nz(c, o, t, 'lowpass', [[0, 1600], [0.2, 300]], 0.7, [[0, 0.5], [0.22, 0.0001]], 0.25)
    osc(c, o, t, 'sine', [[0, 110], [0.15, 50]], [[0, 0.4], [0.2, 0.0001]], 0.22)
    for (let i = 0; i < 16; i++) nz(c, o, t + 0.12 + rnd() * 0.55, 'highpass', 5000, 0.7, [[0, 0.14], [0.012, 0.0001]], 0.016, rnd())
    return 0.8
  },
  shimmer: (c, o, t) => {
    seed = 31
    for (let i = 0; i < 20; i++) {
      const d = rnd() * 1.3
      osc(c, o, t + d, 'sine', 2600 + rnd() * 4600, [[0, 0.0001], [0.004, 0.05], [0.3, 0.0001]], 0.32)
    }
    return 1.65
  },
  chime: (c, o, t) => (metal(c, o, t, 1318, [1, 1.5, 2.76], { gain: 0.16, decay: 1.3 }), 1.35),
  woodblock: (c, o, t) => (osc(c, o, t, 'sine', [[0, 920], [0.03, 700]], [[0, 0.6], [0.1, 0.0001]], 0.11), nz(c, o, t, 'bandpass', 1100, 4, [[0, 0.5], [0.03, 0.0001]], 0.04), 0.11),
  drop: (c, o, t) => (osc(c, o, t, 'sine', [[0, 96], [0.8, 30]], [[0, 0.0001], [0.02, 0.8], [0.9, 0.0001]], 0.95), 0.95),
  drone: (c, o, t) => {
    const f = c.createBiquadFilter()
    const a = c.createGain()
    f.type = 'lowpass'
    f.frequency.value = 240
    env(a.gain, t, [[0, 0.0001], [0.6, 0.34], [1.9, 0.3], [2.7, 0.0001]])
    f.connect(a).connect(o)
    for (const hz of [55, 55.5, 82.6]) osc(c, f, t, 'sawtooth', hz, [[0, 0.5], [2.7, 0.5]], 2.75)
    return 2.75
  },
  templeBell: (c, o, t) => (metal(c, o, t, 98, [0.5, 1, 1.19, 1.5, 2, 2.51, 3.01, 4.1], { gain: 0.34, decay: 3.4, bloom: 0.004 }), nz(c, o, t, 'lowpass', 500, 0.7, [[0, 0.5], [0.06, 0.0001]], 0.07), 3.45),
  // ---- chess ----
  riser: (c, o, t) => (nz(c, o, t, 'bandpass', [[0, 300], [0.42, 5200]], 2, [[0, 0.0001], [0.4, 0.5], [0.44, 0.0001]], 0.45), osc(c, o, t, 'sawtooth', [[0, 110], [0.42, 440]], [[0, 0.0001], [0.4, 0.07], [0.44, 0.0001]], 0.45), 0.45),
  beam: (c, o, t) => (osc(c, o, t, 'sawtooth', [[0, 300], [0.16, 1700]], [[0, 0.0001], [0.03, 0.12], [0.2, 0.0001]], 0.22), nz(c, o, t, 'highpass', 4500, 0.7, [[0, 0.0001], [0.05, 0.25], [0.2, 0.0001]], 0.22), 0.22),
  hit: (c, o, t) => (osc(c, o, t, 'sine', [[0, 110], [0.25, 40]], [[0, 0.0001], [0.005, 1], [0.5, 0.0001]], 0.55), nz(c, o, t, 'highpass', 3800, 0.7, [[0, 0.4], [0.7, 0.0001]], 0.75), 0.75),
  thud: (c, o, t) => (osc(c, o, t, 'sine', [[0, 78], [0.22, 36]], [[0, 0.0001], [0.006, 1], [0.4, 0.0001]], 0.45), nz(c, o, t, 'lowpass', 320, 0.7, [[0, 0.6], [0.13, 0.0001]], 0.14), osc(c, o, t + 0.13, 'sine', [[0, 70], [0.1, 40]], [[0, 0.3], [0.14, 0.0001]], 0.16), 0.45),
  sting: (c, o, t) => {
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.Q.value = 1.2
    env(f.frequency, t, [[0, 700], [0.1, 2600], [0.15, 900], [0.3, 4200], [1.9, 1300]])
    f.connect(o)
    const brass = (hz: number, at: number, dur: number, g: number) => {
      for (const det of [-5, 4]) {
        const os = osc(c, f, t + at, 'sawtooth', hz, [[0, 0.0001], [0.025, g], [dur * 0.6, g * 0.8], [dur, 0.0001]], dur + 0.02)
        os.detune.value = det
      }
    }
    for (const hz of [220, 293.7, 370]) brass(hz, 0, 0.12, 0.085)
    for (const hz of [146.8, 220, 293.7, 370, 440, 587.3, 740]) brass(hz, 0.15, 1.75, 0.075)
    osc(c, o, t + 0.15, 'sine', [[0, 98], [0.2, 73.4]], [[0, 0.0001], [0.008, 0.95], [1.1, 0.0001]], 1.15) // timpani
    for (let i = 0; i < 5; i++) osc(c, o, t + 0.028 * i, 'sine', 73.4, [[0, 0.0001], [0.005, 0.2 + i * 0.05], [0.06, 0.0001]], 0.07) // roll in
    nz(c, o, t, 'highpass', 5200, 0.7, [[0, 0.0001], [0.15, 0.3], [0.5, 0.12], [1.9, 0.0001]], 1.95) // cymbal
    return 1.95
  },
  confetti: (c, o, t) => (nz(c, o, t, 'bandpass', [[0, 900], [0.1, 5000]], 1, [[0, 0.5], [0.16, 0.0001]], 0.18), osc(c, o, t, 'sine', [[0, 150], [0.07, 60]], [[0, 0.5], [0.09, 0.0001]], 0.1), 0.18),
  crackStone: (c, o, t) => {
    seed = 43
    osc(c, o, t, 'sine', [[0, 160], [0.06, 70]], [[0, 0.7], [0.1, 0.0001]], 0.12)
    for (let i = 0; i < 5; i++) nz(c, o, t + rnd() * 0.2, 'bandpass', 900 + rnd() * 1800, 6, [[0, 0.7], [0.03, 0.0001]], 0.04, rnd())
    return 0.3
  },
  pianoLow: (c, o, t) => {
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    env(f.frequency, t, [[0, 2600], [1.5, 500]])
    f.connect(o)
    for (const [hz, g] of [[65.4, 0.5], [130.8, 0.3], [155.6, 0.16]]) {
      for (let n = 1; n <= 6; n++) osc(c, f, t, 'sine', hz * n * (1 + 0.0004 * n * n), [[0, 0.0001], [0.006, g / n ** 1.2], [3 / (1 + n * 0.25), 0.0001]], 3.05)
    }
    return 3.05
  },
  cello: (c, o, t) => {
    const f = c.createBiquadFilter()
    const a = c.createGain()
    f.type = 'lowpass'
    f.frequency.value = 520
    env(a.gain, t, [[0, 0.0001], [0.7, 0.3], [1.9, 0.26], [2.8, 0.0001]])
    f.connect(a).connect(o)
    for (const hz of [65.4, 98, 98.4]) {
      const os = osc(c, f, t, 'sawtooth', hz, [[0, 0.5], [2.8, 0.5]], 2.85)
      const l = c.createOscillator()
      const lg = c.createGain()
      l.frequency.value = 5.2
      lg.gain.value = hz * 0.006
      l.connect(lg).connect(os.frequency)
      l.start(t)
      l.stop(t + 2.85)
    }
    return 2.85
  },
  sparkle: (c, o, t) => {
    seed = 57
    for (let i = 0; i < 14; i++) osc(c, o, t + rnd() * 0.9, 'sine', 3200 + rnd() * 4200, [[0, 0.0001], [0.004, 0.045], [0.26, 0.0001]], 0.28)
    return 1.2
  },
  tick: (c, o, t) => (osc(c, o, t, 'sine', [[0, 1200], [0.02, 900]], [[0, 0.4], [0.07, 0.0001]], 0.08), 0.08),
}

/** Per-clip trim to the loudness target (measured offline by the prototype's tools/render-sfx.cjs). */
export const SFX_TRIM: Record<string, number> = { whoosh: 2.786, blade: 1.905, drum: 0.661, drumHi: 0.653, stamp: 0.708, gong: 1.161, gongSmall: 1.413, crack: 1, firework: 1.288, shimmer: 4.266, chime: 2.692, woodblock: 0.841, drop: 0.923, drone: 1.462, templeBell: 0.955, riser: 2.291, beam: 1.462, hit: 0.479, thud: 0.75, sting: 0.452, confetti: 0.912, crackStone: 0.822, pianoLow: 0.624, cello: 1.679, sparkle: 5.012, tick: 1.288 }
/** Mix: decoration sits behind the hits and the announcer. */
export const SFX_MIX: Record<string, number> = { shimmer: 0.35, sparkle: 0.35, firework: 0.6, confetti: 0.7, drone: 0.75, cello: 0.75, whoosh: 0.8, riser: 0.8 }

/** Cue name of a synth clip in the audio module. */
export const sfxCue = (name: string) => `moment.${name}`

let registered = false
/** Register every recipe as a synth cue (idempotent). */
export function registerMomentSfx(): void {
  if (registered) return
  registered = true
  const defs: Record<string, CueDef> = {}
  for (const [name, synth] of Object.entries(SFX_RECIPES)) {
    defs[sfxCue(name)] = { variants: [], synth, gain: (SFX_TRIM[name] ?? 1) * (SFX_MIX[name] ?? 1) }
  }
  registerCues(defs)
}
