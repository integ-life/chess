import { useMemo, type ReactNode } from 'react'
import type { VariationNode, VariationTree as Tree } from '../stores/exploreStore'
import { useI18n } from '../i18n'
import { reviewMessages } from '../reviewI18n'
import { moveText, variationLabels } from '../review/labels'

interface Props {
  tree: Tree
  currentNodeId: string
  onSelect: (nodeId: string) => void
  compact?: boolean
}

// Moves in standard notation with move numbers ("1. e4 e5 2. Nf3", "2… Nc6" after a variation);
// side variations are indented blocks under the move they replace.
export default function VariationTree({ tree, currentNodeId, onSelect, compact = false }: Props) {
  const { locale } = useI18n()
  const text = reviewMessages[locale]
  const labels = useMemo(() => variationLabels(tree), [tree])

  function MoveButton({ node, opensLine }: { node: VariationNode; opensLine: boolean }) {
    const label = labels.get(node.id)
    return (
      <button
        className={`rounded px-1.5 py-0.5 ${
          node.id === currentNodeId
            ? 'bg-amber-600 text-white'
            : node.note
              ? 'text-amber-800 underline decoration-dotted hover:bg-amber-100'
              : 'hover:bg-amber-100'
        }`}
        onClick={() => onSelect(node.id)}
        title={node.note || undefined}
        aria-current={node.id === currentNodeId ? 'step' : undefined}
        type="button"
      >
        {label ? moveText(label, opensLine) : node.move}
      </button>
    )
  }

  // the main line from `node`; each sibling of a main-line move becomes an indented block
  function Line({ node, first }: { node: VariationNode; first: boolean }) {
    const elements: ReactNode[] = []
    let cur = node
    let opensLine = first
    while (cur.children.length > 0) {
      const main = cur.children[0]
      elements.push(<MoveButton key={main.id} node={main} opensLine={opensLine} />)
      opensLine = false
      for (const alt of cur.children.slice(1)) {
        elements.push(
          <div key={alt.id} className="my-0.5 ml-4 border-l-2 border-amber-200 pl-2">
            <MoveButton node={alt} opensLine />
            <Line node={alt} first={false} />
          </div>,
        )
        // the main line resumes after the variation, so a Black move there gets its number again
        opensLine = true
      }
      cur = main
    }
    return <div className="inline">{elements}</div>
  }

  if (tree.root.children.length === 0) {
    return <p className="text-sm text-gray-400">{text.treeEmpty}</p>
  }
  return (
    <div className={`${compact ? 'max-h-52' : 'max-h-80'} overflow-y-auto text-sm leading-7`}>
      <button
        className={`rounded px-1.5 py-0.5 ${
          tree.root.id === currentNodeId ? 'bg-amber-600 text-white' : 'text-gray-500 hover:bg-amber-100'
        }`}
        onClick={() => onSelect(tree.root.id)}
        type="button"
      >
        {text.treeStart}
      </button>
      <Line node={tree.root} first />
    </div>
  )
}
