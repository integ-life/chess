// Test helper: a recording stand-in for CanvasRenderingContext2D (vitest runs without a DOM or canvas).
// Every method call and property write is logged with rounded numbers, so two renders can be compared.

type Log = string[]

function fmt(v: unknown): string {
  if (typeof v === 'number') return Number.isFinite(v) ? v.toFixed(3) : String(v)
  if (Array.isArray(v)) return `[${v.map(fmt).join(',')}]`
  if (v && typeof v === 'object') return (v as { __id?: string }).__id ?? 'obj'
  return String(v)
}

export function recordingContext(log: Log, width = 780, height = 1688): CanvasRenderingContext2D {
  let transform = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }
  const canvas = { width, height }
  const gradient = () => ({ __id: 'gradient', addColorStop: (o: number, c: string) => log.push(`stop ${fmt(o)} ${c}`) })
  const target: Record<string, unknown> = {
    canvas,
    getTransform: () => ({ ...transform }),
    setTransform: (...a: unknown[]) => {
      if (a.length === 1) transform = { ...(a[0] as typeof transform) }
      else {
        const [aa, b, c, d, e, f] = a as number[]
        transform = { a: aa, b, c, d, e, f }
      }
      log.push(`setTransform ${fmt(a.length === 1 ? Object.values(transform) : a)}`)
    },
    createRadialGradient: (...a: unknown[]) => (log.push(`radial ${fmt(a)}`), gradient()),
    createLinearGradient: (...a: unknown[]) => (log.push(`linear ${fmt(a)}`), gradient()),
    measureText: (s: string) => ({ width: s.length * 10 }),
  }
  return new Proxy(target, {
    get(t, key: string) {
      if (key in t) return t[key]
      return (...a: unknown[]) => {
        log.push(`${key} ${fmt(a)}`)
      }
    },
    set(t, key: string, value) {
      t[key] = value
      log.push(`${key}=${fmt(value)}`)
      return true
    },
  }) as unknown as CanvasRenderingContext2D
}

/** Install document.createElement('canvas') and Path2D stand-ins for the sprite code. */
export function installFakeCanvas(): void {
  const g = globalThis as unknown as Record<string, unknown>
  g.Path2D ??= class {
    __id = 'path'
  }
  if (!g.document) {
    g.document = {
      createElement: () => {
        const el: Record<string, unknown> = { width: 0, height: 0, __id: 'sprite' }
        const sink: Log = []
        el.getContext = () => recordingContext(sink, el.width as number, el.height as number)
        return el
      },
    }
  }
}
