// Sound effects and haptics: one AudioContext, decoded buffers, one sound preference.
//
// - unlock: the first pointer/key gesture anywhere creates/resumes the context and starts preloading
//   (installAudioUnlock(), called once from main.tsx). Chrome on Android keeps the context suspended
//   until a gesture, so nothing can play before that.
// - play(name, { variant, delayMs }): schedules a decoded clip on the audio clock. `delayMs` is when the
//   clip's *hit* should be heard (cue.leadMs is subtracted, so a capture's slap lands on the slide's landing).
// - haptic(kind): short navigator.vibrate pulses, only with sound on and without prefers-reduced-motion.
// - soundEnabled / setSoundEnabled / subscribeSound: the persisted on/off switch (default on).
//
// New cues (e.g. win/lose sequences, voice lines) register with registerCues() and play through the same path.
import { CUES, SOUND_STORAGE_KEY, type CueDef } from './cues'

export type HapticKind = 'move' | 'capture' | 'check' | 'end'

export interface PlayOptions {
  /** 0-based variant; default: random, never the same variant twice in a row */
  variant?: number
  /** ms from now until the clip's hit is heard */
  delayMs?: number
  /** linear gain multiplier (default 1) */
  gain?: number
}

export interface PlayHandle {
  cancel: () => void
}

interface Clip {
  buffer: AudioBuffer
  /** seconds of leading silence to skip (mp3 encoder delay, fade-in pre-roll) */
  offset: number
}

const HAPTICS: Record<HapticKind, number | number[]> = {
  move: 10,
  capture: 20,
  check: [12, 70, 12],
  end: 30,
}

const cues: Record<string, CueDef> = { ...CUES }
const clips = new Map<string, Clip[]>()
const lastVariant = new Map<string, number>()
const listeners = new Set<() => void>()
let context: AudioContext | null = null
let master: GainNode | null = null
let loading: Promise<void> | null = null
let installed = false

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Pure: the stored preference turns sound off only when it is exactly 'off'. */
export function soundPreferenceOn(stored: string | null): boolean {
  return stored !== 'off'
}

export function soundEnabled(): boolean {
  return soundPreferenceOn(storage()?.getItem(SOUND_STORAGE_KEY) ?? null)
}

export function setSoundEnabled(on: boolean): void {
  storage()?.setItem(SOUND_STORAGE_KEY, on ? 'on' : 'off')
  if (on) unlockAudio()
  for (const listener of listeners) listener()
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Add or replace cues (the win/lose sequence and voice lines plug in here). */
export function registerCues(defs: Record<string, CueDef>): void {
  for (const [name, def] of Object.entries(defs)) {
    cues[name] = def
    clips.delete(name)
  }
  // the next preloadAudio() decodes only what is missing
  loading = null
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function audioContextClass(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

function ensureContext(): AudioContext | null {
  if (context) return context
  const Ctx = audioContextClass()
  if (!Ctx) return null
  try {
    context = new Ctx({ latencyHint: 'interactive' })
  } catch {
    return null
  }
  master = context.createGain()
  master.connect(context.destination)
  return context
}

/** Call from a user gesture: creates/resumes the context and starts decoding every cue. */
export function unlockAudio(): void {
  if (!soundEnabled()) return
  const ctx = ensureContext()
  if (!ctx) return
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined)
  void preloadAudio()
}

/** One document-level gesture listener (and a resume when the tab comes back). Idempotent. */
export function installAudioUnlock(): void {
  if (installed || typeof document === 'undefined') return
  installed = true
  const onGesture = () => unlockAudio()
  for (const type of ['pointerdown', 'keydown', 'touchend'] as const) {
    document.addEventListener(type, onGesture, { capture: true, passive: true })
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && context && context.state !== 'running' && soundEnabled()) {
      void context.resume().catch(() => undefined)
    }
  })
}

/** Pure: pick a variant index, avoiding `last` when there is a choice. */
export function pickVariant(count: number, last: number | undefined, random: () => number = Math.random): number {
  if (count <= 1) return 0
  if (last === undefined || last < 0 || last >= count) return Math.floor(random() * count)
  const next = Math.floor(random() * (count - 1))
  return next >= last ? next + 1 : next
}

/** Pure: seconds of leading near-silence in a channel, minus 1 ms of pre-roll. */
export function leadingSilence(samples: Float32Array, sampleRate: number, threshold = 0.003): number {
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) > threshold) return Math.max(0, i - Math.round(sampleRate * 0.001)) / sampleRate
  }
  return 0
}

function preferOgg(): boolean {
  if (typeof document === 'undefined') return false
  try {
    return document.createElement('audio').canPlayType('audio/ogg; codecs=opus') !== ''
  } catch {
    return false
  }
}

async function decode(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return ctx.decodeAudioData(await response.arrayBuffer())
}

async function loadCue(ctx: AudioContext, name: string, def: CueDef, ogg: boolean): Promise<void> {
  const decoded = await Promise.all(
    def.variants.map(async (variant) => {
      let buffer: AudioBuffer | null = null
      if (ogg) buffer = await decode(ctx, variant.ogg).catch(() => null)
      buffer ??= await decode(ctx, variant.mp3).catch(() => null)
      return buffer ? { buffer, offset: leadingSilence(buffer.getChannelData(0), buffer.sampleRate) } : null
    }),
  )
  const ready = decoded.filter((clip): clip is Clip => clip !== null)
  if (ready.length > 0) clips.set(name, ready)
}

/** Fetch and decode every registered cue once (after the first gesture). */
export function preloadAudio(): Promise<void> {
  const ctx = ensureContext()
  if (!ctx) return Promise.resolve()
  if (!loading) {
    const ogg = preferOgg()
    const missing = Object.entries(cues).filter(([name]) => !clips.has(name))
    loading = Promise.all(missing.map(([name, def]) => loadCue(ctx, name, def, ogg))).then(() => undefined)
  }
  return loading
}

function schedule(name: string, clip: Clip, delayMs: number, gain: number): PlayHandle {
  const ctx = context!
  const def = cues[name]
  const source = ctx.createBufferSource()
  source.buffer = clip.buffer
  const amp = ctx.createGain()
  amp.gain.value = gain * (def?.gain ?? 1)
  source.connect(amp)
  amp.connect(master ?? ctx.destination)
  const startIn = Math.max(0, (delayMs - (def?.leadMs ?? 0)) / 1000)
  source.start(ctx.currentTime + startIn, clip.offset)
  return {
    cancel: () => {
      try {
        source.stop()
      } catch {
        // already stopped
      }
      source.disconnect()
    },
  }
}

/**
 * Play a cue. Returns null when sound is off, the context is not unlocked yet, or the cue is unknown.
 * If the clip is still decoding (first move right after the unlocking tap), it plays as soon as it is ready,
 * unless that is more than 150 ms late.
 */
export function play(name: string, options: PlayOptions = {}): PlayHandle | null {
  if (!soundEnabled() || !cues[name]) return null
  const ctx = context
  if (!ctx || ctx.state === 'closed') return null
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
  const delayMs = options.delayMs ?? 0
  const gain = options.gain ?? 1
  const choose = (list: Clip[]) => {
    const index = options.variant !== undefined ? Math.min(Math.max(0, options.variant), list.length - 1) : pickVariant(list.length, lastVariant.get(name))
    lastVariant.set(name, index)
    return list[index]
  }
  const ready = clips.get(name)
  if (ready) return schedule(name, choose(ready), delayMs, gain)

  let cancelled = false
  let handle: PlayHandle | null = null
  const requested = performance.now()
  void preloadAudio().then(() => {
    const list = clips.get(name)
    const late = performance.now() - requested
    if (cancelled || !list || late - delayMs > 150) return
    handle = schedule(name, choose(list), Math.max(0, delayMs - late), gain)
  })
  return {
    cancel: () => {
      cancelled = true
      handle?.cancel()
    },
  }
}

/** Short vibration for a move / capture / check / end. Off with sound off or prefers-reduced-motion. */
export function haptic(kind: HapticKind): boolean {
  if (!soundEnabled() || reducedMotion()) return false
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false
  try {
    return navigator.vibrate(HAPTICS[kind])
  } catch {
    return false
  }
}

/** For tests and debugging: context state and decoded variant counts. */
export function audioDebugState(): { context: AudioContextState | 'none'; decoded: Record<string, number> } {
  return {
    context: context?.state ?? 'none',
    decoded: Object.fromEntries([...clips].map(([name, list]) => [name, list.length])),
  }
}
