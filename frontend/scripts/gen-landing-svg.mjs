// One-off generator for the static board pictures in public/landing/ (shown before the
// live board mounts, and to crawlers / no-JS visitors). Same glyphs and classic colours as
// src/components/board/Board.tsx. Run: node scripts/gen-landing-svg.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }

function svg(fen, title) {
  const rows = fen.split(' ')[0].split('/')
  let squares = ''
  let pieces = ''
  rows.forEach((row, r) => {
    let c = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { c += Number(ch); continue }
      const white = ch === ch.toUpperCase()
      pieces += `<text x="${c * 100 + 50}" y="${r * 100 + 55}" class="${white ? 'w' : 'b'}">${GLYPH[ch.toLowerCase()]}</text>`
      c++
    }
  })
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) squares += `<rect x="${c * 100}" y="${r * 100}" width="100" height="100"/>`
  let labels = ''
  for (let r = 0; r < 8; r++) labels += `<text x="5" y="${r * 100 + 15}">${8 - r}</text>`
  for (let c = 0; c < 8; c++) labels += `<text x="${c * 100 + 88}" y="794">${String.fromCharCode(97 + c)}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="480" height="480" role="img"><title>${title}</title>`
    + `<style>.d{fill:#b58863}.l text{font:13px sans-serif;opacity:.65}.p text{font-family:"Arial Unicode MS","Noto Sans Symbols 2","Segoe UI Symbol",serif;font-size:82px;text-anchor:middle;dominant-baseline:middle;paint-order:stroke fill;stroke-width:3}.w{fill:#fffdf5;stroke:rgb(55 32 18 / .58)}.b{fill:#202020;stroke:rgb(255 253 245 / .24)}</style>`
    + `<clipPath id="c"><rect width="800" height="800" rx="32"/></clipPath><g clip-path="url(#c)"><rect width="800" height="800" fill="#f0d9b5"/>`
    + `<g class="d">${squares}</g><g class="l">${labels}</g><g class="p">${pieces}</g></g></svg>\n`
}

mkdirSync('public/landing', { recursive: true })
writeFileSync('public/landing/puzzle-1.svg', svg('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'Puzzle 1: white to move and mate in one'))
writeFileSync('public/landing/start.svg', svg('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'Chess starting position'))
