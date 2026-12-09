import { useI18n } from '../i18n'
import { playMessages } from '../playI18n'

interface MoveListProps {
  // moves in standard notation (SAN); even indexes are White's
  moves: string[]
  // 当前高亮的着数（1-based），undefined 表示最后一步
  current?: number
  onSelect?: (moveIndex: number) => void
  /** the first out-of-book move (1-based ply): a grey bar on its cell and a small label above it */
  exitPly?: number | null
}

export default function MoveList({ moves, current, onSelect, exitPly }: MoveListProps) {
  const { locale } = useI18n()
  const text = playMessages[locale]
  const cur = current ?? moves.length
  const rows: { no: number; red?: string; black?: string }[] = []
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ no: i / 2 + 1, red: moves[i], black: moves[i + 1] })
  }
  const cellClass = (idx: number) =>
    `px-2 py-0.5 rounded cursor-pointer ${
      idx === cur ? 'bg-amber-600 text-white' : 'hover:bg-amber-100'
    }${idx === exitPly ? ' move-exit' : ''}`
  const exitMark = (idx: number) => (idx === exitPly ? <span className="move-exit-label">{text.openingExitMark}</span> : null)
  return (
    <div className="max-h-96 overflow-y-auto font-mono text-sm">
      {rows.length === 0 && <p className="text-gray-400">{text.noMoves}</p>}
      <table>
        <tbody>
          {rows.map((row) => (
            <tr key={row.no}>
              <td className="pr-2 text-right text-gray-400">{row.no}.</td>
              <td>
                {row.red && exitMark(row.no * 2 - 1)}
                {row.red && (
                  <span className={cellClass(row.no * 2 - 1)} onClick={() => onSelect?.(row.no * 2 - 1)}>
                    {row.red}
                  </span>
                )}
              </td>
              <td>
                {row.black && exitMark(row.no * 2)}
                {row.black && (
                  <span className={cellClass(row.no * 2)} onClick={() => onSelect?.(row.no * 2)}>
                    {row.black}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
