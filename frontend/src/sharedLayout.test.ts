import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { I18nProvider } from './i18n'
import type { AuthUser } from './auth'
const auth = vi.hoisted(() => ({ ready: true, user: null as AuthUser | null }))
vi.mock('./auth', () => ({ useAuthStore: () => auth, loadCurrentUser: vi.fn(), logout: vi.fn(), consumeUnifiedLoginError: () => null, startUnifiedLogin: vi.fn() }))

function renderShell() {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(I18nProvider, null, createElement(App))))
}
describe('shared family header', () => {
  it('keeps product switching and board appearance available before sign-in', () => {
    auth.user = null
    const html = renderShell()
    // @integ-life/ui 0.7.0 (integ-ui 609fe7e): 48px bar on phones; the logo button opens the switcher, the wordmark is a link to the home page.
    expect(html).toContain('data-ui-version="0.7.0"')
    expect(html).toMatch(/<button[^>]*class="il-control il-switch"/)
    expect(html).toContain('<a class="il-wordmark" href="/">Chess</a>')
    expect(html).toContain('https://snake.integ.life/')
    expect(html).not.toContain('things.integ.life')
    expect(html).not.toContain('context.integ.life')
    expect(html).not.toContain('family.integ.life')
    expect(html).toContain('board-theme-picker__select')
    expect(html).not.toContain('class="il-appearance"')
  })
  it('renders only the family bar for guests: the static public page owns the h1, text and sign-in card', () => {
    auth.user = null
    const html = renderShell()
    expect(html).toContain('app-shell--guest')
    expect(html).not.toContain('min-h-screen')
    expect(html).not.toMatch(/<h1[\s>]/)
    expect(html).not.toContain('<main')
    expect(html).not.toContain('href="/course"')
  })
  it('preserves course and play routes with the authenticated header', () => {
    auth.user = { id: 1, username: 'Shell test', createdAt: 0 }
    const html = renderShell()
    expect(html).toContain('href="/course"')
    expect(html).toContain('href="/play"')
    expect(html).toContain('Shell test')
    expect(html).toContain('<a class="il-wordmark" href="/#/">Chess</a>')
    expect(html.match(/data-ui-version=/g)).toHaveLength(1)
    auth.user = null
  })
})
