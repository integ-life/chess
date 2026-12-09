import { create } from 'zustand'
import { ApiError, apiUrl, request } from './api/client'
import { clearLocalData } from './offline/db'

export interface AuthUser {
  id: number
  username: string
  createdAt: number
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  ready: boolean
  setSession: (token: string, user: AuthUser) => void
  clearSession: () => void
}

const tokenKey = 'chess.auth.token'
const unifiedLoginMarker = 'chess.auth.unified-login'
const unifiedLoginErrorKey = 'chess.auth.unified-login-error'

function tokenStorage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage
}

// The last confirmed user for the stored token (2026-12-09): a cold start without a connection keeps the
// player signed in, so Play (on-device engine) and the local library work offline.
const cachedUserKey = 'chess.auth.user'

export function readCachedUser(storage: Pick<Storage, 'getItem'> | null, token: string | null): AuthUser | null {
  if (!storage || !token) return null
  try {
    const o = JSON.parse(storage.getItem(cachedUserKey) ?? 'null') as { token?: string; user?: AuthUser } | null
    return o && o.token === token && o.user && typeof o.user.id === 'number' ? o.user : null
  } catch {
    return null
  }
}

function writeCachedUser(token: string | null, user: AuthUser | null) {
  try {
    if (token && user) tokenStorage()?.setItem(cachedUserKey, JSON.stringify({ token, user }))
    else tokenStorage()?.removeItem(cachedUserKey)
  } catch {
    // storage blocked: no offline sign-in, as before
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: tokenStorage()?.getItem(tokenKey) ?? null,
  user: null,
  ready: false,
  setSession: (token, user) => {
    tokenStorage()?.setItem(tokenKey, token)
    writeCachedUser(token, user)
    set({ token, user, ready: true })
  },
  clearSession: () => {
    tokenStorage()?.removeItem(tokenKey)
    writeCachedUser(null, null)
    set({ token: null, user: null, ready: true })
  },
}))

interface AuthResponse {
  token: string
  expiresAt: number
  user: AuthUser
}

export function authToken(): string | null {
  return useAuthStore.getState().token
}

export async function loadCurrentUser(): Promise<void> {
  const token = authToken()
  if (!token) {
    useAuthStore.setState({ ready: true, user: null })
    return
  }
  try {
    if (sessionStorage.getItem(unifiedLoginMarker)) {
      await clearLocalData()
      sessionStorage.removeItem(unifiedLoginMarker)
    }
    const user = await request<AuthUser>('/auth/me')
    writeCachedUser(token, user)
    useAuthStore.setState({ user, ready: true })
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await clearLocalData()
      useAuthStore.getState().clearSession()
      return
    }
    // no connection (or the server is down): keep the last confirmed user for this token
    useAuthStore.setState({ ready: true, user: readCachedUser(tokenStorage(), token) })
  }
}

export async function login(username: string, password: string): Promise<void> {
  const res = await request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  await clearLocalData()
  useAuthStore.getState().setSession(res.token, res.user)
}

export async function register(username: string, password: string): Promise<void> {
  const res = await request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  await clearLocalData()
  useAuthStore.getState().setSession(res.token, res.user)
}

export async function logout(): Promise<void> {
  await request('/auth/logout', { method: 'POST' }).catch(() => undefined)
  await clearLocalData()
  useAuthStore.getState().clearSession()
}

const loginReturnKey = 'chess.auth.return'

/** App hash of a Mates lesson (the mate card's "learn this mate" link). */
export const mateLessonHash = (lessonId: string) => `#/course/mates?lesson=${encodeURIComponent(lessonId)}`

/**
 * Where to land after a unified login, as an app hash ("#/course/mates?lesson=hook"). The login server
 * always sends people back to "#/", so the page remembers the target in sessionStorage. Only course
 * lesson links are accepted, so nothing else can steer the redirect.
 */
export function safeLoginReturn(hash: string | null | undefined): string | null {
  if (!hash) return null
  const match = /^#\/course\/mates\?lesson=([a-z-]{1,40})$/.exec(hash)
  return match ? hash : null
}

/** Starts the unified login. `returnHash` (see safeLoginReturn) is where the app opens once signed in. */
export function startUnifiedLogin(locale: string, returnHash?: string): void {
  const target = safeLoginReturn(returnHash)
  try {
    if (target) sessionStorage.setItem(loginReturnKey, target)
    else sessionStorage.removeItem(loginReturnKey)
  } catch { /* storage blocked: land on the home page as before */ }
  window.location.assign(apiUrl(`/auth/integ/start?ui_locales=${encodeURIComponent(locale)}`))
}

/** The hash to show after the login callback: the remembered lesson after a successful sign-in, else "#/". */
export function loginLandingHash(result: { token?: string; error?: string }, remembered: string | null): string {
  return result.token ? safeLoginReturn(remembered) ?? '#/' : '#/'
}

export function parseUnifiedLoginFragment(fragment: string): { token?: string; error?: string } | null {
  const query = fragment.startsWith('#/?') ? fragment.slice(3) : ''
  if (!query) return null
  const values = new URLSearchParams(query)
  const token = values.get('token')?.trim()
  const error = values.get('auth_error')?.trim()
  if (!token && !error) return null
  return { ...(token ? { token } : {}), ...(error ? { error } : {}) }
}

export function consumeUnifiedLoginCallback(): void {
  const result = parseUnifiedLoginFragment(window.location.hash)
  if (!result) return
  if (result.token) {
    tokenStorage()?.setItem(tokenKey, result.token)
    sessionStorage.setItem(unifiedLoginMarker, '1')
    useAuthStore.setState({ token: result.token, user: null, ready: false })
  }
  if (result.error) sessionStorage.setItem(unifiedLoginErrorKey, result.error)
  const landing = loginLandingHash(result, sessionStorage.getItem(loginReturnKey))
  sessionStorage.removeItem(loginReturnKey)
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${landing}`)
}

export function consumeUnifiedLoginError(): string | null {
  const error = sessionStorage.getItem(unifiedLoginErrorKey)
  sessionStorage.removeItem(unifiedLoginErrorKey)
  return error
}
