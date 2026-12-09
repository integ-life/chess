// Analysis page: the header card for a study opened from the Library (title, summary, way back).
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { libraryMessages } from '../libraryI18n'
import type { QipuRecord } from '../qipu/format'

export default function LibraryStudyCard({ record }: { record: QipuRecord }) {
  const { locale } = useI18n()
  const text = libraryMessages[locale]
  return (
    <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm" data-testid="library-study-card">
      <p className="text-xs font-medium text-amber-800">{text.fromLibrary}</p>
      <p className="mt-1 font-medium text-amber-950">{record.title}</p>
      <p className="mt-1 leading-5 text-gray-700">{record.summary}</p>
      <Link className="mt-2 inline-block text-xs font-medium text-amber-800 hover:text-amber-950" to="/?tab=resources">
        ← {text.backToLibrary}
      </Link>
    </div>
  )
}
