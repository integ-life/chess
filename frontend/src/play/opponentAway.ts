import type { OnlineMatch } from '../api/client'

/** Milliseconds until the viewer may claim the win (0 = now), or null when the opponent is not away. */
export function awayCountdown(match: Pick<OnlineMatch, 'status' | 'opponentAway' | 'opponentClaimAtMs'>, serverNowMs: number): number | null {
  if (match.status !== 'active' || !match.opponentAway || !match.opponentClaimAtMs) return null
  return Math.max(0, match.opponentClaimAtMs - serverNowMs)
}

/** 95 000 → "1:35" (rounded up, so it never shows 0:00 before the claim opens). */
export function formatCountdown(ms: number | null): string {
  const total = Math.max(0, Math.ceil((ms ?? 0) / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
