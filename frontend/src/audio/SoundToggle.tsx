import { useSyncExternalStore } from 'react'
import { useI18n, type Locale } from '../i18n'
import { setSoundEnabled, soundEnabled, subscribeSound } from './sfx'

// "Sound on / off" under the board (also switches the vibration), labelled in the interface language.
const SOUND_TOGGLE_LABELS: Record<Locale, { on: string; off: string; hint: string }> = {
  'zh-CN': { on: '音效开', off: '音效关', hint: '落子声音和振动' },
  en: { on: 'Sound on', off: 'Sound off', hint: 'Move sounds and vibration' },
  es: { on: 'Sonido activado', off: 'Sonido desactivado', hint: 'Sonidos y vibración al mover' },
  fr: { on: 'Son activé', off: 'Son coupé', hint: 'Sons et vibrations des coups' },
  de: { on: 'Ton an', off: 'Ton aus', hint: 'Zuggeräusche und Vibration' },
  id: { on: 'Suara aktif', off: 'Suara mati', hint: 'Suara langkah dan getaran' },
  ja: { on: '効果音オン', off: '効果音オフ', hint: '着手の音と振動' },
  ko: { on: '효과음 켜짐', off: '효과음 꺼짐', hint: '착수 소리와 진동' },
}

export default function SoundToggle({ className = '' }: { className?: string }) {
  const { locale } = useI18n()
  const on = useSyncExternalStore(subscribeSound, soundEnabled, () => true)
  const label = SOUND_TOGGLE_LABELS[locale] ?? SOUND_TOGGLE_LABELS.en
  return (
    <button
      aria-pressed={on}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${on ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-gray-300 bg-white text-gray-500'} ${className}`}
      data-no-translate
      onClick={() => setSoundEnabled(!on)}
      title={label.hint}
      type="button"
    >
      <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 6 6m0-6-6 6" />}
      </svg>
      <span>{on ? label.on : label.off}</span>
    </button>
  )
}
