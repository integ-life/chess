import { describe, expect, it } from 'vitest'
import { vibrationAllowed } from './sfx'

describe('vibrationAllowed', () => {
  const vibrate = () => true
  it('waits for the first tap where the browser tracks user activation (no blocked-call console error)', () => {
    expect(vibrationAllowed({ vibrate, userActivation: { hasBeenActive: false } })).toBe(false)
    expect(vibrationAllowed({ vibrate, userActivation: { hasBeenActive: true } })).toBe(true)
  })
  it('allows it where user activation is not exposed, never without vibrate', () => {
    expect(vibrationAllowed({ vibrate })).toBe(true)
    expect(vibrationAllowed({})).toBe(false)
    expect(vibrationAllowed(undefined)).toBe(false)
  })
})
