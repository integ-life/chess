import type { Locale } from '../../i18n'
import { en } from './en'
import type { LandingCopy, LandingKey } from './en'

export { en }
export type { LandingCopy, LandingKey }

// Non-English copy is split into small lazy chunks so the entry bundle only
// carries English (which is also what the static HTML shows).
const loaders: Record<Exclude<Locale, 'en'>, () => Promise<{ default: Partial<LandingCopy> }>> = {
  'zh-CN': () => import('./zh-CN'),
  es: () => import('./es'),
  fr: () => import('./fr'),
  de: () => import('./de'),
  id: () => import('./id'),
  ja: () => import('./ja'),
  ko: () => import('./ko'),
}

const keys = Object.keys(en) as LandingKey[]

/** A locale ships only when every string is there; otherwise the whole block stays English. */
export function completeOrEnglish(table: Partial<LandingCopy> | null | undefined): LandingCopy {
  if (!table) return en
  return keys.every((key) => typeof table[key] === 'string' && table[key]!.length > 0) ? (table as LandingCopy) : en
}

const cache = new Map<Locale, LandingCopy>([['en', en]])

export function cachedLandingCopy(locale: Locale): LandingCopy | null {
  return cache.get(locale) ?? null
}

export async function loadLandingCopy(locale: Locale): Promise<LandingCopy> {
  const hit = cache.get(locale)
  if (hit) return hit
  try {
    const mod = await loaders[locale as Exclude<Locale, 'en'>]()
    const table = completeOrEnglish(mod.default)
    cache.set(locale, table)
    return table
  } catch {
    return en
  }
}

export function fill(text: string, vars?: Record<string, string | number>): string {
  let out = text
  for (const [name, value] of Object.entries(vars ?? {})) out = out.replaceAll(`{${name}}`, String(value))
  return out
}
