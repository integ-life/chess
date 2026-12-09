// Build src/opening/eco/eco-book.json from the lichess-org/chess-openings TSV files (CC0-1.0).
//
//   curl -LO https://raw.githubusercontent.com/lichess-org/chess-openings/<sha>/{a,b,c,d,e}.tsv  (into some dir)
//   npx vite-node scripts/build-eco-book.ts -- <dir-with-tsv> <sha>
//
// Every SAN move is resolved through the app's own legal move generator (exactly one legal match
// or the build fails) and stored as UCI. src/opening/eco/ecoBook.test.ts replays every line again.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { START_FEN, fromFEN } from '../src/chess/fen'
import { applyMove } from '../src/chess/movegen'
import { moveToICCS } from '../src/chess/notation'
import { moveFromSAN, sanTokens } from '../src/chess/san'
import { positionKey } from '../src/chess/epd'

const args = process.argv.slice(2).filter((a) => a !== '--')
const [dir, sha] = args
if (!dir || !sha) throw new Error('usage: build-eco-book.ts <dir> <commit-sha>')

const lines: [string, string, string][] = []
const seen = new Map<string, string>()
const duplicates: string[] = []
for (const f of ['a', 'b', 'c', 'd', 'e']) {
  const rows = readFileSync(join(dir, `${f}.tsv`), 'utf8').split('\n').slice(1).filter(Boolean)
  for (const row of rows) {
    const [eco, name, pgn] = row.split('\t')
    if (!/^[A-E]\d\d$/.test(eco) || !name || !pgn) throw new Error(`bad row: ${row}`)
    let pos = fromFEN(START_FEN)
    const uci: string[] = []
    for (const san of sanTokens(pgn)) {
      const m = moveFromSAN(pos, san)
      uci.push(moveToICCS(m))
      pos = applyMove(pos, m)
    }
    const key = positionKey(pos)
    if (seen.has(key)) duplicates.push(`${eco} ${name} == ${seen.get(key)}`)
    else seen.set(key, `${eco} ${name}`)
    lines.push([eco, name, uci.join(' ')])
  }
}

const out = {
  source: 'https://github.com/lichess-org/chess-openings',
  commit: sha,
  license: 'CC0-1.0 (public domain dedication), see COPYING.txt in the source repository',
  lines,
}
writeFileSync(new URL('../src/opening/eco/eco-book.json', import.meta.url), JSON.stringify(out) + '\n')
console.log(`wrote ${lines.length} lines, ${seen.size} distinct final positions, ${duplicates.length} duplicate positions`)
for (const d of duplicates) console.log('  dup:', d)
