// Sound effects, voice lines and haptics: one AudioContext, one sound preference, one mix.
//
// - unlock: the first pointer/key gesture anywhere creates/resumes the context and starts preloading
//   (installAudioUnlock(), called once from main.tsx). Chrome on Android keeps the context suspended
//   until a gesture, so nothing can play before that.
// - play(name, { variant, delayMs, group }): schedules a cue on the audio clock. `delayMs` is when the
//   clip's *hit* should be heard (cue.leadMs is subtracted, so a capture's slap lands on the slide's landing).
// - Three kinds of cue share that path (registerCues): sample clips (move sounds), synthesised recipes
//   (`synth`, the end-of-game moment, 0 KB of audio files) and lazily fetched voice lines (`lazy`, `bus: 'voice'`).
// - Mix: sfx bus + voice bus → master (0.8) → limiter → speakers. The voice bus is one announcer: a line
//   never starts before the previous one has ended + 80 ms, and while it speaks the sfx bus is ducked by 7 dB.
// - stopGroup(group, fadeMs): fades out everything played with that group (tap-to-skip, rematch, leaving).
// - haptic(kind | pattern): short navigator.vibrate pulses, only with sound on and without prefers-reduced-motion.
// - soundEnabled / setSoundEnabled / subscribeSound: the persisted on/off switch (default on). Turning it off
//   also silences whatever is still ringing.
import { CUES, LEGACY_SOUND_KEYS, SOUND_STORAGE_KEY, type CueDef } from './cues'

export type HapticKind = 'move' | 'capture' | 'check' | 'end'

export interface PlayOptions {
  /** 0-based variant; default: random, never the same variant twice in a row */
  variant?: number
  /** ms from now until the clip's hit is heard */
  delayMs?: number
  /** linear gain multiplier (default 1) */
  gain?: number
  /** stopGroup(group) fades this sound out */
  group?: string
}

export interface PlayHandle {
  cancel: () => void
  /** audio-clock seconds when the sound ends (voice lines: used to queue the next one) */
  endsAt?: number
}

interface Clip {
  buffer: AudioBuffer
  /** seconds of leading silence to skip (mp3 encoder delay, fade-in pre-roll) */
  offset: number
}

/** (ctx, out, t0) => seconds. Oscillators and filtered noise only, so it also runs in an OfflineAudioContext. */
export type SynthRecipe = (ctx: BaseAudioContext, out: AudioNode, t0: number) => number

const HAPTICS: Record<HapticKind, number | number[]> = {
  move: 10,
  capture: 20,
  check: [12, 70, 12],
  end: 30,
}

/** Voice ducks the sfx bus by 7 dB while it speaks */
const DUCK_GAIN = 10 ** (-7 / 20)
/** Gap between two voice lines */
export const VOICE_GAP_S = 0.08

const cues: Record<string, CueDef> = { ...CUES }
const clips = new Map<string, Clip[]>()
const lastVariant = new Map<string, number>()
const listeners = new Set<() => void>()
const lazyLoads = new Map<string, Promise<void>>()
const groups = new Map<string, Set<{ amp: GainNode; stop: (at: number) => void }>>()
let context: AudioContext | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let voiceBus: GainNode | null = null
let voiceFreeAt = 0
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

/** Pure: the stored value, or (never set) 'off' when an older switch had been turned off. */
export function storedSoundPreference(read: (key: string) => string | null): string | null {
  const own = read(SOUND_STORAGE_KEY)
  if (own !== null) return own
  return LEGACY_SOUND_KEYS.some((key) => read(key) === 'off') ? 'off' : null
}

export function soundEnabled(): boolean {
  const s = storage()
  return soundPreferenceOn(s ? storedSoundPreference((key) => s.getItem(key)) : null)
}

export function setSoundEnabled(on: boolean): void {
  storage()?.setItem(SOUND_STORAGE_KEY, on ? 'on' : 'off')
  if (on) unlockAudio()
  else for (const group of [...groups.keys()]) stopGroup(group, 60)
  for (const listener of listeners) listener()
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Add or replace cues (the win/lose moment, its synth recipes and voice lines plug in here). */
export function registerCues(defs: Record<string, CueDef>): void {
  for (const [name, def] of Object.entries(defs)) {
    cues[name] = def
    clips.delete(name)
    lazyLoads.delete(name)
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
  // master 0.8 into a limiter, so stacked hits (gong + stamp + voice) cannot clip
  master = context.createGain()
  master.gain.value = 0.8
  let out: AudioNode = context.destination
  if (typeof context.createDynamicsCompressor === 'function') {
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -8
    limiter.knee.value = 0
    limiter.ratio.value = 12
    limiter.attack.value = 0.003
    limiter.release.value = 0.2
    limiter.connect(context.destination)
    out = limiter
  }
  master.connect(out)
  sfxBus = context.createGain()
  sfxBus.connect(master)
  voiceBus = context.createGain()
  voiceBus.connect(master)
  return context
}

/** Call from a user gesture: creates/resumes the context and starts decoding every eager cue. */
export function unlockAudio(): void {
  if (!soundEnabled()) return
  const ctx = ensureContext()
  if (!ctx) return
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined)
  void preloadAudio()
}

/** True once a gesture has unlocked the context (the moment plays silently otherwise; it never prompts). */
export function isUnlocked(): boolean {
  return context !== null && context.state === 'running'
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

/** Pure: when the next voice line may start (audio-clock seconds): not before `wanted`, not over the last line. */
export function voiceStart(wanted: number, freeAt: number, gap = VOICE_GAP_S): number {
  return freeAt > 0 ? Math.max(wanted, freeAt + gap) : wanted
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
  if (def.synth || clips.has(name)) return
  const decoded = await Promise.all(
    def.variants.map(async (variant) => {
      let buffer: AudioBuffer | null = null
      if (ogg && variant.ogg) buffer = await decode(ctx, variant.ogg).catch(() => null)
      buffer ??= await decode(ctx, variant.mp3).catch(() => null)
      return buffer ? { buffer, offset: leadingSilence(buffer.getChannelData(0), buffer.sampleRate) } : null
    }),
  )
  const ready = decoded.filter((clip): clip is Clip => clip !== null)
  if (ready.length > 0) clips.set(name, ready)
}

/** Fetch and decode every registered eager cue once (after the first gesture). Lazy cues wait for preload(). */
export function preloadAudio(): Promise<void> {
  const ctx = ensureContext()
  if (!ctx) return Promise.resolve()
  if (!loading) {
    const ogg = preferOgg()
    const missing = Object.entries(cues).filter(([name, def]) => !def.lazy && !def.synth && !clips.has(name))
    loading = Promise.all(missing.map(([name, def]) => loadCue(ctx, name, def, ogg))).then(() => undefined)
  }
  return loading
}

/** Fetch and decode these cues (lazy voice lines), once each. Muted users fetch nothing. */
export function preload(names: readonly string[]): Promise<void> {
  if (!soundEnabled()) return Promise.resolve()
  const ctx = ensureContext()
  if (!ctx) return Promise.resolve()
  const ogg = preferOgg()
  return Promise.all(
    names.map((name) => {
      const def = cues[name]
      if (!def || def.synth || clips.has(name)) return Promise.resolve()
      let pending = lazyLoads.get(name)
      if (!pending) {
        pending = loadCue(ctx, name, def, ogg).catch(() => undefined)
        lazyLoads.set(name, pending)
      }
      return pending
    }),
  ).then(() => undefined)
}

/** The cue can play right now (synth recipes always can; files once decoded). */
export function isReady(name: string): boolean {
  const def = cues[name]
  return Boolean(def && (def.synth || clips.has(name)))
}

function track(group: string | undefined, amp: GainNode, stop: (at: number) => void): () => void {
  if (!group) return () => undefined
  let set = groups.get(group)
  if (!set) {
    set = new Set()
    groups.set(group, set)
  }
  const entry = { amp, stop }
  set.add(entry)
  return () => set.delete(entry)
}

/** Fade out everything that was played with this group (and forget queued voice lines). */
export function stopGroup(group: string, fadeMs = 140): void {
  const set = groups.get(group)
  groups.delete(group)
  const ctx = context
  if (!set || !ctx) return
  const now = ctx.currentTime
  const fade = Math.max(0.005, fadeMs / 1000)
  for (const { amp, stop } of set) {
    amp.gain.cancelScheduledValues(now)
    amp.gain.setValueAtTime(amp.gain.value, now)
    amp.gain.linearRampToValueAtTime(0, now + fade)
    stop(now + fade + 0.02)
  }
  voiceFreeAt = 0
  if (sfxBus) {
    sfxBus.gain.cancelScheduledValues(now)
    sfxBus.gain.setValueAtTime(1, now)
  }
}

function duck(start: number, end: number): void {
  if (!sfxBus) return
  const g = sfxBus.gain
  g.setTargetAtTime(DUCK_GAIN, start, 0.03 / 3)
  g.setTargetAtTime(1, end, 0.12 / 3)
}

function schedule(name: string, clip: Clip | null, delayMs: number, gain: number, group: string | undefined): PlayHandle {
  const ctx = context!
  const def = cues[name]
  const amp = ctx.createGain()
  amp.gain.value = gain * (def?.gain ?? 1)
  const voice = def?.bus === 'voice'
  amp.connect((voice ? voiceBus : sfxBus) ?? master ?? ctx.destination)
  let start = ctx.currentTime + Math.max(0, (delayMs - (def?.leadMs ?? 0)) / 1000)
  let stopAt: (at: number) => void
  let endsAt: number
  if (def?.synth) {
    // synth recipes build their own node graph into `amp`; stopping = fade `amp` and drop it
    endsAt = start + def.synth(ctx, amp, start)
    stopAt = (at) => {
      window.setTimeout(() => amp.disconnect(), Math.max(0, (at - ctx.currentTime) * 1000) + 30)
    }
  } else {
    const source = ctx.createBufferSource()
    source.buffer = clip!.buffer
    source.connect(amp)
    if (voice) start = voiceStart(start, voiceFreeAt)
    const length = clip!.buffer.duration - clip!.offset
    endsAt = start + length
    if (voice) {
      voiceFreeAt = endsAt
      duck(start, endsAt)
    }
    source.start(start, clip!.offset)
    stopAt = (at) => {
      try {
        source.stop(at)
      } catch {
        // already stopped
      }
    }
  }
  const untrack = track(group, amp, stopAt)
  return {
    endsAt,
    cancel: () => {
      untrack()
      stopAt(ctx.currentTime)
      if (voice && voiceFreeAt === endsAt) voiceFreeAt = 0
      amp.disconnect()
    },
  }
}

/**
 * Play a cue. Returns null when sound is off, the context is not unlocked yet, or the cue is unknown.
 * If an eager clip is still decoding (first move right after the unlocking tap), it plays as soon as it is ready,
 * unless that is more than 150 ms late. Lazy cues (voice lines) that are not decoded yet return null:
 * the caller falls back (isReady/preload).
 */
export function play(name: string, options: PlayOptions = {}): PlayHandle | null {
  const def = cues[name]
  if (!soundEnabled() || !def) return null
  const ctx = context
  if (!ctx || ctx.state === 'closed') return null
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
  const delayMs = options.delayMs ?? 0
  const gain = options.gain ?? 1
  if (def.synth) return schedule(name, null, delayMs, gain, options.group)
  const choose = (list: Clip[]) => {
    const index = options.variant !== undefined ? Math.min(Math.max(0, options.variant), list.length - 1) : pickVariant(list.length, lastVariant.get(name))
    lastVariant.set(name, index)
    return list[index]
  }
  const ready = clips.get(name)
  if (ready) return schedule(name, choose(ready), delayMs, gain, options.group)
  if (def.lazy) return null

  let cancelled = false
  let handle: PlayHandle | null = null
  const requested = performance.now()
  void preloadAudio().then(() => {
    const list = clips.get(name)
    const late = performance.now() - requested
    if (cancelled || !list || late - delayMs > 150) return
    handle = schedule(name, choose(list), Math.max(0, delayMs - late), gain, options.group)
  })
  return {
    cancel: () => {
      cancelled = true
      handle?.cancel()
    },
  }
}

/**
 * May we call navigator.vibrate now? Chrome blocks it (and logs a console error) until the user has tapped the
 * page, e.g. when a game ends right after a reload without any tap; skip quietly instead.
 */
export function vibrationAllowed(nav: { vibrate?: unknown; userActivation?: { hasBeenActive: boolean } } | undefined): boolean {
  if (!nav || typeof nav.vibrate !== 'function') return false
  return nav.userActivation ? nav.userActivation.hasBeenActive : true
}

/** Short vibration: a named kind or an explicit pattern. Off with sound off or prefers-reduced-motion. */
export function haptic(kind: HapticKind | number | number[]): boolean {
  if (!soundEnabled() || reducedMotion()) return false
  if (typeof navigator === 'undefined' || !vibrationAllowed(navigator)) return false
  try {
    return navigator.vibrate(typeof kind === 'string' ? HAPTICS[kind] : kind)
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
