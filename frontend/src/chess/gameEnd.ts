// Pure game-end resolver (contract: /tmp/agent-tasks/xq-mate-openings/design.md §0.2 A).
// 将死 / Checkmate is shown ONLY for kind === 'checkmate', and that kind comes only from the local
// kernel, never from a server string alone. Chess stalemate is a DRAW (winner = null) whatever
// match.result says. Resign / timeout / agreed draw are neither.
import { drawReason, type DrawReason } from './draw'
import { gameStatus, type GameStatus } from './movegen'
import type { Color, Move, Position } from './types'
import { opposite } from './types'

export type { DrawReason } from './draw'

/** 'aborted': the server cancelled an online game nobody started (no result, nothing saved).
 *  'abandoned': a player left an online game and stayed away past the reconnect grace; the opponent claimed it. */
export type EndKind = 'checkmate' | 'stalemate' | DrawReason | 'resign' | 'timeout' | 'abandoned' | 'draw-agreement' | 'aborted' | 'unknown'

/** Board status of a whole line: the kernel status, or the automatic draw that ended it. */
export type LineStatus = GameStatus | DrawReason

/**
 * Status of the line's final position, draws included (repetition needs the history). Use it for local
 * games; an online game takes gameStatus(final) until the server detects these draws itself.
 */
export function lineStatus(positions: readonly Position[]): LineStatus {
  const last = positions[positions.length - 1]
  const status = gameStatus(last)
  return status === 'ongoing' ? (drawReason(positions) ?? 'ongoing') : status
}

const DRAW_KINDS: readonly string[] = ['insufficient-material', 'threefold', 'fifty-move'] satisfies DrawReason[]
export function isDrawReason(s: string): s is DrawReason { return DRAW_KINDS.includes(s) }

/** Server resultReason strings for the automatic draws (A2 contract), aliases included. */
const SERVER_DRAW_REASONS: Record<string, DrawReason> = {
  'threefold': 'threefold', 'repetition': 'threefold', 'threefold-repetition': 'threefold',
  'fifty-move': 'fifty-move', 'fifty-moves': 'fifty-move', 'fifty': 'fifty-move',
  'insufficient-material': 'insufficient-material', 'insufficient': 'insufficient-material',
}

export interface GameEnd {
  kind: EndKind
  /** null for draws (stalemate, repetition, fifty moves, insufficient material, agreement) and unknown */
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
 * localStatus = gameStatus(final position), or lineStatus(positions) to include the automatic draws;
 * turn = side to move in the final position.
 * match = online match, or null for local play. viewerColor: online match.playerColor, bot
 * config.playerColor; hotseat, spectating and review pass null. Returns null while the game runs.
 * A local draw reason only ends a local game: an online game ends when the server says so.
 */
export function resolveGameEnd(
  localStatus: LineStatus, turn: Color, finalPly: number, finalMove: Move | null,
  match: MatchEndInfo | null,
  viewerColor: Color | null,
): GameEnd | null {
  const make = (kind: EndKind, winner: Color | null): GameEnd => ({
    kind, winner, finalPly, finalMove,
    viewer: viewerColor === null || winner === null ? 'neutral' : winner === viewerColor ? 'winner' : 'loser',
  })
  if (localStatus === 'checkmate') return make('checkmate', opposite(turn))
  if (localStatus === 'stalemate') return make('stalemate', null)
  if (!match && isDrawReason(localStatus)) return make(localStatus, null)
  if (!match || match.status !== 'finished') return null
  const reason = match.resultReason ?? ''
  if (reason === 'resign' || reason === 'timeout' || reason === 'abandoned') return make(reason, winnerFromResult(match.result))
  if (reason === 'draw-agreement' || reason === 'draw' || reason === 'agreement') return make('draw-agreement', null)
  if (SERVER_DRAW_REASONS[reason]) return make(SERVER_DRAW_REASONS[reason], null)
  if (reason === 'aborted') return make('aborted', null)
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

/** resolveGameEnd for a whole local line (positions[0] = start), automatic draws included. */
export function resolveGameEndLine(positions: readonly Position[], finalMove: Move | null, viewerColor: Color | null): GameEnd | null {
  const final = positions[positions.length - 1]
  return resolveGameEnd(lineStatus(positions), final.turn, positions.length - 1, finalMove, null, viewerColor)
}

/** PGN result for a local line: '*' while ongoing, '1/2-1/2' for stalemate and the automatic draws. */
export function resultFromLine(positions: readonly Position[]): '1-0' | '0-1' | '1/2-1/2' | '*' {
  const final = positions[positions.length - 1]
  const status = lineStatus(positions)
  if (status === 'ongoing') return '*'
  if (status === 'checkmate') return final.turn === 'b' ? '1-0' : '0-1'
  return '1/2-1/2'
}

/** PGN result for a single position (no history, so no repetition): '*' while ongoing, '1/2-1/2' for stalemate. */
export function resultFromPosition(pos: Position): '1-0' | '0-1' | '1/2-1/2' | '*' {
  const status = gameStatus(pos)
  if (status === 'ongoing') return '*'
  if (status === 'stalemate') return '1/2-1/2'
  return pos.turn === 'b' ? '1-0' : '0-1'
}
