// Draw by agreement in online games (server: POST /api/online/matches/{id}/draw/{offer,accept,decline}).
// Pure, so every state is unit-tested; PlayPage renders the controls.
import type { OnlineMatch } from '../api/client'

export type DrawOfferView =
  /** no controls: not a running game against a person (the computer refuses draw offers) */
  | 'none'
  /** "Offer draw" */
  | 'can-offer'
  /** my offer stands */
  | 'offered'
  /** my offer at this ply was declined: no new offer until I move (the server allows one per side per move) */
  | 'declined'
  /** the opponent offers: Accept / Decline */
  | 'incoming'

/**
 * @param myOfferPly the ply (moves.length + 1) at which this client last offered in this match, or null
 */
export function drawOfferView(
  match: Pick<OnlineMatch, 'status' | 'opponentType' | 'playerColor' | 'drawOfferedBy' | 'moves'> | null,
  myOfferPly: number | null,
): DrawOfferView {
  if (!match || match.status !== 'active' || match.opponentType !== 'human' || !match.playerColor) return 'none'
  const by = match.drawOfferedBy
  if (by && by !== match.playerColor) return 'incoming'
  if (by === match.playerColor) return 'offered'
  return myOfferPly === match.moves.length + 1 ? 'declined' : 'can-offer'
}
