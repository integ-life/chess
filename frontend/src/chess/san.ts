// SAN (standard algebraic notation) <-> Move, resolved strictly through the legal move generator.
// moveFromSAN throws unless exactly one legal move matches, so a bad book line can never slip in.
import { applyMove, gameStatus, inCheck, legalMoves } from './movegen'
import type { Move, PieceType, Position, Square } from './types'
import { fileOf, rankOf } from './types'

const SAN_PIECE: Record<string, PieceType> = { K: 'k', Q: 'a', R: 'r', B: 'e', N: 'h' }
const PIECE_SAN: Record<PieceType, string> = { k: 'K', a: 'Q', r: 'R', e: 'B', h: 'N', p: '', c: 'Q' }
const PROMO: Record<string, NonNullable<Move['promotion']>> = { Q: 'a', R: 'r', B: 'e', N: 'h' }
const PROMO_SAN: Record<NonNullable<Move['promotion']>, string> = { a: 'Q', r: 'R', e: 'B', h: 'N' }

const squareName = (s: Square) => String.fromCharCode(97 + fileOf(s)) + (rankOf(s) + 1)

export function moveFromSAN(pos: Position, san: string): Move {
  const text = san.trim().replace(/[+#?!]+$/, '').replace(/0/g, 'O')
  const legal = legalMoves(pos)
  const isCastle = (m: Move, kingSide: boolean) => pos.board[m.from]?.type === 'k' && fileOf(m.to) - fileOf(m.from) === (kingSide ? 2 : -2)
  let hits: Move[]
  if (text === 'O-O' || text === 'O-O-O') {
    hits = legal.filter((m) => isCastle(m, text === 'O-O'))
  } else {
    const match = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/.exec(text)
    if (!match) throw new Error(`invalid SAN: ${san}`)
    const [, pieceCh, fromFile, fromRank, toName, promoCh] = match
    const type: PieceType = pieceCh ? SAN_PIECE[pieceCh] : 'p'
    hits = legal.filter((m) => {
      const p = pos.board[m.from]
      if (!p || p.type !== type || squareName(m.to) !== toName) return false
      if (type === 'k' && Math.abs(fileOf(m.to) - fileOf(m.from)) === 2) return false
      if (fromFile && fileOf(m.from) !== fromFile.charCodeAt(0) - 97) return false
      if (fromRank && rankOf(m.from) !== Number(fromRank) - 1) return false
      if ((m.promotion ?? null) !== (promoCh ? PROMO[promoCh] : null)) return false
      return true
    })
  }
  if (hits.length !== 1) throw new Error(`SAN ${san} matches ${hits.length} legal moves`)
  return hits[0]
}

export function moveToSAN(pos: Position, m: Move): string {
  const p = pos.board[m.from]
  if (!p) throw new Error('no piece on from-square')
  let san: string
  if (p.type === 'k' && Math.abs(fileOf(m.to) - fileOf(m.from)) === 2) {
    san = fileOf(m.to) === 6 ? 'O-O' : 'O-O-O'
  } else {
    const capture = !!pos.board[m.to] || (p.type === 'p' && m.to === pos.enPassant)
    if (p.type === 'p') {
      san = (capture ? String.fromCharCode(97 + fileOf(m.from)) + 'x' : '') + squareName(m.to) + (m.promotion ? '=' + PROMO_SAN[m.promotion] : '')
    } else {
      const rivals = legalMoves(pos).filter((x) => x.to === m.to && x.from !== m.from && pos.board[x.from]?.type === p.type)
      let dis = ''
      if (rivals.length) {
        if (!rivals.some((x) => fileOf(x.from) === fileOf(m.from))) dis = String.fromCharCode(97 + fileOf(m.from))
        else if (!rivals.some((x) => rankOf(x.from) === rankOf(m.from))) dis = String(rankOf(m.from) + 1)
        else dis = squareName(m.from)
      }
      san = PIECE_SAN[p.type] + dis + (capture ? 'x' : '') + squareName(m.to)
    }
  }
  const after = applyMove(pos, m)
  if (inCheck(after, after.turn)) san += gameStatus(after) === 'checkmate' ? '#' : '+'
  return san
}

/** Split a PGN movetext ("1. e4 e5 2. Nf3") into SAN tokens. */
export function sanTokens(pgn: string): string[] {
  return pgn.split(/\s+/).filter((t) => t && !/^\d+\.+$/.test(t) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map((t) => t.replace(/^\d+\.+/, ''))
}
