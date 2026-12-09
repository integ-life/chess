import { useEffect, useRef } from 'react'
import { moveToICCS } from '../chess/notation'
import type { Move, Position } from '../chess/types'
import { VEIL_AT } from '../play/useMateMoment'
import { planMoveCues } from './moveFeedback'
import { haptic, installAudioUnlock, play, type HapticKind, type PlayHandle } from './sfx'

/** the CHECKMATE plate opens at T0 + VEIL_AT + 420 ms (.mate-plate); the end cue lands with it */
export const MATE_PLATE_MS = VEIL_AT + 420
/** quiet endings (stalemate, resign, timeout, draws): the result card comes in at T0 + VEIL_AT */
export const QUIET_END_MS = VEIL_AT
/** minimum gap between two move sounds */
export const MIN_GAP_MS = 140

interface GameEndLike {
  kind: string
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Game sounds: move / capture / check with haptics when each ply lands (yours, the bot's, an online
 * opponent's), a start cue and an end cue.
 * - A new gameKey is a different game: reset without replaying its moves, unless the previous line was empty
 *   (the first move on the preview board starts the game and should still sound).
 * - live turning true with no moves yet = game start.
 * - end appearing = game over (with the CHECKMATE plate, or the result card for quiet endings).
 */
export function useGameSounds({
  gameKey,
  positions,
  moves,
  live,
  end,
  enabled = true,
}: {
  gameKey: string | number | null
  positions: readonly Position[]
  moves: readonly Move[]
  live: boolean
  end: GameEndLike | null
  enabled?: boolean
}): void {
  const seen = useRef<{ gameKey: string | number | null; keys: string[]; live: boolean; ended: boolean } | null>(null)
  const pending = useRef<{ handles: PlayHandle[]; timers: number[]; nextFree: number }>({ handles: [], timers: [], nextFree: 0 })

  useEffect(() => {
    const keys = moves.map(moveToICCS)
    const prev = seen.current
    seen.current = { gameKey, keys, live, ended: end !== null }
    if (!prev || !enabled) return
    const sameGame = prev.gameKey === gameKey
    const continues = sameGame || prev.keys.length === 0

    const queue = pending.current
    const at = (requestedMs: number, name: string, kind?: HapticKind) => {
      // two plies arriving together (an instant reply) stay two distinct sounds
      const now = performance.now()
      const isMove = name === 'move' || name === 'capture'
      const delayMs = isMove ? Math.max(requestedMs, queue.nextFree - now) : requestedMs
      if (isMove) queue.nextFree = now + delayMs + MIN_GAP_MS
      const handle = play(name, { delayMs })
      if (handle) queue.handles = [...queue.handles.slice(-7), handle]
      if (kind) queue.timers = [...queue.timers.slice(-7), window.setTimeout(() => haptic(kind), Math.max(0, delayMs))]
    }

    if (live && moves.length === 0 && (!prev.live || !sameGame)) at(0, 'start')
    if (continues) {
      for (const cue of planMoveCues(prev.keys, positions, moves, moveToICCS, !reducedMotion())) at(cue.delayMs, cue.cue, cue.haptic)
    }
    if (end && continues && !prev.ended) {
      at(reducedMotion() ? 250 : end.kind === 'checkmate' ? MATE_PLATE_MS : QUIET_END_MS, 'end', 'end')
    }
  }, [gameKey, positions, moves, live, end, enabled])

  // unlock the AudioContext and preload on the first tap; cancel pending sounds when the page goes away
  useEffect(() => {
    installAudioUnlock()
    const current = pending.current
    return () => {
      for (const handle of current.handles) handle.cancel()
      for (const timer of current.timers) window.clearTimeout(timer)
    }
  }, [])
}
