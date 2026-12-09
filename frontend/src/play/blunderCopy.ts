import type { Locale } from '../i18n'
import type { BlunderWarning } from '../chess/blunder'
import type { Color, PieceType } from '../chess/types'

// Copy for the obvious-blunder warning on the Play page. zh-CN and English are written by hand;
// the other interface languages fall back to English.

export interface BlunderCopy {
  region: string
  message: (warning: BlunderWarning, move: string, opponent: Color) => string
  undo: string
  dismiss: string
  setting: string
}

// a = queen, e = bishop, h = knight (the project's short codes)
const enPiece: Record<PieceType, string> = { k: 'king', a: 'queen', r: 'rook', e: 'bishop', h: 'knight', p: 'pawn', c: 'piece' }
const zhPiece: Record<PieceType, string> = { k: '王', a: '后', r: '车', e: '象', h: '马', p: '兵', c: '子' }
const enSide: Record<Color, string> = { r: 'White', b: 'Black' }

const en: BlunderCopy = {
  region: 'Blunder warning',
  message: (w, move, opponent) =>
    w.kind === 'mate'
      ? `Careful: this lets ${enSide[opponent]} mate in one (${move})`
      : `Careful: ${enSide[opponent]} can take your ${enPiece[w.piece]} with ${move}`,
  undo: 'Undo',
  dismiss: 'Dismiss',
  setting: 'Warn me about obvious blunders (mate in one, losing a piece)',
}

const zhCN: BlunderCopy = {
  region: '失误提醒',
  message: (w, move) => (w.kind === 'mate' ? `这步之后对方可以 ${move} 一步将死` : `这步之后对方可以 ${move} 吃掉你的${zhPiece[w.piece]}`),
  undo: '悔棋',
  dismiss: '知道了',
  setting: '走出明显失误时提醒我（一步被将死、丢子）',
}

export function blunderCopy(locale: Locale): BlunderCopy {
  return locale === 'zh-CN' ? zhCN : en
}
