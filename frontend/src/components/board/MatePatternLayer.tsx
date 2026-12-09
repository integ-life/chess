// Named-mate drawing over the board (design.md §4, prototype fable/pattern-lines.html?game=chess).
// Input is exactly a MatePatternMatch: rings on the king and the pattern pieces, the check line(s), the
// guards' control lines, then the escape squares crossed out one by one, then the name on a slim plate.
// The bystander pieces are dimmed by the Board (`focus`). Never blocks input.
import type { CSSProperties } from 'react'
import type { MatePatternMatch, MateRole } from '../../chess/matePatterns'
import type { Square } from '../../chess/types'
import type { BoardTheme } from '../../stores/boardThemeStore'
import { annotationPalette, arrowGeometry, onCheckLine } from './annotations'
import { platePlacement, squareCenter } from './geometry'

interface Props {
  match: MatePatternMatch
  flipped: boolean
  theme: BoardTheme
  /** false: the finished drawing at once (review, reload, reduced motion) */
  animate: boolean
  /** name on the board plate, upper-cased by the caller where the script has case */
  name: string
}

const R = 46
const RING_ORDER: Record<MateRole, number> = { mount: 0, guard: 1, pinner: 1, general: 1, checker: 2 }

export default function MatePatternLayer({ match, flipped, theme, animate, name }: Props) {
  const pal = annotationPalette(theme)
  const style = { '--pat-check': pal.check, '--pat-guard': pal.guard, '--pat-mount': pal.mount, '--pat-own': pal.own, '--pat-halo': pal.halo } as CSSProperties
  const C = (s: Square) => squareCenter(s, flipped)
  const k = C(match.king)

  // one ring per square; a piece with two jobs shows the more specific one (mount > guard > checker)
  const ringFor = new Map<Square, MateRole>()
  for (const p of match.pieces) {
    const cur = ringFor.get(p.square)
    if (cur === undefined || RING_ORDER[p.role] < RING_ORDER[cur]) ringFor.set(p.square, p.role)
  }

  let controlAt = 640
  const lines = match.lines.filter((ln) => ln.kind === 'check' || ln.kind === 'control').map((ln, i) => {
    const kind = ln.kind === 'check' ? 'check' : 'control'
    const g = arrowGeometry(ln.from, ln.to, flipped, kind)
    const at = kind === 'check' ? 200 : controlAt
    const dur = kind === 'check' ? 360 : 240
    if (kind === 'control') controlAt += 120
    const w = kind === 'check' ? 11 : 7
    const head = <polygon className={`pat-head pat-head--${kind}`} points={g.head} stroke="var(--pat-halo)" strokeWidth={3} paintOrder="stroke" style={{ '--at': `${at + dur - 60}ms` } as CSSProperties} />
    return kind === 'check' ? (
      <g key={`l${i}`}>
        <path className="pat-line pat-line--halo pat-draw" d={g.d} pathLength={1} strokeWidth={w + 7} style={{ '--at': `${at}ms`, '--dur': `${dur}ms` } as CSSProperties} />
        <path className="pat-line pat-line--check pat-draw" d={g.d} pathLength={1} strokeWidth={w} style={{ '--at': `${at}ms`, '--dur': `${dur}ms` } as CSSProperties} />
        {head}
      </g>
    ) : (
      <g key={`l${i}`}>
        <path className="pat-line pat-line--halo pat-dots" d={g.d} strokeWidth={w + 6} strokeDasharray="2 15" style={{ '--at': `${at}ms` } as CSSProperties} />
        <path className="pat-line pat-line--control pat-dots" d={g.d} strokeWidth={w} strokeDasharray="2 15" style={{ '--at': `${at}ms` } as CSSProperties} />
        {head}
      </g>
    )
  })

  let escAt = 900
  const escapes = match.escapes.flatMap((e) => {
    // a square the check line already runs through on its way to the king gets no cross: the line says it
    if (e.reason === 'line' && onCheckLine(match, e.square)) return []
    const c = C(e.square)
    const at = escAt
    escAt += 80
    if (e.reason === 'own') {
      return [<rect key={`e${e.square}`} className="pat-own" x={c.x - 44} y={c.y - 44} width="88" height="88" rx="10" style={{ '--at': `${at}ms` } as CSSProperties} />]
    }
    const r = 15
    const d = `M${c.x - r} ${c.y - r}L${c.x + r} ${c.y + r}M${c.x + r} ${c.y - r}L${c.x - r} ${c.y + r}`
    return [
      <g key={`e${e.square}`}>
        <path className="pat-x pat-x--halo" d={d} style={{ '--at': `${at}ms` } as CSSProperties} />
        <path className={`pat-x pat-x--${e.reason === 'guarded' ? 'guarded' : 'line'}`} d={d} style={{ '--at': `${at}ms` } as CSSProperties} />
      </g>,
    ]
  })

  const net = [match.king, ...match.pieces.map((p) => p.square), ...match.escapes.map((e) => e.square)]
  const plateY = platePlacement(match.king, net, flipped, 46)
  const fontSize = Math.round(Math.min(38, 640 / Math.max(1, [...name].length * 0.85)))

  return (
    <svg viewBox="0 0 800 800" className={`pat-layer${animate ? ' is-animated' : ''}`} style={style} aria-hidden="true">
      <circle className="pat-ring pat-king" cx={k.x} cy={k.y} r={R} />
      {[...ringFor].map(([s, role]) => { const c = C(s); return <circle key={`r${s}`} className={`pat-ring pat-${role === 'checker' ? 'checker' : role === 'mount' ? 'mount' : 'guard'}`} cx={c.x} cy={c.y} r={R} /> })}
      {lines}
      {escapes}
      <g className="pat-name-plate">
        <rect x="0" y={plateY - 46} width="800" height="92" />
        <line x1="40" x2="760" y1={plateY - 32} y2={plateY - 32} />
        <line x1="40" x2="760" y1={plateY + 32} y2={plateY + 32} />
        <text x={406} y={plateY + 2} fontSize={fontSize}>{name}</text>
      </g>
    </svg>
  )
}
