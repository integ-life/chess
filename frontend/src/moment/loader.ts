import { preload } from '../audio/sfx'
import { registerMomentVoices, voiceCue } from './voice'

type MomentModule = typeof import('./chessLazy')

let pending: Promise<MomentModule> | null = null
let loaded: MomentModule | null = null

/** The scene chunk, once it has arrived (null before). */
export function momentModule(): MomentModule | null {
  return loaded
}

/**
 * Start loading the moment (scene chunk, synth recipes) and the generic voice lines.
 * Called when the game reaches move 10 or someone is in check, and again at the end (no-op when loaded).
 */
export function prefetchMoment(zh = false): Promise<MomentModule> {
  registerMomentVoices()
  if (!pending) {
    pending = import('./chessLazy').then((m) => {
      m.registerMomentSfx()
      loaded = m
      return m
    })
    pending.catch(() => {
      pending = null
    })
    // generic lines for any viewer (16 KB); preload() fetches nothing when muted
    void preload([zh ? 'zh-win-jiangsi' : 'win-checkmate', 'lose-checkmate'].map(voiceCue))
  }
  return pending
}

/** Fetch this ending's own lines (the pattern name, Stalemate, Draw) at T0. */
export function preloadVoices(ids: readonly string[]): void {
  registerMomentVoices()
  void preload(ids.map(voiceCue))
}
