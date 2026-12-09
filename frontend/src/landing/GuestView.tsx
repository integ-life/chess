import { useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { consumeUnifiedLoginError, startUnifiedLogin } from '../auth'
import { trackEvent } from '../analytics'
import { useI18n } from '../i18n'
import type { Locale } from '../i18n'
import { cachedLandingCopy, en, loadLandingCopy } from './copy'
import type { LandingCopy } from './copy'
import GuestPlay from './GuestPlay'
import PuzzleBoard from './PuzzleBoard'

// Logged-out view. The page text is static HTML in <main id="public"> (frontend/landing/*.html);
// React only swaps its strings for the chosen locale and mounts the live boards into it.

function useLandingCopy(locale: Locale): LandingCopy | null {
  const [state, setState] = useState<{ locale: Locale; copy: LandingCopy } | null>(() => {
    const hit = cachedLandingCopy(locale)
    return hit ? { locale, copy: hit } : null
  })
  useEffect(() => {
    let live = true
    void loadLandingCopy(locale).then((copy) => { if (live) setState({ locale, copy }) })
    return () => { live = false }
  }, [locale])
  return state && state.locale === locale ? state.copy : null
}

/** Fills every data-i18n node, the title and the description; English nodes are left alone on first load. */
export function applyLandingCopy(root: HTMLElement, copy: LandingCopy, view: string) {
  for (const node of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const text = copy[node.dataset.i18n as keyof LandingCopy]
    if (text && node.textContent !== text) node.textContent = text
  }
  if (view === 'home' || view === 'play') {
    const prefix = view === 'home' ? 'h' : 'p'
    const title = copy[`${prefix}.title`]
    if (document.title !== title) document.title = title
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description && description.content !== copy[`${prefix}.desc`]) description.content = copy[`${prefix}.desc`]
  } else if (view === 'notfound') {
    // Same shape as landing/meta.json's notfound title, in the visitor's language.
    const title = `${copy['c.notFound']} | Integ Chess`
    if (document.title !== title) document.title = title
  }
}

function element(id: string): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.getElementById(id)
}

export default function GuestView() {
  const { locale } = useI18n()
  const { pathname } = useLocation()
  const loaded = useLandingCopy(locale)
  const copy = loaded ?? en
  const [els] = useState(() => ({
    pub: element('public'),
    board: element('pub-board'),
    live: element('pub-live'),
    status: element('pub-status'),
    modes: element('pub-modes'),
    signinError: element('pub-signin-error'),
  }))
  const [error] = useState<string | null>(() => consumeUnifiedLoginError())
  const view = els.pub?.dataset.view ?? ''
  const deeplink = pathname !== '/' && view === 'home'

  useEffect(() => {
    if (!els.pub || !loaded) return
    applyLandingCopy(els.pub, loaded, view)
    document.documentElement.classList.remove('i18n-pending')
  }, [els.pub, loaded, view])

  useLayoutEffect(() => {
    els.pub?.classList.toggle('pub--deeplink', deeplink)
  }, [els.pub, deeplink])

  // Layout effect: hide the static stand-ins in the same frame the live parts appear (no layout shift).
  useLayoutEffect(() => {
    for (const el of [els.board, els.live, els.modes]) el?.classList.add('is-live')
    return () => { for (const el of [els.board, els.live, els.modes]) el?.classList.remove('is-live') }
  }, [els])

  useEffect(() => {
    if (error) document.getElementById('pub-signin')?.scrollIntoView({ block: 'center' })
  }, [error])

  // Sign-in buttons and links between / and /play/ are plain HTML; one listener handles them.
  useEffect(() => {
    const pub = els.pub
    if (!pub) return
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-signin], [data-portal]')
      if (!target) return
      if (target.dataset.signin) {
        const from = deeplink && target.dataset.signin === 'card' ? 'deeplink' : target.dataset.signin
        trackEvent('signin_click', { from })
        startUnifiedLogin(locale)
      } else if (target.dataset.portal) {
        trackEvent('portal_go', { to: target.dataset.portal, obj: target.dataset.obj ?? '' })
      }
    }
    pub.addEventListener('click', onClick)
    return () => pub.removeEventListener('click', onClick)
  }, [els.pub, deeplink, locale])

  return (
    <>
      {error && els.signinError && createPortal(<p className="pub-error" role="alert">{error}</p>, els.signinError)}
      {view === 'home' && els.board && els.live && <PuzzleBoard copy={copy} boardEl={els.board} liveEl={els.live} statusEl={els.status} />}
      {view === 'play' && els.board && els.live && <GuestPlay copy={copy} boardEl={els.board} liveEl={els.live} modesEl={els.modes} />}
    </>
  )
}
