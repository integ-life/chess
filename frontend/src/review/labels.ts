// Pure display helpers for review and Analysis (tested in labels.test.ts).
import { fromFEN } from '../chess/fen'
import { moveFromICCS, moveToDisplay } from '../chess/notation'
import { makeMove } from '../chess/position'
import type { Position } from '../chess/types'
import type { Locale } from '../i18n'
import type { ChipState } from '../opening/chipState'
import type { ReviewMessages } from '../reviewI18n'
import type { VariationNode, VariationTree } from '../stores/exploreStore'

export interface TreeMoveLabel {
  /** standard notation (SAN), e.g. "Nf3", "O-O", "exd8=Q+" */
  san: string
  /** scoresheet move number of this move */
  number: number
  /** true when White made the move */
  white: boolean
}

/**
 * SAN plus move number for every node of an analysis tree. Moves are stored as UCI; this is the only
 * place the tree turns them into text. Numbers follow the root FEN, so a tree that starts mid-game
 * (Analysis opened from a review position) keeps the game's move numbers. Throws on a move that is not
 * UCI; the store checks trees before they reach the page (see checkTree).
 */
export function variationLabels(tree: VariationTree): Map<string, TreeMoveLabel> {
  const labels = new Map<string, TreeMoveLabel>()
  function walk(node: VariationNode, pos: Position) {
    for (const child of node.children) {
      if (!child.move) continue
      const m = moveFromICCS(child.move)
      labels.set(child.id, { san: moveToDisplay(pos, m), number: pos.fullmove ?? 1, white: pos.turn === 'r' })
      walk(child, makeMove(pos, m))
    }
  }
  walk(tree.root, fromFEN(tree.rootFen))
  return labels
}

/**
 * "1. e4" for a White move; "1… e5" for a Black move that opens a line (the first move shown, a
 * variation, or the move right after a variation); a plain "e5" otherwise.
 */
export function moveText(label: TreeMoveLabel, opensLine: boolean): string {
  if (label.white) return `${label.number}. ${label.san}`
  return opensLine ? `${label.number}… ${label.san}` : label.san
}

/** Engine score label, always from White's point of view: "+0.3", "−1.2", "#3" (White mates), "#-2" (Black mates). */
export function evalLabel(scoreCp?: number, scoreMate?: number): string {
  if (scoreMate !== undefined && scoreMate !== 0) return scoreMate > 0 ? `#${scoreMate}` : `#-${-scoreMate}`
  if (scoreCp === undefined) return '—'
  const v = scoreCp / 100
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}`
}

/** White's share of the eval bar, 0..1: sigmoid(cp / 400); a forced mate fills it. */
export function whiteShare(scoreCp?: number, scoreMate?: number): number {
  if (scoreMate !== undefined && scoreMate !== 0) return scoreMate > 0 ? 1 : 0
  if (scoreCp === undefined) return 0.5
  return 1 / (1 + Math.exp(-scoreCp / 400))
}

export interface EngineStatusInput { pending: boolean; depth: number; error: boolean }

/** The engine's status line under the eval bar: "Analysing…" until the first depth arrives. */
export function engineStatus(a: EngineStatusInput, text: ReviewMessages): { text: string; busy: boolean; error: boolean } {
  if (a.error) return { text: text.analysisUnavailable, busy: false, error: true }
  if (a.pending && a.depth === 0) return { text: text.analysing, busy: true, error: false }
  if (a.pending) return { text: text.analysingDepth.replace('{depth}', String(a.depth)), busy: true, error: false }
  return { text: text.analysisDepth.replace('{depth}', String(a.depth)), busy: false, error: false }
}

/**
 * The name the opening chip shows. In Chinese only the ~70 common families have a Chinese name and the
 * variation names are English, so book.ts's "王兵开局 · Wayward Queen Attack" would mix two languages in
 * one phrase. The chip shows the Chinese family alone; the expanded card carries the full English name.
 */
export function chipDisplayName(state: ChipState, locale: Locale): string {
  if (locale !== 'zh-CN' || !state.info.nameZh) return state.name
  return state.info.nameZh.split(' · ')[0]
}
