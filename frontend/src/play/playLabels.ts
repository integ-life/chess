// Locale-aware labels for the Play page (audit 2026-12-09, batch A1). Pure, so they are unit-tested.
//
// Stored player names are machine tokens kept for compatibility with older rows and the backend
// (which still recognises the bot by the "电脑" prefix): "玩家" = a human player, "电脑(N级)" = the
// server engine at level N, "电脑(离线)" = the in-browser offline bot. They are never shown raw.
import { fillMessage, type PlayText } from '../playI18n'
import type { Color } from '../chess/types'

export const STORED_PLAYER = '玩家'
export const STORED_OFFLINE_BOT = '电脑(离线)'
export function storedBotName(level: number): string {
  return `电脑(${level}级)`
}

/** Level of a stored bot name, 0 for the offline bot, null for anything that is not a bot. */
export function botLevelFromName(name: string): number | null {
  if (name === STORED_OFFLINE_BOT) return 0
  const m = /^电脑\s*[(（]\s*(\d+)\s*级\s*[)）]$/.exec(name.trim())
  return m ? Number(m[1]) : null
}

/**
 * A stored player name for display. `botLevel` (from an online match, A2's field) wins over the
 * legacy name. Real user names pass through unchanged.
 */
export function displayPlayerName(name: string | undefined, text: PlayText, botLevel?: number | null): string {
  if (botLevel !== undefined && botLevel !== null && botLevel > 0) return fillMessage(text.computerLevel, { n: botLevel })
  const raw = (name ?? '').trim()
  if (!raw) return ''
  if (raw === STORED_PLAYER) return text.player
  const level = botLevelFromName(raw)
  if (level === 0) return text.offlineBot
  if (level !== null) return fillMessage(text.computerLevel, { n: level })
  if (raw === '电脑' || raw.startsWith('电脑')) return text.computer
  if (raw === '对手') return text.opponent
  return raw
}

/** "White: Stockfish level 3" style fallback when a side has no name. */
export function sideName(name: string | undefined, color: Color, text: PlayText, botLevel?: number | null): string {
  return displayPlayerName(name, text, botLevel) || (color === 'r' ? text.white : text.black)
}

/** Full moves from plies: 7 plies = 4 moves. */
export function fullMoves(plies: number): number {
  return Math.ceil(Math.max(0, plies) / 2)
}

export function moveCountLabel(plies: number, text: PlayText): string {
  const n = fullMoves(plies)
  return n === 1 ? text.moveCountOne : fillMessage(text.moveCount, { n })
}

export function resultLabel(result: string, text: PlayText): string {
  if (!result || result === '*') return text.unfinished
  return result.replace('1/2-1/2', '½–½').replace('1-0', '1–0').replace('0-1', '0–1')
}

export function formatDate(at: number, locale: string): string {
  try {
    return new Date(at).toLocaleDateString(locale)
  } catch {
    return new Date(at).toLocaleDateString()
  }
}

export type TitleKind = 'game' | 'continued'

/** Default title in the user's language, written when the game is created. */
export function defaultGameTitle(
  opts: { kind?: TitleKind; mode: 'ai' | 'hotseat'; aiLevel: number; localBot?: boolean; at: number; locale: string },
  text: PlayText,
): string {
  const date = formatDate(opts.at, opts.locale)
  if (opts.kind === 'continued') return fillMessage(text.titleContinued, { date })
  if (opts.mode === 'ai') {
    const opponent = opts.localBot ? text.offlineBot : fillMessage(text.computerLevel, { n: opts.aiLevel })
    return fillMessage(text.titleVsComputer, { opponent, date })
  }
  return fillMessage(text.titleGame, { date })
}

/** A saved title for display: old auto titles ("对局 12/9/2026", "在线对局 …", "推演续战 …") are relocalised. */
export function displayGameTitle(title: string | undefined, createdAt: number, locale: string, text: PlayText): string {
  const raw = (title ?? '').trim()
  if (!raw) return text.untitled
  if (locale === 'zh-CN') return raw
  const m = /^(对局|在线对局|推演续战)\s+(.+)$/.exec(raw)
  if (!m) return raw
  const date = formatDate(createdAt, locale)
  return m[1] === '推演续战' ? fillMessage(text.titleContinued, { date }) : fillMessage(text.titleGame, { date })
}

/** Engine score from White's side: "+0.35" or "White mates in 3". */
export function formatScore(score: { cp?: number; mate?: number } | null, text: PlayText): string | null {
  if (!score) return null
  if (score.mate !== undefined && score.mate !== 0) {
    return score.mate > 0
      ? fillMessage(text.mateIn, { side: text.white, n: score.mate })
      : fillMessage(text.mateIn, { side: text.black, n: -score.mate })
  }
  if (score.cp === undefined) return null
  const v = score.cp / 100
  return `${v > 0 ? '+' : ''}${v.toFixed(2)}`
}

/** Public-list category values are stored server-side in Chinese; these are their labels. */
export const HISTORY_CATEGORIES = [
  ['开局', 'catOpening'],
  ['中局', 'catMiddlegame'],
  ['残局', 'catEndgame'],
  ['战术题', 'catTactics'],
  ['精选', 'catFeatured'],
  ['赛事实战', 'catTournament'],
  ['社区棋谱', 'catCommunity'],
] as const satisfies readonly (readonly [string, keyof PlayText])[]

export function categoryLabel(value: string, text: PlayText): string {
  const hit = HISTORY_CATEGORIES.find(([v]) => v === value)
  return hit ? text[hit[1]] : value
}
