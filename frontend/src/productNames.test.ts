import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { changelog, type ChangelogEntry } from './changelog'
import { FIRST_CHESS_VERSION, changelogText, visibleEntries } from './changelogView'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
// 国际象棋 is chess; 象棋 on its own, xiangqi and "Chinese chess" in any language name the other game.
const OTHER_GAME = /(?<!国际)象棋|xiangqi|chinese chess|ajedrez chino|échecs chinois|chinesisches schach|catur (cina|tiongkok)|シャンチー|中国将棋|장기/i
const CJK = /[㐀-鿿]/

describe('product names', () => {
  it('the interface strings name chess in every locale', () => {
    const i18n = read('./i18n.tsx')
    expect(i18n).not.toMatch(OTHER_GAME)
    expect(i18n).toContain("appName:'Échecs'")
    expect(i18n).toContain("curriculumTitle:'Ruta completa de aprendizaje de ajedrez'")
  })

  it('the install manifest is English and says Chess', () => {
    const config = read('../vite.config.ts')
    const manifest = config.slice(config.indexOf('manifest: {'), config.indexOf('workbox:'))
    expect(manifest).toContain("short_name: 'Chess'")
    expect(manifest).toContain("name: 'Integ Chess'")
    expect(manifest).toContain("lang: 'en'")
    expect(manifest).not.toMatch(CJK)
    expect(manifest).not.toMatch(OTHER_GAME)
  })

  it('the shell has no entry into the hidden engine lab', () => {
    expect(read('../index.html')).not.toContain('engine-lab')
    expect(read('./App.tsx')).not.toContain('engine-lab')
  })
})

describe('changelog', () => {
  const shown = visibleEntries()

  it('shows chess history only, ending at the chess baseline', () => {
    expect(shown.at(-1)!.version).toBe(FIRST_CHESS_VERSION)
    expect(shown.length).toBeLessThan(changelog.length)
    expect(shown[0]).toBe(changelog[0])
  })

  it('every shown entry has English base text and a Chinese version, and none names the other game', () => {
    for (const entry of shown) {
      const en = changelogText(entry, 'en')
      expect(`${en.title} ${en.changes.join(' ')}`, entry.version).not.toMatch(CJK)
      expect(entry.zh, entry.version).toBeDefined()
      const zh = changelogText(entry, 'zh-CN')
      expect(zh.changes.length, entry.version).toBe(en.changes.length)
      expect(`${zh.title} ${zh.changes.join(' ')}`, entry.version).toMatch(CJK)
      for (const text of [en, zh]) expect(`${text.title} ${text.changes.join(' ')}`, entry.version).not.toMatch(OTHER_GAME)
    }
  })

  it('falls back to English for other locales and for entries without Chinese', () => {
    const entry: ChangelogEntry = { version: 'v', date: '2026-01-01', title: 'Title', changes: ['Change'] }
    expect(changelogText(entry, 'zh-CN')).toEqual({ title: 'Title', changes: ['Change'] })
    expect(changelogText(shown[0], 'ja').title).toBe(shown[0].title)
    expect(changelogText(shown[0], 'zh-CN').title).toBe(shown[0].zh!.title)
  })

  it('without the baseline entry, every entry is shown', () => {
    const entries: ChangelogEntry[] = [{ version: 'a', date: '2026-01-01', title: 'A', changes: [] }]
    expect(visibleEntries(entries)).toEqual(entries)
  })
})
