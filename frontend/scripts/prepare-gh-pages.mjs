import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'

const meta = JSON.parse(readFileSync('landing/meta.json', 'utf8'))
const partial = (name) => readFileSync(`landing/${name}.html`, 'utf8').trim()
const index = readFileSync('dist/index.html', 'utf8')

function swap(html, from, to) {
  if (!html.includes(from)) throw new Error(`prepare-gh-pages: expected text not found in dist/index.html: ${from.slice(0, 80)}`)
  return html.replaceAll(from, to)
}

const home = partial('home')
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

// /play/: its own static block, title, description, canonical and sharing tags.
let play = swap(index, home, partial('play'))
play = swap(play, escape(meta.home.title), escape(meta.play.title))
play = swap(play, escape(meta.home.description), escape(meta.play.description))
play = swap(play, `"${meta.home.url}"`, `"${meta.play.url}"`)
mkdirSync('dist/play', { recursive: true })
writeFileSync('dist/play/index.html', play)

// 404: same app shell (unknown paths still boot the app for signed-in users), but noindex,
// no canonical, no landing copy.
let notFound = swap(index, home, partial('notfound'))
notFound = swap(notFound, `<title>${escape(meta.home.title)}</title>`, `<title>${escape(meta.notfound.title)}</title>\n    <meta name="robots" content="noindex" />`)
notFound = notFound
  .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
  .split('\n')
  .filter((line) => !/<meta (name|property)="(description|og:[a-z:]+|twitter:[a-z]+)"|<link rel="canonical"/.test(line))
  .join('\n')
writeFileSync('dist/404.html', notFound)

writeFileSync('dist/.nojekyll', '')
