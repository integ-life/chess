// Public surface of the audio module (move feedback now; the win/lose sequence and voice lines plug in later).
export {
  audioDebugState,
  haptic,
  installAudioUnlock,
  isReady,
  isUnlocked,
  play,
  preload,
  preloadAudio,
  registerCues,
  setSoundEnabled,
  soundEnabled,
  stopGroup,
  subscribeSound,
  unlockAudio,
  type HapticKind,
  type PlayHandle,
  type PlayOptions,
  type SynthRecipe,
} from './sfx'
export { CUES, type CueDef, type CueVariant } from './cues'
export { useGameSounds } from './useGameSounds'
export { default as SoundToggle } from './SoundToggle'
