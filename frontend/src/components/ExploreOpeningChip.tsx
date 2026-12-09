// Analysis page: the opening chip for the line that leads to the selected node (book name, ECO code,
// "out of book at move N"). Same chip as review; it follows the node you click in the variation tree.
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { useOpeningTrace } from '../opening/useOpeningTrace'
import { playMessages } from '../playI18n'
import { chipAt, pathMoves } from '../qipu/exploreChip'
import type { VariationTree } from '../stores/exploreStore'
import OpeningChip from './OpeningChip'

export default function ExploreOpeningChip({ tree, currentNodeId }: { tree: VariationTree; currentNodeId: string }) {
  const { locale } = useI18n()
  const moves = useMemo(() => pathMoves(tree, currentNodeId), [tree, currentNodeId])
  const trace = useOpeningTrace(tree.rootFen, moves)
  const chip = chipAt(trace, moves, locale)
  if (!chip) return null
  return (
    <div className="mb-2" data-testid="explore-opening-chip">
      <OpeningChip key={chip.info.id} state={chip} text={playMessages[locale]} locale={locale} lessonLink />
    </div>
  )
}
