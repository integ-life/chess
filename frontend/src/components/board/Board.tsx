import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Color, Move, Piece, Position, Square } from '../../chess/types'
import { FILES, RANKS, fileOf, rankOf, sq } from '../../chess/types'
import { findKing, gameStatus, inCheck, legalMoves } from '../../chess/movegen'
import { useBoardThemeStore } from '../../stores/boardThemeStore'
import { useI18n } from '../../i18n'
import type { Locale } from '../../i18n'
import { deriveSlide, squareXY } from './geometry'
import { movesTo, promotionCells, promotionLabel } from './promotion'

interface BoardProps {
  position: Position
  lastMove?: Move | null
  moveColor?: Color
  onMove?: (m: Move) => void
  /** a piece was selected and the player tapped a square it cannot move to (move sounds: a soft "nope") */
  onIllegalMove?: () => void
  flipped?: boolean
  label?: string
  /** play / review / guest boards: slide the last move, fade the captured piece, flash check (design §1) */
  animateMoves?: boolean
  /** named-mate drawing: pieces NOT in this set step back to 38% */
  focus?: ReadonlySet<Square> | null
  /** fade the bystanders in (true) or show them dimmed at once (false) */
  focusAnimate?: boolean
  /** resignation: the resigning king is laid on its side */
  tippedKing?: { square: Square; animate: boolean } | null
  /** stalemate: grey dashed frame on the stalemated king */
  stillKing?: Square | null
  /** the end-of-game moment draws this piece itself (the falling king): drawn with opacity 0 meanwhile */
  hiddenSquare?: Square | null
}

const BOARD_LABEL: Record<Locale, string> = { 'zh-CN': '国际象棋棋盘', en: 'Chess board', es: 'Tablero de ajedrez', fr: 'Échiquier', de: 'Schachbrett', id: 'Papan catur', ja: 'チェス盤', ko: '체스판' }
// Use the solid Unicode silhouettes for both sides and distinguish sides with
// CSS fill colors. The outlined “white” code points (♔–♙) are hollow shapes,
// so applying a white fill still leaves the pieces looking unfilled.
const GLYPH: Record<string, string> = { rk: '♚', ra: '♛', rc: '♛', rr: '♜', re: '♝', rh: '♞', rp: '♟', bk: '♚', ba: '♛', bc: '♛', br: '♜', be: '♝', bh: '♞', bp: '♟' }

// A stable id per Position object, so a slide wrapper is keyed by the ply it belongs to.
const positionIds = new WeakMap<Position, number>()
let nextPositionId = 1
function positionId(p: Position): number {
  let id = positionIds.get(p)
  if (id === undefined) { id = nextPositionId++; positionIds.set(p, id) }
  return id
}

function PieceText({ piece, x, y, className }: { piece: Piece; x: number; y: number; className?: string }) {
  return (
    <text
      x={x + 50} y={y + 55} textAnchor="middle" dominantBaseline="middle" fontSize="82" strokeWidth="3"
      className={`chess-piece chess-piece--${piece.color}${className ? ` ${className}` : ''}`}
    >
      {GLYPH[piece.color + piece.type]}
    </text>
  )
}

export default function Board({ position, lastMove, moveColor, onMove, onIllegalMove, flipped, label, animateMoves, focus, focusAnimate, tippedKing, stillKing, hiddenSquare }: BoardProps) {
  const [selected, setSelected] = useState<Square | null>(null)
  // promotion picker: open for one position only, so a new position (or losing the move) closes it
  const [promo, setPromo] = useState<{ position: Position; choices: Move[] } | null>(null)
  const theme = useBoardThemeStore((s) => s.theme)
  const { locale } = useI18n()
  const uid = useId().replace(/:/g, '')
  const canMove = moveColor !== undefined && moveColor === position.turn
  const options = useMemo(() => (selected === null || !canMove ? [] : legalMoves(position, selected)), [position, selected, canMove])
  const targets = options.map((m) => m.to)
  const check = useMemo(() => {
    try {
      if (!inCheck(position, position.turn)) return null
      return { square: findKing(position.board, position.turn), mate: gameStatus(position) === 'checkmate' }
    } catch { return null }
  }, [position])

  // The previous committed position, kept in state-safe refs written after commit (StrictMode renders twice).
  const prevRef = useRef<{ position: Position; lastMove: Move | null } | null>(null)
  // prevRef holds the committed position before this one; recompute only when the position changes
  const slide = useMemo(() => {
    const prev = prevRef.current
    return animateMoves && prev ? deriveSlide(prev.position, prev.lastMove, position, lastMove ?? null) : null
  }, [animateMoves, position, lastMove])
  useEffect(() => {
    prevRef.current = { position, lastMove: lastMove ?? null }
  }, [position, lastMove])

  const key = positionId(position)
  const displaySquare = (col: number, row: number) => {
    const file = flipped ? 7 - col : col, rank = flipped ? row : 7 - row
    return sq(file, rank)
  }
  const picking = promo && promo.position === position && canMove ? promo.choices : null
  const closePicker = () => { setPromo(null); setSelected(null) }
  useEffect(() => {
    if (!picking) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPromo(null); setSelected(null) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picking])
  const choose = (m: Move) => { setPromo(null); setSelected(null); onMove?.(m) }
  const click = (s: Square) => {
    if (!canMove) return
    if (picking) { closePicker(); return }
    const hit = selected !== null ? movesTo(options, s) : null
    if (hit && 'play' in hit) { onMove?.(hit.play); setSelected(null); return }
    if (hit) { setPromo({ position, choices: hit.choose }); return }
    const p = position.board[s]
    if (selected !== null && p?.color !== moveColor) onIllegalMove?.()
    setSelected(p?.color === moveColor ? (selected === s ? null : s) : null)
  }

  const slideOf = new Map<Square, { from: Square }>()
  for (const part of slide?.parts ?? []) slideOf.set(part.square, { from: part.from })
  const ms = slide?.durationMs ?? 0
  const lastTo = lastMove?.to
  const lastFrom = lastMove?.from

  const rows: ReactNode[] = []
  const pieces: ReactNode[] = []
  let movers: ReactNode = null
  for (let row = 0; row < RANKS; row++) {
    const squares: ReactNode[] = []
    for (let col = 0; col < FILES; col++) {
      const s = displaySquare(col, row)
      const x = col * 100, y = row * 100
      const p = position.board[s]
      const light = (col + row) % 2 === 0
      const isTarget = targets.includes(s)
      squares.push(
        <g key={s} onClick={() => click(s)} className="cursor-pointer" role="gridcell">
          <rect x={x} y={y} width="100" height="100" className={light ? 'board-square-light' : 'board-square-dark'} />
          {s === lastFrom && <rect x={x} y={y} width="100" height="100" className="chess-last-move" />}
          {s === lastTo && (
            <rect
              key={`to-${key}`} x={x} y={y} width="100" height="100"
              className={`chess-last-move${slide && !slide.reverse ? ' chess-last-move--land' : ''}`}
              style={slide && !slide.reverse ? { animationDelay: `${Math.max(0, ms - 50)}ms` } : undefined}
            />
          )}
          {check?.square === s && (
            <rect
              key={`chk-${key}`} x={x} y={y} width="100" height="100" fill={`url(#${uid}-chk)`}
              className={`board-check-sq${slide && !slide.reverse ? (check.mate ? ' board-check-sq--mate' : ' board-check-sq--hit') : ''}`}
              style={slide && !slide.reverse ? ({ '--chk-at': `${ms + 40}ms` } as CSSProperties) : undefined}
            />
          )}
          {selected === s && <rect x={x + 4} y={y + 4} width="92" height="92" fill="none" stroke="var(--board-selection)" strokeWidth="8" />}
          {isTarget && <circle cx={x + 50} cy={y + 50} r={p ? 43 : 13} fill={p ? 'none' : 'var(--board-target)'} stroke={p ? 'var(--board-capture)' : 'none'} strokeWidth="6" opacity=".8" />}
          {stillKing === s && <rect x={x + 5} y={y + 5} width="90" height="90" rx="8" className="board-still-sq" />}
          {col === 0 && <text x="5" y={y + 15} fontSize="13" opacity=".65" className="board-coord">{rankOf(s) + 1}</text>}
          {row === 7 && <text x={x + 88} y="794" fontSize="13" opacity=".65" className="board-coord">{String.fromCharCode(97 + fileOf(s))}</text>}
        </g>,
      )
      if (!p) continue
      const dim = focus ? !focus.has(s) : false
      const dimClass = dim ? (focusAnimate ? 'pat-bystander pat-bystander--in' : 'pat-bystander') : ''
      const tipped = tippedKing?.square === s
      const pieceClass = [dimClass, tipped ? (tippedKing!.animate ? 'board-king-tip board-king-tip--anim' : 'board-king-tip') : '', hiddenSquare === s ? 'board-piece-hidden' : ''].filter(Boolean).join(' ')
      const moving = slideOf.get(s)
      if (moving) {
        const a = squareXY(moving.from, flipped)
        const style = { '--dx': `${a.x - x}px`, '--dy': `${a.y - y}px`, '--ms': `${ms}ms` } as CSSProperties
        const promotedFrom = slide?.promotedFrom && s === lastTo ? slide.promotedFrom : null
        movers = (
          <>
            {movers}
            <g key={`mv-${key}-${s}`} className="board-move" style={style}>
              {promotedFrom ? (
                <>
                  <PieceText piece={promotedFrom} x={x} y={y} className="board-promo-from" />
                  <g className="board-promo-to" style={{ animationDelay: `${ms}ms` }}><PieceText piece={p} x={x} y={y} className={pieceClass} /></g>
                </>
              ) : <PieceText piece={p} x={x} y={y} className={pieceClass} />}
            </g>
          </>
        )
      } else {
        pieces.push(<PieceText key={`p-${s}`} piece={p} x={x} y={y} className={pieceClass} />)
      }
    }
    rows.push(<g key={row} role="row">{squares}</g>)
  }
  let ghost: ReactNode = null
  if (slide?.ghost) {
    const g = squareXY(slide.ghost.square, flipped)
    ghost = (
      <g key={`ghost-${key}`} className="board-ghost" style={{ animationDelay: `${Math.round(ms * 0.45)}ms` }}>
        <PieceText piece={slide.ghost.piece} x={g.x} y={g.y} />
      </g>
    )
  }

  return (
    <svg viewBox="0 0 800 800" className={`chess-board chess-board--${theme} h-auto w-full select-none`} role="grid" aria-label={label ?? BOARD_LABEL[locale]}>
      <defs>
        <radialGradient id={`${uid}-chk`}>
          <stop offset="0" stopColor="#ef4444" />
          <stop offset=".72" stopColor="#dc2626" stopOpacity=".85" />
          <stop offset="1" stopColor="#b91c1c" stopOpacity=".25" />
        </radialGradient>
      </defs>
      {rows}
      {/* piece layer: drawn after every square so a sliding piece passes over all of them; clicks stay on the squares */}
      <g className="chess-pieces" pointerEvents="none">
        {ghost}
        {pieces}
        {movers}
      </g>
      {picking && (
        <g className="board-promo-picker" data-testid="promotion-picker">
          {/* tap outside the column: cancel (the pawn stays where it was) */}
          <rect x="0" y="0" width="800" height="800" fill="rgba(15, 23, 42, 0.45)" onClick={closePicker} />
          {promotionCells(picking[0].to, flipped, picking.length).map(({ col, row }, i) => {
            const m = picking[i]
            const piece: Piece = { color: position.turn, type: m.promotion ?? 'a' }
            const x = col * 100, y = row * 100
            const name = promotionLabel(locale, m.promotion ?? 'a')
            return (
              <g
                key={m.promotion} role="button" tabIndex={0} aria-label={name} className="cursor-pointer" data-promotion={m.promotion}
                onClick={(e) => { e.stopPropagation(); choose(m) }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(m) } }}
              >
                <title>{name}</title>
                <rect x={x} y={y} width="100" height="100" className={(col + row) % 2 === 0 ? 'board-square-light' : 'board-square-dark'} />
                <circle cx={x + 50} cy={y + 50} r="44" fill="none" stroke="var(--board-selection)" strokeWidth={i === 0 ? 7 : 3} />
                <g pointerEvents="none"><PieceText piece={piece} x={x} y={y} /></g>
              </g>
            )
          })}
        </g>
      )}
    </svg>
  )
}
