// The epic end-of-game moment on the chess board (epic moments design §3): builds the canvas scene from the
// end view and hands it to the shared host (moment/EpicMoment). Mounted inside the Board's `relative` wrapper,
// like the other end overlays; it finds the wrapper through an invisible anchor, so every surface (play,
// review, guest board) gets it without passing refs around.
import { useEffect, useMemo, useRef, useState } from 'react'
import { stopGroup } from '../../audio'
import type { Color, Square } from '../../chess/types'
import { opposite } from '../../chess/types'
import { chessMomentKind, chessVoiceIds, patternTitle, type ChessMomentKind } from '../../moment/chessTiming'
import { hashSeed, type MomentScene } from '../../moment/engine'
import EpicMoment from '../../moment/EpicMoment'
import { MOMENT_GROUP, momentLite, type MomentAction } from '../../moment/host'
import { momentModule, preloadVoices } from '../../moment/loader'
import type { GameEndView } from '../../play/useGameEndView'
import { fillMessage, type PlayText } from '../../playI18n'
import { squareXY } from './geometry'

const centre = (s: Square, flipped: boolean) => {
  const p = squareXY(s, flipped)
  return { x: p.x + 50, y: p.y + 50 }
}

/** Title and the line under the band, in the UI language (design §3.1-§3.4). */
export function momentWords(kind: ChessMomentKind, view: GameEndView, text: PlayText): { title: string; line: string } {
  const end = view.end!
  const score = view.copy?.score ?? ''
  const side = (c: Color | null) => (c === 'r' ? text.white : c === 'b' ? text.black : '')
  const winner = side(end.winner)
  const loser = side(end.winner ? opposite(end.winner) : null)
  const join = (a: string) => (a && score ? `${a} · ${score}` : a || score)
  const youWin = end.viewer === 'winner'
  switch (kind) {
    case 'checkmate':
      return {
        title: text.checkmate,
        line: end.viewer === 'loser' ? text.momentAgain : join(youWin ? text.momentYouWin : fillMessage(text.sideWins, { side: winner })),
      }
    case 'stalemate':
      return { title: text.momentStalemate, line: join(text.momentDraw) }
    case 'draw': {
      const why = end.kind === 'threefold' ? text.drawThreefold : end.kind === 'fifty-move' ? text.drawFiftyMove : end.kind === 'insufficient-material' ? text.drawInsufficient : text.momentByAgreement
      return { title: text.momentDraw, line: join(why) }
    }
    default: {
      if (end.viewer === 'loser') return { title: kind === 'resign' ? text.momentResigned : kind === 'timeout' ? text.momentFlagFell : text.gameOver, line: '' }
      const why = fillMessage(kind === 'resign' ? text.resignNeutral : kind === 'timeout' ? text.timeoutNeutral : text.abandonedNeutral, { loser })
      return { title: youWin ? text.momentYouWin : fillMessage(text.sideWins, { side: winner }), line: join(why) }
    }
  }
}

/** The colours the Board uses for this side's pieces on the current theme. */
function pieceColours(wrap: HTMLElement | null, color: Color): { fill: string; stroke: string } {
  const fallback = color === 'r' ? { fill: '#fffdf5', stroke: 'rgba(55,32,18,.58)' } : { fill: '#202020', stroke: 'rgba(255,253,245,.24)' }
  const el = wrap?.querySelector(`.chess-piece--${color}`)
  if (!el || typeof getComputedStyle !== 'function') return fallback
  const cs = getComputedStyle(el)
  return { fill: cs.fill && !cs.fill.startsWith('url') && cs.fill !== 'none' ? cs.fill : fallback.fill, stroke: cs.stroke && cs.stroke !== 'none' ? cs.stroke : fallback.stroke }
}

export default function ChessMoment({ view, flipped, text, primary }: { view: GameEndView; flipped: boolean; text: PlayText; primary?: () => MomentAction | null }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const wrapRef = useRef<HTMLElement | null>(null)
  const { end, moment, subject, final, locale } = view
  const kind = chessMomentKind(end)
  const key = end ? `${end.kind}:${end.finalPly}:${end.winner ?? '-'}` : ''
  const playing = moment.phase === 'playing' && kind !== null && subject !== null
  const zh = locale === 'zh-CN'
  const named = kind === 'checkmate' && end?.viewer !== 'loser' && view.match ? view.match.id : null
  const voices = useMemo(() => (kind && end ? chessVoiceIds(kind, end.viewer, named, zh) : []), [kind, end, named, zh])

  // this ending's own lines at T0 (the generic ones came with the chunk); stop the moment's sound when the game changes
  useEffect(() => {
    if (playing && voices.length) preloadVoices(voices)
  }, [playing, voices])
  useEffect(() => () => stopGroup(MOMENT_GROUP, 140), [key])

  const [scene, setScene] = useState<{ key: string; scene: MomentScene } | null>(null)
  const sceneKey = `${key}:${moment.startedAt}`
  useEffect(() => {
    wrapRef.current = (anchor.current?.parentElement as HTMLElement | null) ?? null
    if (!playing || !end || !kind || subject === null || !view.ready || scene?.key === sceneKey) return
    const mod = momentModule()
    if (!mod) return
    const words = momentWords(kind, view, text)
    const upper = (s: string) => s.toLocaleUpperCase(locale)
    const piece = final?.board[subject]
    const colours = pieceColours(wrapRef.current, piece?.color ?? (end.winner ? opposite(end.winner) : 'r'))
    const net = kind === 'checkmate' ? [...new Set([subject, ...view.net])].map((s) => centre(s, flipped)) : []
    setScene({
      key: sceneKey,
      scene: mod.buildChessScene({
        kind,
        view: end.viewer,
        pattern: named && view.pattern ? { id: named, title: upper(patternTitle(view.pattern.name)) } : null,
        king: centre(subject, flipped),
        checker: kind === 'checkmate' && end.finalMove ? centre(end.finalMove.to, flipped) : null,
        net,
        kingFill: colours.fill,
        kingStroke: colours.stroke,
        title: upper(words.title),
        kicker: upper(text.checkmate),
        line: words.line,
        voices,
        seed: hashSeed(key),
        reduced: moment.reduced,
        variant: moment.variant === 'short' ? 'short' : 'full',
        lite: momentLite(),
      }),
    })
    // the scene is built once per run (key + start); later renders of the same run reuse it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, sceneKey, view.ready])

  const live = playing && scene?.key === sceneKey ? scene.scene : null
  return (
    <>
      <span ref={anchor} hidden aria-hidden="true" />
      {live && (
        <EpicMoment
          scene={live}
          startedAt={moment.startedAt}
          delayMs={moment.baseDelay}
          wrapRef={wrapRef}
          boardSurface={(wrap) => wrap.querySelector('svg.chess-board')}
          boardUnits={800}
          sfxName={(n) => `moment.${n}`}
          onSkip={moment.skip}
          pill={end?.viewer === 'loser' && moment.variant !== 'short'}
          primary={primary}
          lite={momentLite()}
        />
      )}
    </>
  )
}
