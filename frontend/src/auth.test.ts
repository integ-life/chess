import { afterEach, describe, expect, it, vi } from 'vitest'
import { consumeUnifiedLoginCallback, loginLandingHash, mateLessonHash, parseUnifiedLoginFragment, safeLoginReturn, startUnifiedLogin } from './auth'
import { MATE_PATTERNS } from './chess/matePatterns'

describe('parseUnifiedLoginFragment', () => {
  it('accepts only the unified-login hash callback', () => {
    expect(parseUnifiedLoginFragment('#/?token=local-session')).toEqual({ token: 'local-session' })
    expect(parseUnifiedLoginFragment('#/?auth_error=%E8%AF%B7%E9%87%8D%E8%AF%95')).toEqual({ error: '请重试' })
    expect(parseUnifiedLoginFragment('#/course?token=ignored')).toBeNull()
  })
})

describe('return to the lesson after signing in', () => {
  it('accepts every mate card lesson link and nothing else', () => {
    for (const info of Object.values(MATE_PATTERNS)) expect(safeLoginReturn(mateLessonHash(info.lessonId!)), info.lessonId).toBe(mateLessonHash(info.lessonId!))
    for (const bad of [null, '', '#/', '#/play', 'https://evil.example/#/course/mates?lesson=hook', '#/course/mates?lesson=hook&x=1', '#//evil.example', '#/course/mates?lesson=../x'])
      expect(safeLoginReturn(bad), String(bad)).toBeNull()
  })

  it('lands on the remembered lesson only after a successful sign-in', () => {
    expect(loginLandingHash({ token: 't' }, '#/course/mates?lesson=hook')).toBe('#/course/mates?lesson=hook')
    expect(loginLandingHash({ error: 'denied' }, '#/course/mates?lesson=hook')).toBe('#/')
    expect(loginLandingHash({ token: 't' }, null)).toBe('#/')
    expect(loginLandingHash({ token: 't' }, '#/play')).toBe('#/')
  })

  afterEach(() => { vi.unstubAllGlobals() })

  function stubBrowser(hash: string) {
    const store = (): Storage => {
      const map = new Map<string, string>()
      return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v) }, removeItem: (k: string) => { map.delete(k) }, clear: () => map.clear(), key: () => null, get length() { return map.size } }
    }
    const session = store()
    const replaced: string[] = []
    const assigned: string[] = []
    vi.stubGlobal('sessionStorage', session)
    vi.stubGlobal('localStorage', store())
    vi.stubGlobal('window', {
      location: { hash, pathname: '/', search: '', assign: (url: string) => { assigned.push(url) } },
      history: { replaceState: (_: unknown, __: string, url: string) => { replaced.push(url) } },
    })
    return { session, replaced, assigned, setHash: (next: string) => { (window.location as { hash: string }).hash = next } }
  }

  it('remembers the lesson through the login round trip', () => {
    const browser = stubBrowser('#/play')
    startUnifiedLogin('en', mateLessonHash('dovetail'))
    expect(browser.assigned).toHaveLength(1)
    browser.setHash('#/?token=session-token')
    consumeUnifiedLoginCallback()
    expect(browser.replaced).toEqual(['/#/course/mates?lesson=dovetail'])
    expect(browser.session.getItem('chess.auth.return')).toBeNull()
  })

  it('a plain sign-in clears a stale lesson, and a failed one lands on the home page', () => {
    const browser = stubBrowser('#/')
    startUnifiedLogin('en', mateLessonHash('hook'))
    startUnifiedLogin('en')
    browser.setHash('#/?token=session-token')
    consumeUnifiedLoginCallback()
    expect(browser.replaced).toEqual(['/#/'])

    startUnifiedLogin('en', mateLessonHash('hook'))
    browser.setHash('#/?auth_error=denied')
    consumeUnifiedLoginCallback()
    expect(browser.replaced[1]).toBe('/#/')
    expect(browser.session.getItem('chess.auth.return')).toBeNull()
  })
})

describe('offline cold start keeps the signed-in user (2026-12-09)', () => {
  it('reads the cached user only for the same token', async () => {
    const { readCachedUser } = await import('./auth')
    const store = new Map<string, string>([['chess.auth.user', JSON.stringify({ token: 't1', user: { id: 7, username: 'amy', createdAt: 0 } })]])
    const storage = { getItem: (k: string) => store.get(k) ?? null }
    expect(readCachedUser(storage, 't1')).toMatchObject({ id: 7, username: 'amy' })
    expect(readCachedUser(storage, 't2')).toBeNull()
    expect(readCachedUser(storage, null)).toBeNull()
    expect(readCachedUser({ getItem: () => '{bad json' }, 't1')).toBeNull()
  })
})
