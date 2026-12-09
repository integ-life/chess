import { createElement, isValidElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Navigate, RouterProvider, createMemoryRouter, type RouteObject } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AuthUser } from './auth'

const auth = vi.hoisted(() => ({ ready: true, user: null as AuthUser | null, token: null as string | null }))
vi.mock('./auth', () => ({ useAuthStore: () => auth, loadCurrentUser: vi.fn(() => Promise.resolve()), logout: vi.fn(), consumeUnifiedLoginError: () => null, startUnifiedLogin: vi.fn() }))
vi.mock('./telemetry', () => ({ telemetry: undefined }))
vi.mock('./offline/syncQueue', () => ({ initSync: vi.fn(), syncNow: vi.fn(), useSyncStore: () => ({ online: true, syncing: false }) }))

const { routes } = await import('./routes')
const { classifyRouteError, RouteErrorView } = await import('./components/RouteError')
const { I18nProvider } = await import('./i18n')
const { default: RouteError } = await import('./components/RouteError')

const RAW_ROUTER_PAGE = /Unexpected Application Error|Hey developer/

function withLocale(language: string) {
  vi.stubGlobal('navigator', { language })
}
afterEach(() => {
  vi.unstubAllGlobals()
  auth.user = null
})

function render(node: ReactElement) {
  return renderToStaticMarkup(createElement(I18nProvider, null, node))
}

/** Route ids are index paths: '1' is the App route, '1-0' the pathless layout around the pages. */
function routeAt(path: string, error: unknown, routeId = '1-0') {
  // hydrationData.errors makes the router render the matching errorElement, as it does after a render throws.
  const router = createMemoryRouter(routes, { initialEntries: [path], hydrationData: { errors: { [routeId]: error } } })
  return render(createElement(RouterProvider, { router }))
}

const root = routes.find((route) => route.path === '/')!
const layout = root.children![0]

describe('route error handling', () => {
  it('gives the app and every page a friendly errorElement and a not-found route', () => {
    expect(isValidElement(root.errorElement)).toBe(true)
    expect(layout.path).toBeUndefined()
    expect(isValidElement(layout.errorElement)).toBe(true)
    const paths = layout.children!.map((route) => (route.index ? '' : route.path))
    expect(paths).toEqual(expect.arrayContaining(['', 'course', 'course/mates', 'course/opening', 'play', 'explore', 'changelog', '*']))
    expect(paths.at(-1)).toBe('*')
  })

  it('hides the engine lab: its path only redirects home', () => {
    const lab = routes.find((route) => route.path === '/engine-lab') as RouteObject
    expect((lab.element as ReactElement).type).toBe(Navigate)
    expect(lab.children).toBeUndefined()
  })

  it('classifies 404s, stale chunks after a deploy, and crashes', () => {
    expect(classifyRouteError({ status: 404, statusText: 'Not Found', internal: true, data: '' })).toBe('notFound')
    expect(classifyRouteError(new TypeError('Failed to fetch dynamically imported module: https://chess.integ.life/assets/x.js'))).toBe('update')
    expect(classifyRouteError(new Error('Importing a module script failed.'))).toBe('update')
    expect(classifyRouteError(new Error('invalid FEN: 3aka3/9'))).toBe('crash')
  })

  it('keeps the header and nav when a page crashes, in English', () => {
    withLocale('en-US')
    auth.user = { id: 1, username: 'Error test', createdAt: 0 }
    const html = routeAt('/course/mates', new Error('invalid FEN: 3aka3/9/4b4'))
    expect(html).not.toMatch(RAW_ROUTER_PAGE)
    expect(html).toContain('Something went wrong on this page')
    expect(html).toContain('Back to the library')
    expect(html).toContain('Reload')
    expect(html).toContain('href="/play"')
    expect(html).toContain('invalid FEN')
  })

  it('shows the crash page in Chinese for a Chinese browser', () => {
    withLocale('zh-CN')
    auth.user = { id: 1, username: 'Error test', createdAt: 0 }
    const html = routeAt('/course/opening', new Error('invalid UCI move: h9g7'))
    expect(html).toContain('这个页面出了点问题')
    expect(html).toContain('回到棋谱库')
    expect(html).not.toMatch(RAW_ROUTER_PAGE)
  })

  it('renders a standalone friendly page when the app shell itself fails', () => {
    withLocale('en-US')
    const html = routeAt('/', new Error('boom'), '1')
    expect(html).toContain('Something went wrong on this page')
    expect(html).toContain('app-shell')
    expect(html).not.toMatch(RAW_ROUTER_PAGE)
  })

  it('shows not found for unknown signed-in paths, without a reload button', () => {
    withLocale('en-US')
    auth.user = { id: 1, username: 'Error test', createdAt: 0 }
    const router = createMemoryRouter(routes, { initialEntries: ['/no-such-page'] })
    const html = render(createElement(RouterProvider, { router }))
    expect(html).toContain('Page not found')
    expect(html).toContain('href="/play"')
    expect(html).not.toContain('>Reload<')
  })

  it('asks for a reload after a deploy removed the page chunk', () => {
    withLocale('de-DE')
    const html = render(createElement(RouteErrorView, { kind: 'update' }))
    expect(html).toContain('Die Website wurde gerade aktualisiert')
    expect(html).toContain('Neu laden')
  })

  it('exports the route errorElement component', () => {
    expect(typeof RouteError).toBe('function')
  })
})
