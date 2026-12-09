import { fillMessage, type PlayText } from '../playI18n'
import { moveNumber, savedGameOpponent, type SavedLocalGame } from './activeGame'

/** "Continue your game vs Stockfish level 3 · move 23" with Continue / Abandon (Play page). */
export default function ContinueGameCard({ game, text, onContinue, onAbandon }: {
  game: SavedLocalGame
  text: PlayText
  onContinue: () => void
  onAbandon: () => void
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2" data-testid="continue-game" role="status">
      <span className="min-w-0 flex-1 text-sm font-medium text-amber-950">
        {fillMessage(text.continueGame, { opponent: savedGameOpponent(game, text), n: moveNumber(game.moves.length) })}
      </span>
      <button className="min-h-11 rounded-md bg-amber-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-800" onClick={onContinue} type="button">
        {text.continueAction}
      </button>
      <button className="min-h-11 rounded-md border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100" onClick={onAbandon} type="button">
        {text.abandonAction}
      </button>
    </div>
  )
}
