// Colours and arrow geometry for the named-mate drawing (design.md §4.2), cut down from the xiangqi
// annotation palettes: light (classic), wood (rosewood), dark (neon, starlight).
import type { BoardTheme } from '../../stores/boardThemeStore'
import type { MatePatternMatch } from '../../chess/matePatterns'
import type { Square } from '../../chess/types'
import { squareCenter } from './geometry'

export interface PatternPalette { check: string; guard: string; mount: string; own: string; halo: string }

export function annotationPalette(theme: BoardTheme): PatternPalette {
  if (theme === 'rosewood') return { check: '#ff4d4d', guard: '#7cc0ff', mount: '#fbbf24', own: '#f5e6c8', halo: 'rgb(30 10 5 / .7)' }
  if (theme === 'neon' || theme === 'starlight') return { check: '#f87171', guard: '#60a5fa', mount: '#facc15', own: '#cbd5e1', halo: 'rgb(2 6 23 / .85)' }
  return { check: '#dc2626', guard: '#2563eb', mount: '#d97706', own: '#57534e', halo: 'rgb(255 255 255 / .88)' }
}

export interface ArrowGeom {
  /** shaft path, from just outside the source square to the arrow head base */
  d: string
  /** arrow head polygon points */
  head: string
}

/** Straight arrow between two square centres, pulled back `inset` units at the start; the tip stops `tipBack` short. */
export function arrowGeometry(from: Square, to: Square, flipped: boolean, kind: 'check' | 'control'): ArrowGeom {
  const a = squareCenter(from, flipped), z = squareCenter(to, flipped)
  const len = Math.hypot(z.x - a.x, z.y - a.y) || 1
  const ux = (z.x - a.x) / len, uy = (z.y - a.y) / len
  const inset = 34
  const s = { x: a.x + ux * inset, y: a.y + uy * inset }
  const headLen = kind === 'check' ? 34 : 26, headHalf = kind === 'check' ? 20 : 15
  const back = kind === 'check' ? inset - 4 : 30
  const tip = { x: z.x - ux * back, y: z.y - uy * back }
  const base = { x: tip.x - ux * headLen, y: tip.y - uy * headLen }
  const nx = -uy, ny = ux
  const r = (n: number) => Math.round(n * 10) / 10
  return {
    d: `M${r(s.x)} ${r(s.y)} L${r(base.x + ux * 3)} ${r(base.y + uy * 3)}`,
    head: `${r(tip.x)},${r(tip.y)} ${r(base.x + nx * headHalf)},${r(base.y + ny * headHalf)} ${r(base.x - nx * headHalf)},${r(base.y - ny * headHalf)}`,
  }
}

/** True when `s` lies strictly between a check line's checker and the king (the line already says it). */
export function onCheckLine(match: MatePatternMatch, s: Square): boolean {
  return match.lines.some((ln) => {
    if (ln.kind !== 'check') return false
    const a = squareCenter(ln.from), z = squareCenter(ln.to), p = squareCenter(s)
    const cross = (z.x - a.x) * (p.y - a.y) - (z.y - a.y) * (p.x - a.x)
    const dot = (p.x - a.x) * (z.x - a.x) + (p.y - a.y) * (z.y - a.y)
    return Math.abs(cross) < 1 && dot > 0 && dot < (z.x - a.x) ** 2 + (z.y - a.y) ** 2
  })
}

/** Squares that stay at full opacity while the pattern is drawn: king, pattern pieces, own-blocked escapes. */
export function patternFocus(match: MatePatternMatch): Set<Square> {
  return new Set<Square>([match.king, ...match.pieces.map((p) => p.square), ...match.escapes.filter((e) => e.reason === 'own').map((e) => e.square)])
}
