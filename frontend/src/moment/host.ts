import { haptic, isUnlocked, play } from '../audio/sfx'
import type { Camera, Cue } from './engine'
import { voiceCue } from './voice'

// Pure helpers and constants of the moment host (EpicMoment.tsx).

export const MOMENT_GROUP = 'moment'
export const LOOKAHEAD_MS = 40
const LITE_KEY = 'moment.lite'
const MAX_PIXELS = 2_500_000

export interface MomentAction {
  label: string
  onClick: () => void
}

/** Quality tier, decided once per moment (design §5.2). */
export function momentLite(): boolean {
  if (typeof navigator !== 'undefined') {
    const nav = navigator as Navigator & { deviceMemory?: number }
    if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2) return true
  }
  try {
    return sessionStorage.getItem(LITE_KEY) === '1'
  } catch {
    return false
  }
}
export function rememberLite(): void {
  try {
    sessionStorage.setItem(LITE_KEY, '1')
  } catch {
    // private mode
  }
}

/** Pure: wrapper translate so that wrapper-local content is scaled by cam.s about the screen point (ox, oy), plus shake. */
export function wrapperTranslate(x0: number, y0: number, cam: Camera): { tx: number; ty: number } {
  return { tx: (x0 - cam.ox) * (cam.s - 1) + cam.dx, ty: (y0 - cam.oy) * (cam.s - 1) + cam.dy }
}

/** Pure: canvas pixel ratio: min(dpr, 2), lowered until the canvas has at most 2.5 M pixels (lite: 1). */
export function canvasRatio(w: number, h: number, dpr: number, lite: boolean): number {
  let r = lite ? 1 : Math.min(dpr || 1, 2)
  while (r > 1 && w * h * r * r > MAX_PIXELS) r -= 0.25
  return Math.max(1, r)
}

/** Pure: which cues fire at time t (lookahead), from index `from`; returns the next index and the delays. */
export function dueCues(cues: Cue[], from: number, t: number): { next: number; due: { cue: Cue; delayMs: number }[] } {
  const due: { cue: Cue; delayMs: number }[] = []
  let i = from
  while (i < cues.length && cues[i].at - LOOKAHEAD_MS <= t) {
    const cue = cues[i++]
    if (t - cue.at > 150) continue // joined late: a hit that long after its picture is worse than silence
    due.push({ cue, delayMs: Math.max(0, cue.at - t) })
  }
  return { next: i, due }
}

export function fireCue(cue: Cue, delayMs: number, sfxName: (name: string) => string): void {
  if (cue.haptic) window.setTimeout(() => haptic(cue.haptic!), delayMs)
  if (!isUnlocked()) return
  if (cue.sfx) play(sfxName(cue.sfx), { delayMs, gain: cue.gain, group: MOMENT_GROUP })
  if (cue.voice) play(voiceCue(cue.voice), { delayMs, group: MOMENT_GROUP })
}

