import { changelog, type ChangelogEntry, type ChangelogText } from './changelog'
import type { Locale } from './i18n'

/** The first entry of the chess app; older entries belong to the app it was forked from and are kept only as history. */
export const FIRST_CHESS_VERSION = '2026.08.10-international-chess-foundation'

export function visibleEntries(entries: ChangelogEntry[] = changelog): ChangelogEntry[] {
  const first = entries.findIndex((entry) => entry.version === FIRST_CHESS_VERSION)
  return first < 0 ? entries : entries.slice(0, first + 1)
}

/** Chinese for zh-CN when the entry has it; the English base text for every other locale. */
export function changelogText(entry: ChangelogEntry, locale: Locale): ChangelogText {
  return locale === 'zh-CN' && entry.zh ? entry.zh : { title: entry.title, changes: entry.changes }
}
