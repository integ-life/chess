import { useEffect } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useBoardThemeStore } from '../stores/boardThemeStore'
import { telemetry } from '../telemetry'

export type RouteErrorKind = 'notFound' | 'update' | 'crash'

// A lazy page chunk that is gone after a deploy fails with one of these (Chromium, Safari, Firefox).
const CHUNK_LOAD_FAILED = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i

export function classifyRouteError(error: unknown): RouteErrorKind {
  if (isRouteErrorResponse(error) && error.status === 404) return 'notFound'
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  return CHUNK_LOAD_FAILED.test(message) ? 'update' : 'crash'
}

function errorText(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`.trim()
  if (error instanceof Error) return error.message
  return typeof error === 'string' ? error : ''
}

interface ViewProps {
  kind: RouteErrorKind
  detail?: string
  /** True when the whole app shell failed (no header around this view). */
  standalone?: boolean
}

/** The friendly page shown instead of React Router's developer error screen. */
export function RouteErrorView({ kind, detail, standalone = false }: ViewProps) {
  const { t } = useI18n()
  const theme = useBoardThemeStore((state) => state.theme)
  const title = kind === 'notFound' ? t('routeNotFoundTitle') : t('routeErrorTitle')
  const body = kind === 'notFound' ? t('routeNotFoundBody') : kind === 'update' ? t('routeUpdateBody') : t('routeErrorBody')
  const card = (
    <section className="route-error mx-auto max-w-xl rounded-lg border border-amber-200 bg-white p-6" role="alert">
      <h1 className="text-xl font-bold text-amber-950">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-gray-700">{body}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {kind !== 'notFound' && (
          <button
            className="min-h-11 rounded-md bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-800"
            onClick={() => window.location.reload()}
            type="button"
          >
            {t('reloadPage')}
          </button>
        )}
        <a
          className={`inline-flex min-h-11 items-center rounded-md px-4 py-2 text-sm font-medium ${
            kind === 'notFound' ? 'bg-amber-700 text-white hover:bg-amber-800' : 'border border-amber-300 text-amber-900 hover:bg-amber-100'
          }`}
          href="#/"
        >
          {t('backToLibrary')}
        </a>
      </div>
      {detail && kind === 'crash' && (
        <details className="mt-5 text-xs text-gray-500">
          <summary className="cursor-pointer">{t('errorDetails')}</summary>
          <code className="mt-2 block break-words">{detail}</code>
        </details>
      )}
    </section>
  )
  if (!standalone) return card
  return (
    <div className={`app-shell app-shell--${theme} min-h-screen`}>
      <main className="app-main mx-auto max-w-5xl px-4 py-10">{card}</main>
    </div>
  )
}

/** Route `errorElement`: classifies the thrown error, reports real crashes, and renders the friendly view. */
export default function RouteError({ standalone = false }: { standalone?: boolean }) {
  const error = useRouteError()
  const kind = classifyRouteError(error)
  useEffect(() => {
    if (kind === 'notFound') return
    telemetry?.captureError(error, { code: kind === 'update' ? 'client.chunk_load_failed' : 'client.route_render_failed', handled: true })
  }, [error, kind])
  return <RouteErrorView kind={kind} detail={errorText(error)} standalone={standalone} />
}
