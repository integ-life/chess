// Pure game-end resolver (contract: /tmp/agent-tasks/xq-mate-openings/design.md §0.2 A).
// 将死 / Checkmate is shown ONLY for kind === 'checkmate', and that kind comes only from the local
// kernel, never from a server string alone. Chess stalemate is a DRAW (winner = null) whatever
// match.result says. Resign / timeout / agreed draw are neither.
import { gameStatus, type GameStatus } from './movegen'
import type { Color, Move, Position } from './types'
import { opposite } from './types'

export type EndKind = 'checkmate' | 'stalemate' | 'resign' | 'timeout' | 'draw-agreement' | 'unknown'

export interface GameEnd {
  kind: EndKind
  /** null for draws (stalemate, agreement) and unknown */
  winner: Color | null
  viewer: 'winner' | 'loser' | 'neutral'
  /** moves.length at the end */
  finalPly: number
  finalMove: Move | null
}

export interface MatchEndInfo { status: string; result: string; resultReason?: string }

function winnerFromResult(result: string): Color | null {
  if (result === '1-0') return 'r'
  if (result === '0-1') return 'b'
  return null
}

/**
 * localStatus = gameStatus(final position); turn = side to move in the final position.
 * match = online match, or null for local play. viewerColor: online match.playerColor, bot
 * config.playerColor; hotseat, spectating and review pass null. Returns null while the game runs.
 */
export function resolveGameEnd(
  localStatus: GameStatus, turn: Color, finalPly: number, finalMove: Move | null,
  match: MatchEndInfo | null,
  viewerColor: Color | null,
): GameEnd | null {
  const make = (kind: EndKind, winner: Color | null): GameEnd => ({
    kind, winner, finalPly, finalMove,
    viewer: viewerColor === null || winner === null ? 'neutral' : winner === viewerColor ? 'winner' : 'loser',
  })
  if (localStatus === 'checkmate') return make('checkmate', opposite(turn))
  if (localStatus === 'stalemate') return make('stalemate', null)
  if (!match || match.status !== 'finished') return null
  const reason = match.resultReason ?? ''
  if (reason === 'resign' || reason === 'timeout') return make(reason, winnerFromResult(match.result))
  if (reason === 'draw-agreement' || reason === 'draw') return make('draw-agreement', null)
  if (reason === 'checkmate' || reason === 'stalemate') {
    // the server claims a board end the local position does not show: never stamp it
    console.warn(`gameEnd: server says ${reason} but the local position is ${localStatus}`)
  }
  return make('unknown', null)
}

/** Convenience for a final position: resolveGameEnd with the kernel status filled in. */
export function resolveGameEndAt(final: Position, finalPly: number, finalMove: Move | null, match: MatchEndInfo | null, viewerColor: Color | null): GameEnd | null {
  return resolveGameEnd(gameStatus(final), final.turn, finalPly, finalMove, match, viewerColor)
}

/** PGN result for a local game: '*' while ongoing, '1/2-1/2' for stalemate. */
export function resultFromPosition(pos: Position): '1-0' | '0-1' | '1/2-1/2' | '*' {
  const status = gameStatus(pos)
  if (status === 'ongoing') return '*'
  if (status === 'stalemate') return '1/2-1/2'
  return pos.turn === 'b' ? '1-0' : '0-1'
}
