import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getActiveOnlineGame, type ActiveOnlineGame } from '../api/client'
import { useAuthStore } from '../auth'
import { useI18n } from '../i18n'
import { useSyncStore } from '../offline/syncQueue'
import { fillMessage, playMessages } from '../playI18n'
import { displayPlayerName } from './playLabels'
import { moveNumber, savedGameOpponent } from './activeGame'
import { resumeSavedLocalGame, useSavedLocalGame } from './useActiveGame'

const POLL_MS = 15_000

/**
 * App shell, every route but Play: "Game in progress vs … · move N — Return". Covers online games
 * (GET /api/online/active, which also keeps the player "present" in a game vs a person) and the saved
 * game vs the computer. Return goes straight back to the board.
 */
export default function ActiveGameBanner() {
  const { locale } = useI18n()
  const text = playMessages[locale]
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const online = useSyncStore((s) => s.online)
  const saved = useSavedLocalGame(user?.id)
  const [active, setActive] = useState<ActiveOnlineGame | null>(null)
  const onPlay = location.pathname === '/play'

  useEffect(() => {
    if (!user || !online || onPlay) return
    let cancelled = false
    const poll = () => {
      if (document.visibilityState === 'hidden') return
      void getActiveOnlineGame()
        .then((next) => { if (!cancelled) setActive(next) })
        .catch(() => undefined)
    }
    poll()
    const id = window.setInterval(poll, POLL_MS)
    window.addEventListener('focus', poll)
    document.addEventListener('visibilitychange', poll)
    return () => {
      cancelled = true
      window.clearInterval(id)
      window.removeEventListener('focus', poll)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [online, onPlay, user, location.pathname])

  if (onPlay || !user) return null
  let label = ''
  if (active) {
    const opponent = displayPlayerName(active.opponent, text, active.opponentType === 'bot' ? active.botLevel : null) || text.opponent
    label = fillMessage(text.gameInProgress, { opponent, n: moveNumber(active.moveCount) })
  } else if (saved) {
    label = fillMessage(text.gameInProgress, { opponent: savedGameOpponent(saved, text), n: moveNumber(saved.moves.length) })
  }
  if (!label) return null

  function goBack() {
    if (!active && saved) resumeSavedLocalGame(saved)
    navigate('/play')
  }

  return (
    <div className="border-b border-amber-300 bg-amber-50" data-testid="game-in-progress">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-2 text-sm">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-green-600" />
        <span className="min-w-0 flex-1 font-medium text-amber-950">{label}</span>
        <button className="min-h-11 rounded-md bg-amber-700 px-4 py-1.5 font-semibold text-white hover:bg-amber-800" onClick={goBack} type="button">
          {text.returnToGame}
        </button>
      </div>
    </div>
  )
}
