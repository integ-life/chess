import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { languages } from './i18n'
import { reviewMessages } from './reviewI18n'

const CJK = /[㐀-鿿]/
const OTHER_GAME = /(?<!国际)象棋|xiangqi|chinese chess/i
// "red" for White is a xiangqi leftover in any language
const RED_SIDE = /红方|红M|黑M|red's|\bred\b/i

/** Source without comments, so only code and strings are checked. */
function code(path: string): string {
  return readFileSync(new URL(path, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}

describe('review and analysis strings', () => {
  const keys = Object.keys(reviewMessages.en).sort()

  it('every locale has every key, filled in', () => {
    for (const { code: locale } of languages) {
      const table = reviewMessages[locale] as unknown as Record<string, string>
      expect(Object.keys(table).sort(), locale).toEqual(keys)
      for (const key of keys) expect(table[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0)
    }
  })

  it('latin-script locales have no Chinese, and nothing names the other game or calls White red', () => {
    for (const locale of ['en', 'es', 'fr', 'de', 'id'] as const) {
      for (const value of Object.values(reviewMessages[locale])) expect(value, locale).not.toMatch(CJK)
    }
    for (const { code: locale } of languages) {
      for (const value of Object.values(reviewMessages[locale])) {
        expect(value, locale).not.toMatch(OTHER_GAME)
        expect(value, locale).not.toMatch(RED_SIDE)
      }
    }
  })

  it('placeholders match English in every locale', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort()
    for (const { code: locale } of languages) {
      for (const key of keys) {
        const en = reviewMessages.en[key as keyof typeof reviewMessages.en]
        const other = reviewMessages[locale][key as keyof typeof reviewMessages.en]
        expect(holes(other), `${locale}.${key}`).toEqual(holes(en))
      }
    }
  })

  it('the review and Analysis pages and their components hold no hardcoded Chinese', () => {
    for (const file of [
      './pages/ViewerPage.tsx',
      './pages/ExplorePage.tsx',
      './components/VariationTree.tsx',
      './components/NoteEditor.tsx',
      './components/EvalBar.tsx',
      './components/MoveList.tsx',
      './components/SpacedReviewCard.tsx',
      './components/OpeningChip.tsx',
      './stores/exploreStore.ts',
    ]) {
      const src = code(file)
      expect(src, file).not.toMatch(CJK)
      expect(src, file).not.toContain('moveToChinese')
      expect(src, file).not.toContain("toLocaleDateString('zh-CN'")
    }
  })
})
