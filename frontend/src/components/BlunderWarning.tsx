import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { blunderCopy } from '../play/blunderCopy'
import { shouldCheckMove, type LineSnapshot } from '../play/blunderTrigger'
import { useBlunderWarningStore } from '../stores/blunderWarningStore'
import { detectBlunder, type BlunderWarning as Warning } from '../chess/blunder'
import { toFEN } from '../chess/fen'
import { moveToICCS } from '../chess/notation'
import { moveToSAN } from '../chess/san'
import type { Color, Move, Position } from '../chess/types'
import { opposite } from '../chess/types'

interface Shown {
  gameKey: string
  ply: number
  warning: Warning
  label: string
  opponent: Color
}

/**
 * Casual games (vs the computer, two players on one device): when the human's last move is an obvious
 * blunder (allows mate in one, drops a piece), a calm note under the board with a one-tap Undo.
 * It never covers the board, shows at most one note per move, and does not repeat for the same move
 * after an undo. Rated and online games do not render it (the parent passes active=false).
 */
export default function BlunderWarning({ active, gameKey, positions, moves, humans, onUndo }: {
  active: boolean
  gameKey: string
  positions: Position[]
  moves: Move[]
  humans: readonly Color[]
  onUndo: () => void
}) {
  const { locale } = useI18n()
  const copy = blunderCopy(locale)
  const enabled = useBlunderWarningStore((s) => s.enabled)
  const [shown, setShown] = useState<Shown | null>(null)
  const seen = useRef<LineSnapshot | null>(null)
  const warned = useRef(new Set<string>())

  useEffect(() => {
    const next = { gameKey, length: moves.length }
    const prev = seen.current
    seen.current = next
    if (prev?.gameKey !== gameKey) warned.current.clear()
    setShown((current) => (current && (current.gameKey !== gameKey || moves.length < current.ply) ? null : current))
    if (!active || !enabled || moves.length === 0) return
    const before = positions[moves.length - 1]
    if (!shouldCheckMove(prev, next, before.turn, humans)) return
    setShown(null) // a new move: the old note no longer applies
    const move = moves[moves.length - 1]
    const after = positions[moves.length]
    const key = `${toFEN(before)}|${moveToICCS(move)}`
    if (warned.current.has(key)) return
    // run after the piece animation has started, so the check never delays the move on screen
    const timer = setTimeout(() => {
      const warning = detectBlunder(before, move)
      if (!warning) return
      warned.current.add(key)
      setShown({ gameKey, ply: moves.length, warning, label: moveToSAN(after, warning.reply), opponent: opposite(before.turn) })
    }, 60)
    return () => clearTimeout(timer)
    // positions change together with moves; trigger on the game and the move count only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameKey, moves.length, active, enabled])

  if (!shown || !active || !enabled) return null
  return (
    <div
      data-blunder-warning={shown.warning.kind}
      role="status"
      aria-live="polite"
      aria-label={copy.region}
      className="mt-2 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 shadow-sm"
    >
      <span className="min-w-0 flex-1">{copy.message(shown.warning, shown.label, shown.opponent)}</span>
      <button
        type="button"
        className="min-h-11 shrink-0 rounded-md bg-amber-700 px-3 font-medium text-white hover:bg-amber-800"
        onClick={() => { setShown(null); onUndo() }}
      >
        {copy.undo}
      </button>
      <button
        type="button"
        aria-label={copy.dismiss}
        title={copy.dismiss}
        className="min-h-11 min-w-11 shrink-0 rounded-md text-amber-800 hover:bg-amber-100"
        onClick={() => setShown(null)}
      >
        ×
      </button>
    </div>
  )
}

export function BlunderWarningSetting() {
  const { locale } = useI18n()
  const copy = blunderCopy(locale)
  const enabled = useBlunderWarningStore((s) => s.enabled)
  const setEnabled = useBlunderWarningStore((s) => s.setEnabled)
  return (
    <label className="flex min-h-11 items-center gap-2 text-xs text-gray-700">
      <input type="checkbox" className="h-4 w-4 accent-amber-700" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
      {copy.setting}
    </label>
  )
}
