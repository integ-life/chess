// Board + end-of-game moment + result card + named-mate drawing, shared by PlayPage (bot, hotseat,
// online, spectating), ViewerPage (review at the final ply) and the guest board.
// Event order (design.md §1-§4): the Board slides the final move and flashes the check; the overlay
// (dim, "#", plate) starts at max(T0 + 700, Te); the result card rises under the board; when the plate
// lifts, the named-mate drawing plays once. Reload / jump / reduced motion show the settled state.
import type { ReactNode } from 'react'
import { play as playSound, SoundToggle } from '../audio'
import type { Color, Move, Position } from '../chess/types'
import type { GameEndView } from '../play/useGameEndView'
import type { PlayText } from '../playI18n'
import { useBoardThemeStore } from '../stores/boardThemeStore'
import Board from './board/Board'
import MateMomentOverlay from './board/MateMomentOverlay'
import MatePatternLayer from './board/MatePatternLayer'
import GameResultCard, { type CardAction } from './GameResultCard'
import MatePatternCard from './MatePatternCard'

/** Overlays for the board wrapper (siblings of the Board, inside the `relative` wrapper). */
export function EndBoardOverlays({ view, flipped, text }: { view: GameEndView; flipped: boolean; text: PlayText }) {
  const theme = useBoardThemeStore((s) => s.theme)
  const { end, moment, match, pattern, king, net } = view
  return (
    <>
      {end?.kind === 'checkmate' && king !== null && (
        <MateMomentOverlay
          phase={moment.phase} variant={moment.variant} view={end.viewer}
          king={king} net={net} flipped={flipped} plateText={text.checkmate} baseDelay={moment.baseDelay}
        />
      )}
      {match && pattern && moment.patternRun > 0 && (
        <MatePatternLayer
          key={moment.patternRun} match={match} flipped={flipped} theme={theme}
          animate={moment.patternAnimate} name={pattern.name.toLocaleUpperCase()}
        />
      )}
    </>
  )
}

/** Result card + pattern card, in the page flow under the board. */
export function EndCards({ view, text, primary, secondary }: { view: GameEndView; text: PlayText; primary?: CardAction | null; secondary?: CardAction | null }) {
  const { end, moment, match, pattern, copy } = view
  if (!end || !copy) return null
  return (
    <>
      <GameResultCard
        copy={copy} view={end.viewer} phase={moment.phase} variant={moment.variant} baseDelay={moment.baseDelay}
        pattern={pattern ? { name: pattern.name, see: text.patternSee, onClick: moment.replayPattern } : null}
        primary={primary} secondary={secondary}
      />
      {match && pattern && moment.patternRun > 0 && (
        <MatePatternCard key={moment.patternRun} match={match} pattern={pattern} text={text} animate={moment.patternAnimate} onReplay={moment.replayPattern} />
      )}
    </>
  )
}

interface StageProps {
  view: GameEndView
  text: PlayText
  position: Position
  lastMove: Move | null
  moveColor?: Color
  onMove?: (m: Move) => void
  flipped: boolean
  label?: string
  /** above the board inside the column (clock bar) */
  top?: ReactNode
  primary?: CardAction | null
  secondary?: CardAction | null
}

/** The full column: board with overlays, then the cards. */
export default function GameStage({ view, text, position, lastMove, moveColor, onMove, flipped, label, top, primary, secondary }: StageProps) {
  const { moment, end, king, tipped, focus } = view
  return (
    <>
      {top}
      <div className="relative" onPointerDown={moment.phase === 'playing' ? moment.skip : undefined}>
        <Board
          position={position} lastMove={lastMove} moveColor={moveColor} onMove={onMove} onIllegalMove={() => playSound('illegal')} flipped={flipped} label={label}
          animateMoves focus={focus} focusAnimate={moment.patternAnimate} tippedKing={tipped}
          stillKing={end?.kind === 'stalemate' && moment.phase !== 'idle' ? king : null}
        />
        <EndBoardOverlays view={view} flipped={flipped} text={text} />
      </div>
      <div className="mt-1 flex justify-end"><SoundToggle /></div>
      <EndCards view={view} text={text} primary={primary} secondary={secondary} />
    </>
  )
}
