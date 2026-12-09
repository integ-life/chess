// The opening chip state for a node in an Analysis tree: trace the moves from the root to the node through
// the book and ask chipState for that ply. Pure; ExploreOpeningChip renders it.
import { moveFromICCS } from '../chess/notation'
import type { Move } from '../chess/types'
import type { Locale } from '../i18n'
import { traceOpening, type OpeningTrace } from '../opening/book'
import { openingChipState, type ChipState } from '../opening/chipState'
import { findPath, type VariationTree } from '../stores/exploreStore'

export function pathMoves(tree: VariationTree, nodeId: string): Move[] {
  const path = findPath(tree.root, nodeId) ?? [tree.root]
  return path.flatMap((node) => (node.move ? [moveFromICCS(node.move)] : []))
}

export function chipAt(trace: OpeningTrace | null, moves: readonly Move[], locale: Locale): ChipState | null {
  return openingChipState(trace, moves.length, locale)
}

export function chipForNode(tree: VariationTree, nodeId: string, book: Parameters<typeof traceOpening>[2], locale: Locale): ChipState | null {
  const moves = pathMoves(tree, nodeId)
  return chipAt(traceOpening(tree.rootFen, moves, book), moves, locale)
}
