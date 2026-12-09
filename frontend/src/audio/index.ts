// Public surface of the audio module (move feedback now; the win/lose sequence and voice lines plug in later).
export {
  audioDebugState,
  haptic,
  installAudioUnlock,
  play,
  preloadAudio,
  registerCues,
  setSoundEnabled,
  soundEnabled,
  subscribeSound,
  unlockAudio,
  type HapticKind,
  type PlayHandle,
  type PlayOptions,
} from './sfx'
export { CUES, type CueDef, type CueVariant } from './cues'
export { useGameSounds } from './useGameSounds'
export { default as SoundToggle } from './SoundToggle'
