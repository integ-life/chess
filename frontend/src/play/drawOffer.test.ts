import { describe, expect, it } from 'vitest'
import type { OnlineMatch } from '../api/client'
import { drawOfferView } from './drawOffer'

type M = Pick<OnlineMatch, 'status' | 'opponentType' | 'playerColor' | 'drawOfferedBy' | 'moves'>
const match = (over: Partial<M> = {}): M => ({ status: 'active', opponentType: 'human', playerColor: 'r', moves: ['e2e4', 'e7e5'], ...over })

describe('drawOfferView', () => {
  it('no controls outside a running game against a person', () => {
    expect(drawOfferView(null, null)).toBe('none')
    expect(drawOfferView(match({ opponentType: 'bot' }), null)).toBe('none') // the computer refuses (409)
    expect(drawOfferView(match({ status: 'finished' }), null)).toBe('none')
    expect(drawOfferView(match({ status: 'waiting' }), null)).toBe('none')
    expect(drawOfferView(match({ playerColor: '' }), null)).toBe('none') // spectator
  })
  it('offer, standing offer, incoming offer', () => {
    expect(drawOfferView(match(), null)).toBe('can-offer')
    expect(drawOfferView(match({ drawOfferedBy: 'r' }), 3)).toBe('offered')
    expect(drawOfferView(match({ drawOfferedBy: 'b' }), null)).toBe('incoming')
    expect(drawOfferView(match({ playerColor: 'b', drawOfferedBy: 'r' }), null)).toBe('incoming')
  })
  it('a declined offer cannot be repeated until a move is made (server: one offer per side per ply)', () => {
    expect(drawOfferView(match(), 3)).toBe('declined')
    expect(drawOfferView(match({ moves: ['e2e4', 'e7e5', 'g1f3'] }), 3)).toBe('can-offer')
  })
})
