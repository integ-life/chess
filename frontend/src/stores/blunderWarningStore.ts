import { create } from 'zustand'

// On/off switch for the obvious-blunder warning (on by default), kept on this device.
const storageKey = 'chess.play.blunderWarning'

export function readBlunderWarningEnabled(storage: Pick<Storage, 'getItem'> | null): boolean {
  return storage?.getItem(storageKey) !== 'off'
}

interface BlunderWarningState {
  enabled: boolean
  setEnabled: (enabled: boolean) => void
}

export const useBlunderWarningStore = create<BlunderWarningState>((set) => ({
  enabled: readBlunderWarningEnabled(typeof localStorage === 'undefined' ? null : localStorage),
  setEnabled: (enabled) => {
    localStorage.setItem(storageKey, enabled ? 'on' : 'off')
    set({ enabled })
  },
}))
