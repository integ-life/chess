// Small UI pieces for the on-device engine: the "On-device engine" badge, the loading progress
// (only when loading takes over 1 s) and the GPLv3 licence line with source links (2026-12-09).
import { useEffect, useState } from 'react'
import type { Locale } from '../i18n'
import { fillMessage } from '../playI18n'
import { engineMessages } from './engineI18n'
import { STOCKFISH_LICENSE_URL, STOCKFISH_NOTICE_URL, STOCKFISH_SOURCE_URL, STOCKFISH_VERSION, useEngineState } from './localEngine'

export function OnDeviceBadge({ locale, className = '' }: { locale: Locale; className?: string }) {
  const t = engineMessages[locale]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ${className}`}
      data-testid="on-device-badge"
      title={t.onDeviceTitle}
    >
      <svg aria-hidden="true" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <rect height="18" rx="2" width="12" x="6" y="3" />
        <path d="M11 17h2" />
      </svg>
      {t.onDevice}
    </span>
  )
}

/** "Loading engine… 42%" while the engine downloads, once loading has taken over 1 s. */
export function EngineLoadingNote({ locale, className = '' }: { locale: Locale; className?: string }) {
  const engine = useEngineState()
  const [, tick] = useState(0)
  const since = engine.status === 'loading' ? engine.loadingSince : null
  useEffect(() => {
    if (since === null) return
    const left = 1000 - (performance.now() - since)
    if (left <= 0) return
    const timer = window.setTimeout(() => tick((n) => n + 1), left)
    return () => window.clearTimeout(timer)
  }, [since])
  if (since === null || performance.now() - since < 1000) return null
  const t = engineMessages[locale]
  const pct = engine.progress ? Math.min(100, Math.round(engine.progress.percent * 100)) : null
  return (
    <span className={`text-xs text-gray-600 ${className}`} data-testid="engine-loading" role="status">
      {pct === null ? t.loadingNoPercent : fillMessage(t.loading, { pct })}
      {pct !== null && (
        <span aria-hidden="true" className="ml-2 inline-block h-1.5 w-16 overflow-hidden rounded-full bg-amber-100 align-middle">
          <span className="block h-full bg-amber-600" style={{ width: `${pct}%` }} />
        </span>
      )}
    </span>
  )
}

/** Stockfish is GPLv3: name it and link the source and the licence, as lichess does. */
export function EngineLicence({ locale, className = '' }: { locale: Locale; className?: string }) {
  const t = engineMessages[locale]
  return (
    <p className={`text-[11px] text-gray-500 ${className}`} data-testid="engine-licence">
      {fillMessage(t.licence, { version: STOCKFISH_VERSION.split('.')[0] })}
      {' · '}
      <a className="underline hover:text-amber-900" href={STOCKFISH_SOURCE_URL} rel="noreferrer" target="_blank">{t.source}</a>
      {' · '}
      <a className="underline hover:text-amber-900" href={STOCKFISH_LICENSE_URL} rel="noreferrer" target="_blank">{t.licenceText}</a>
      {' · '}
      <a className="underline hover:text-amber-900" href={STOCKFISH_NOTICE_URL} rel="noreferrer" target="_blank">NOTICE</a>
    </p>
  )
}
