import { useEffect, useRef, useState } from 'react'
import { claimOnlineMatch, type OnlineMatch } from '../api/client'
import { fillMessage, type PlayText } from '../playI18n'
import { awayCountdown, formatCountdown } from './opponentAway'

/**
 * Game vs a person whose opponent left the board: "Opponent disconnected — waiting… (m:ss)" until the
 * server's claim time, then "Claim the win" / "Keep waiting". Nothing ends the game by itself.
 */
export default function OpponentAwayBanner({ match, text, onUpdate }: {
  match: OnlineMatch
  text: PlayText
  onUpdate: (next: OnlineMatch) => void
}) {
  const skew = useRef(0)
  const [now, setNow] = useState(() => Date.now())
  const [waitingUntil, setWaitingUntil] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (match.serverTimeMs) skew.current = match.serverTimeMs - Date.now()
  }, [match.serverTimeMs])

  const away = match.status === 'active' && match.opponentType === 'human' && !!match.opponentAway
  useEffect(() => {
    if (!away) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [away])

  if (!away) return null
  const remaining = awayCountdown(match, now + skew.current)
  const canClaim = remaining === 0 && now >= waitingUntil

  async function claim() {
    setBusy(true)
    setError(null)
    try {
      onUpdate(await claimOnlineMatch(match.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950" data-testid="opponent-away" role="status" aria-live="polite">
      {canClaim ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 flex-1 font-medium">{text.opponentAwayGone}</span>
          <button className="min-h-11 rounded-md bg-amber-700 px-4 py-1.5 font-semibold text-white hover:bg-amber-800 disabled:opacity-60" disabled={busy} onClick={() => void claim()} type="button">
            {text.claimWin}
          </button>
          <button className="min-h-11 rounded-md border border-amber-300 bg-white px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100" onClick={() => setWaitingUntil(Date.now() + 60_000)} type="button">
            {text.keepWaiting}
          </button>
        </div>
      ) : (
        <span className="font-medium">{fillMessage(text.opponentAwayWaiting, { time: formatCountdown(remaining) })}</span>
      )}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  )
}
