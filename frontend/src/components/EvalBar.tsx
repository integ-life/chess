import { useI18n } from '../i18n'
import { evalLabel, whiteShare } from '../review/labels'
import { reviewMessages } from '../reviewI18n'

interface Props {
  scoreCp?: number
  scoreMate?: number
  depth?: number
  pending?: boolean
}

// Engine score from White's point of view: the light part of the bar is White's share.
export default function EvalBar({ scoreCp, scoreMate, depth, pending }: Props) {
  const { locale } = useI18n()
  const text = reviewMessages[locale]
  const share = whiteShare(scoreCp, scoreMate)
  const label = evalLabel(scoreCp, scoreMate)
  return (
    <div className="flex items-center gap-2" title={text.evalWhiteView}>
      <div
        className="relative h-4 flex-1 overflow-hidden rounded-full border border-gray-400 bg-gray-800"
        role="meter"
        aria-label={text.evalWhiteView}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
        aria-valuetext={label}
      >
        <div
          className="h-full bg-gray-50 transition-[width] duration-300"
          style={{ width: `${share * 100}%` }}
        />
        <div className="absolute inset-y-0 left-1/2 w-px bg-amber-500/70" />
      </div>
      <span className="w-16 text-right font-mono text-xs text-gray-600">
        {label}
        {depth ? <span className="text-gray-400"> d{depth}</span> : null}
        {pending && <span className="animate-pulse text-amber-600">·</span>}
      </span>
    </div>
  )
}
