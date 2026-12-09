import { useI18n } from '../i18n'
import { reviewMessages } from '../reviewI18n'

interface Props {
  note: string
  disabled?: boolean
  onChange: (note: string) => void
}

export default function NoteEditor({ note, disabled, onChange }: Props) {
  const { locale } = useI18n()
  const text = reviewMessages[locale]
  return (
    <textarea
      className="h-24 w-full resize-y rounded-md border border-amber-200 p-2 text-sm focus:border-amber-500 focus:outline-none disabled:bg-gray-50"
      placeholder={disabled ? text.noteDisabled : text.notePlaceholder}
      aria-label={text.moveNote}
      value={note}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
