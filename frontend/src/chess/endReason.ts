// Pure game-end classifier. "将死 / Checkmate" may only be shown when kind === 'checkmate'.
// Chess: stalemate is a DRAW (never "X胜（困毙）"). Resign / timeout / agreed draw are neither.
// The rules kernel is the authority for checkmate and stalemate whenever a final position is known;
// the server reason is trusted only for resign / timeout / draw agreement.
import { gameStatus } from './movegen'
import type { Color, Position } from './types'
import { opposite } from './types'

export type EndReason = 'checkmate' | 'stalemate' | 'resign' | 'timeout' | 'draw-agreement' | 'other'
export type EndKind = 'checkmate' | 'stalemate' | 'other'
export type GameResult = '1-0' | '0-1' | '1/2-1/2'

export interface GameEnd {
  reason: EndReason
  /** Coarse bucket for UI: only 'checkmate' gets the mate overlay; 'stalemate' is a draw. */
  kind: EndKind
  winner: Color | null
  result: GameResult | null
}

const resultFor = (winner: Color | null): GameResult => winner === null ? '1/2-1/2' : winner === 'r' ? '1-0' : '0-1'

function winnerFromResult(result: string | null | undefined): Color | null | undefined {
  if (result === '1-0') return 'r'
  if (result === '0-1') return 'b'
  if (result === '1/2-1/2' || result === '½-½') return null
  return undefined
}

/** Classify a final position by the kernel alone. null while the game is still going. */
export function classifyPosition(pos: Position): GameEnd | null {
  const status = gameStatus(pos)
  if (status === 'checkmate') {
    const winner = opposite(pos.turn)
    return { reason: 'checkmate', kind: 'checkmate', winner, result: resultFor(winner) }
  }
  if (status === 'stalemate') return { reason: 'stalemate', kind: 'stalemate', winner: null, result: '1/2-1/2' }
  return null
}

/** PGN-style result string for a local game: '*' while ongoing, '1/2-1/2' for stalemate. */
export function resultFromPosition(pos: Position): GameResult | '*' {
  return classifyPosition(pos)?.result ?? '*'
}

export interface GameEndInput {
  /** Final position, if known. When given it overrides any server claim of checkmate/stalemate. */
  position?: Position | null
  /** Server `resultReason` (online payload): 'checkmate' | 'stalemate' | 'resign' | 'timeout' | 'draw' | ... */
  serverReason?: string | null
  /** Server `result`: '1-0' | '0-1' | '1/2-1/2' | '*' */
  serverResult?: string | null
  /** Whether the server says the game is finished. Default: true when serverReason is set. */
  finished?: boolean
}

/**
 * Classify a game end from any surface (bot play, online room, review at the last move).
 * Returns null when the game is not over.
 */
export function classifyGameEnd({ position, serverReason, serverResult, finished }: GameEndInput): GameEnd | null {
  const kernel = position ? classifyPosition(position) : null
  if (kernel) return kernel // the board decides mate and stalemate, whatever the server's result says
  const isFinished = finished ?? (!!serverReason || (serverResult != null && serverResult !== '*'))
  if (!isFinished) return null
  const reason = (serverReason ?? '').toLowerCase()
  const winner = winnerFromResult(serverResult)
  if (reason === 'checkmate' || reason === 'stalemate') {
    // claimed by the server; trust it only when there is no position to check
    if (position) return { reason: 'other', kind: 'other', winner: winner ?? null, result: winner === undefined ? null : resultFor(winner) }
    if (reason === 'stalemate') return { reason: 'stalemate', kind: 'stalemate', winner: null, result: '1/2-1/2' }
    if (winner) return { reason: 'checkmate', kind: 'checkmate', winner, result: resultFor(winner) }
    return { reason: 'other', kind: 'other', winner: null, result: null }
  }
  const named: EndReason =
    reason === 'resign' || reason === 'resignation' ? 'resign'
      : reason === 'timeout' || reason === 'time' || reason === 'flag' ? 'timeout'
        : reason === 'draw' || reason === 'agreement' || reason === 'draw-agreement' || reason === 'agreed' ? 'draw-agreement'
          : 'other'
  if (named === 'draw-agreement') return { reason: named, kind: 'other', winner: null, result: '1/2-1/2' }
  return { reason: named, kind: 'other', winner: winner ?? null, result: winner === undefined ? null : resultFor(winner) }
}
