// Chess sound cues. Sources and licences: clips/NOTICE.md (all CC0).
// Move sounds come in 2-3 slightly different takes so repeated moves do not sound identical.
// leadMs: distance from the clip start to the hit; play() starts that much earlier so the hit lands on the slide's landing.

export interface CueVariant {
  /** optional: voice lines ship as mp3 only */
  ogg?: string
  mp3: string
}

export interface CueDef {
  variants: CueVariant[]
  leadMs?: number
  gain?: number
  /** not decoded on unlock; fetched with preload([name]) when needed (voice lines) */
  lazy?: boolean
  /** synthesised at play time instead of a file: (ctx, out, t0) => seconds */
  synth?: (ctx: BaseAudioContext, out: AudioNode, t0: number) => number
  /** 'voice': the announcer bus (one line at a time, ducks the sfx bus). Default 'sfx'. */
  bus?: 'sfx' | 'voice'
}

export const SOUND_STORAGE_KEY = 'chess.sound'
/** Older switches that should keep a user muted (none on this site). */
export const LEGACY_SOUND_KEYS: string[] = []

// ?no-inline: keep every clip a separate hashed file instead of a base64 string inside the JS bundle
const files = import.meta.glob<string>('./clips/*.{ogg,mp3}', { query: '?no-inline', import: 'default', eager: true })

function variants(name: string, count: number): CueVariant[] {
  return Array.from({ length: count }, (_, i) => ({
    ogg: files[`./clips/${name}-${i + 1}.ogg`],
    mp3: files[`./clips/${name}-${i + 1}.mp3`],
  }))
}

export const CUES: Record<string, CueDef> = {
  /** a felted wooden piece set down */
  move: { variants: variants('move', 3), leadMs: 2 },
  /** a firmer, harder contact */
  capture: { variants: variants('capture', 3), leadMs: 3 },
  /** a small thin bell after the piece lands (played at the check flash) */
  check: { variants: variants('check', 2) },
  /** a square you cannot move to: a soft muted knock */
  illegal: { variants: variants('illegal', 1) },
  /** new game: pieces set out on a wooden board */
  start: { variants: variants('start', 1), leadMs: 10 },
  /** game over: the chess clock button pressed */
  end: { variants: variants('end', 1), leadMs: 2 },
}
