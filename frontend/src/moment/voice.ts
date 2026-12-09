// Voice lines of the end-of-game moment (design §6.4): pre-generated MP3s in public/audio/moment/<id>.mp3,
// registered as lazy cues on the announcer bus. Nothing is fetched until preload([...]) asks for it, and muted
// users fetch nothing. To swap a clip, replace the file and bump VOICE_REV (the PWA runtime cache is cache-first).
import { registerCues } from '../audio/sfx'
import type { CueDef } from '../audio/cues'

/** Bump when any file in public/audio/moment/ changes. */
export const VOICE_REV = '20261209b'

/** Every clip this site ships. English in every locale, plus 将死！ for zh on the plain mate (design D4). */
export const VOICE_IDS = [
  'win-checkmate',
  'zh-win-jiangsi',
  'lose-checkmate',
  'end-stalemate',
  'end-draw',
  'pat-fools',
  'pat-scholars',
  'pat-legal',
  'pat-smothered',
  'pat-arabian',
  'pat-anastasia',
  'pat-hook',
  'pat-morphy',
  'pat-pillsbury',
  'pat-opera',
  'pat-boden',
  'pat-double-bishop',
  'pat-damiano',
  'pat-lolli',
  'pat-epaulette',
  'pat-swallows-tail',
  'pat-dovetail',
  'pat-ladder',
  'pat-back-rank',
  'pat-corridor',
  'pat-kq-mate',
  'pat-kr-box',
] as const

/** Same clip under another id: both ladders are announced "Ladder mate!". */
export const VOICE_ALIASES: Record<string, string> = { 'pat-queen-ladder': 'pat-ladder' }

export const voiceCue = (id: string) => `voice.${id}`

export function voiceUrl(id: string): string {
  const base = typeof import.meta.env?.BASE_URL === 'string' ? import.meta.env.BASE_URL : '/'
  return `${base.replace(/\/?$/, '/')}audio/moment/${VOICE_ALIASES[id] ?? id}.mp3?v=${VOICE_REV}`
}

let registered = false
export function registerMomentVoices(): void {
  if (registered) return
  registered = true
  const defs: Record<string, CueDef> = {}
  for (const id of [...VOICE_IDS, ...Object.keys(VOICE_ALIASES)]) {
    defs[voiceCue(id)] = { variants: [{ mp3: voiceUrl(id) }], lazy: true, bus: 'voice' }
  }
  registerCues(defs)
}
