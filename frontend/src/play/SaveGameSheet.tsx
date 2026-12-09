// In-app save sheet (audit P0-5 / P1-9): replaces the native prompt/confirm pair. A title field and a
// "public" switch that is off unless the player turns it on. On a phone it is a bottom sheet; on a
// desktop a centred dialog.
import { useEffect, useId, useRef, useState } from 'react'
import type { PlayText } from '../playI18n'

export interface SaveGameSheetProps {
  open: boolean
  text: PlayText
  heading: string
  initialTitle: string
  initialPublic: boolean
  onCancel: () => void
  onSave: (opts: { title: string; isPublic: boolean }) => void | Promise<void>
}

export default function SaveGameSheet({ open, text, heading, initialTitle, initialPublic, onCancel, onSave }: SaveGameSheetProps) {
  const [title, setTitle] = useState(initialTitle)
  const [isPublic, setIsPublic] = useState(initialPublic)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const cancelRef = useRef(onCancel)
  cancelRef.current = onCancel
  const ids = useId()

  // reset the fields each time the sheet opens (not on every parent render, or typing would be lost)
  useEffect(() => {
    if (!open) return
    setTitle(initialTitle)
    setIsPublic(initialPublic)
    setBusy(false)
    const t = window.setTimeout(() => input.current?.select(), 30)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') cancelRef.current() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onSave({ title: title.trim() || initialTitle, isPublic })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onCancel}>
      <form
        aria-labelledby={`${ids}-h`}
        aria-modal="true"
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
        data-testid="save-sheet"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => void submit(e)}
        role="dialog"
      >
        <h2 id={`${ids}-h`} className="mb-3 text-base font-semibold text-amber-950">{heading}</h2>
        <label className="mb-1 block text-sm text-gray-600" htmlFor={`${ids}-t`}>{text.titleLabel}</label>
        <input
          id={`${ids}-t`}
          ref={input}
          className="mb-4 w-full rounded-md border border-amber-300 px-3 py-2 text-sm text-amber-950 outline-none focus:border-amber-600"
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          value={title}
        />
        <label className="mb-1 flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-amber-950" htmlFor={`${ids}-p`}>
          {text.makePublic}
          <input
            id={`${ids}-p`}
            checked={isPublic}
            className="h-5 w-5 accent-amber-700"
            onChange={(e) => setIsPublic(e.target.checked)}
            role="switch"
            type="checkbox"
          />
        </label>
        <p className="mb-5 text-xs text-gray-500">{text.publicHint}</p>
        <div className="flex justify-end gap-2">
          <button className="rounded-md border border-amber-300 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100" onClick={onCancel} type="button">
            {text.cancel}
          </button>
          <button className="rounded-md bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-50" disabled={busy} type="submit">
            {text.save}
          </button>
        </div>
      </form>
    </div>
  )
}
