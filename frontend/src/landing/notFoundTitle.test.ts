import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyLandingCopy } from './GuestView'
import { en } from './copy'
import zh from './copy/zh-CN'
import type { LandingCopy } from './copy'

describe('404 page title', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('follows the visitor language instead of staying English', () => {
    const doc = { title: 'Page not found | Integ Chess', querySelector: () => null }
    vi.stubGlobal('document', doc)
    const root = { querySelectorAll: () => [] } as unknown as HTMLElement
    applyLandingCopy(root, { ...en, ...zh } as LandingCopy, 'notfound')
    expect(doc.title).toBe('页面不存在 | Integ Chess')
    applyLandingCopy(root, en, 'notfound')
    expect(doc.title).toBe('Page not found | Integ Chess')
  })
})
