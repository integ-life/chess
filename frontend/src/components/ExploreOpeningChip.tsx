// Analysis page: the opening chip for the line that leads to the selected node (book name, ECO code,
// "out of book at move N"). Same chip as review; it follows the node you click in the variation tree.
import { useMemo } from 'react'
import { moveFromICCS } from '../chess/notation'
import { useI18n } from '../i18n'
import { openingChipState } from '../opening/chipState'
import { useOpeningTrace } from '../opening/useOpeningTrace'
import { playMessages } from '../playI18n'
import { findPath, type VariationTree } from '../stores/exploreStore'
import OpeningChip from './OpeningChip'

function pathMoves(tree: VariationTree, nodeId: string): string[] {
  const path = findPath(tree.root, nodeId) ?? [tree.root]
  return path.flatMap((node) => (node.move ? [node.move] : []))
}

export default function ExploreOpeningChip({ tree, currentNodeId }: { tree: VariationTree; currentNodeId: string }) {
  const { locale } = useI18n()
  const uci = useMemo(() => pathMoves(tree, currentNodeId), [tree, currentNodeId])
  const moves = useMemo(() => uci.map(moveFromICCS), [uci])
  const trace = useOpeningTrace(tree.rootFen, moves)
  const chip = openingChipState(trace, moves.length, locale)
  if (!chip) return null
  return (
    <div className="mb-2" data-testid="explore-opening-chip">
      <OpeningChip key={chip.info.id} state={chip} text={playMessages[locale]} locale={locale} />
    </div>
  )
}
