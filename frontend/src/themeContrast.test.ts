import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
const layout = readFileSync(new URL('./shared-layout.css', import.meta.url), 'utf8')

function block(selector: string) {
  const start = css.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}
function hex(block: string, name: string) {
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  expect(match, name).not.toBeNull()
  return match![1]
}
function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
function squares(theme: string) {
  return ['light', 'dark'].map((kind) => css.match(new RegExp(`\\.chess-board--${theme} \\.board-square-${kind} \\{ fill: (#[0-9a-f]{6})`, 'i'))![1])
}

describe('board themes', () => {
  it('Quantum Neon gives Black a violet, not a red/pink, tint', () => {
    const dark = hex(block('.chess-board--neon'), '--chess-piece-dark')
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(dark.slice(i, i + 2), 16))
    expect(b).toBeGreaterThan(r)
    expect(b).toBeGreaterThan(g)
  })

  it.each(['neon', 'starlight', 'rosewood'])('%s coordinates are readable on both square colours', (theme) => {
    const coord = hex(block(`.chess-board--${theme}`), '--chess-coord')
    const halo = hex(block(`.chess-board--${theme}`), '--chess-coord-halo')
    for (const square of squares(theme)) expect(contrast(coord, square) >= 3 || contrast(halo, square) >= 3, `${theme} ${square}`).toBe(true)
    expect(contrast(coord, halo)).toBeGreaterThan(7)
  })

  it('coordinates take the theme colour and a halo', () => {
    const rule = block('.chess-board .board-coord')
    expect(rule).toContain('fill: var(--chess-coord')
    expect(rule).toContain('paint-order: stroke fill')
  })
})

describe('phone header', () => {
  it('keeps the app nav on one row and trims the update notice on phones', () => {
    const phone = layout.slice(layout.lastIndexOf('@media(max-width:640px)'))
    expect(phone).toMatch(/nav\.app-nav \{[^}]*flex-wrap:nowrap[^}]*overflow-x:auto/)
    expect(phone).toMatch(/\.app-changelog-notice__change \{ display:none; \}/)
  })
})
