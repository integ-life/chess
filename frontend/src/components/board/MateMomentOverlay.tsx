// The checkmate moment over the board (design.md §3.1, prototype fable/chess-mate.html).
// Idiom: tournament chess. The annotator's "#" is penned onto the mated king's square and an engraved
// plate reads CHECKMATE. Everything is a CSS animation on one timeline whose zero is the veil
// (`--mate-at`, = max(T0 + 700, Te) - Te); the board below already did the slide and the check flash.
// Mounted as a sibling of the Board inside its `relative` wrapper; pointer-events: none.
import { useId, type CSSProperties } from 'react'
import type { Square } from '../../chess/types'
import type { MomentPhase, MomentVariant } from '../../play/useMateMoment'
import { plateFontSize, platePlacement, squareXY } from './geometry'

interface Props {
  phase: MomentPhase
  variant: MomentVariant
  view: 'winner' | 'loser' | 'neutral'
  king: Square
  /** squares left undimmed: the mating net (pattern pieces, or the checking pieces) */
  net: readonly Square[]
  flipped: boolean
  /** "Checkmate" in the UI language */
  plateText: string
  baseDelay: number
}


export default function MateMomentOverlay({ phase, variant, view, king, net, flipped, plateText, baseDelay }: Props) {
  const uid = useId().replace(/:/g, '')
  if (phase === 'idle') return null
  const k = squareXY(king, flipped)
  const hx = Math.min(k.x + 84, 772), hy = Math.max(k.y + 16, 28)
  const plateY = platePlacement(king, net, flipped)
  const playing = phase === 'playing'
  const holes = [...new Set([king, ...net])]
  const text = plateText.toLocaleUpperCase()
  const cls = ['mate-overlay', `mate-overlay--${view}`, playing ? 'is-playing' : 'is-settled', variant === 'short' ? 'mate-overlay--short' : ''].filter(Boolean).join(' ')
  return (
    <svg viewBox="0 0 800 800" className={cls} style={{ '--mate-at': `${baseDelay}ms` } as CSSProperties} aria-hidden="true">
      {playing && variant === 'full' && (
        <>
          <defs>
            <mask id={`${uid}-spot`}>
              <rect width="800" height="800" fill="#fff" />
              {holes.map((s) => { const p = squareXY(s, flipped); return <rect key={s} x={p.x - 2} y={p.y - 2} width="104" height="104" rx="10" fill="#000" /> })}
            </mask>
          </defs>
          <g mask={`url(#${uid}-spot)`}><rect className="mate-veil" width="800" height="800" rx="10" /></g>
        </>
      )}
      <g className="mate-hash-badge">
        <circle cx={hx} cy={hy} r="25" fill="#b42318" stroke="#fff8e7" strokeWidth="3" />
        <g className="mate-hash" transform={`translate(${hx} ${hy})`}>
          <path pathLength={1} d="M-4 -14 L-9 14" />
          <path pathLength={1} d="M8 -14 L3 14" />
          <path pathLength={1} d="M-13 -5 L14 -5" />
          <path pathLength={1} d="M-15 6 L12 6" />
        </g>
      </g>
      {playing && (
        <g className="mate-plate-wrap">
          <g className="mate-plate">
            <rect className="mate-plate-bg" x="0" y={plateY - 62} width="800" height="124" />
            <line className="mate-plate-rule" x1="40" x2="760" y1={plateY - 46} y2={plateY - 46} />
            <line className="mate-plate-rule" x1="40" x2="760" y1={plateY + 46} y2={plateY + 46} />
            <path className="mate-plate-orn" d={`M400 ${plateY - 54} l8 8 -8 8 -8 -8z M400 ${plateY + 38} l8 8 -8 8 -8 -8z`} />
            {/* letter-spacing adds a trailing gap: shift right by half of it to stay centred */}
            <text className="mate-plate-text" x={400 + Math.round(plateFontSize(text) * 0.15)} y={plateY + 2} fontSize={plateFontSize(text)}>{text}</text>
          </g>
        </g>
      )}
    </svg>
  )
}
