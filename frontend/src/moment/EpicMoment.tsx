import { useEffect, useRef } from 'react'
import { stopGroup } from '../audio/sfx'
import { NO_CAMERA, type MomentEnv, type MomentScene, type Rect } from './engine'
import { LOOKAHEAD_MS, MOMENT_GROUP, canvasRatio, dueCues, fireCue, rememberLite, wrapperTranslate, type MomentAction } from './host'

// The canvas host of the end-of-game moment (design §1.1, §1.2): one full-viewport <canvas> on <body>, one
// requestAnimationFrame loop while the moment plays, the camera as a CSS transform on the board wrapper and the
// colour drain as a filter on the board column. Nothing is allocated before a game ends; everything is removed
// when the moment settles or is skipped.
//
// - Clock: t = now − startedAt − delayMs, where startedAt is when the sequencer entered `playing`. A scene that
//   arrives late (slow chunk) joins mid-timeline; cues more than 150 ms in the past are dropped.
// - Skip: pointerdown anywhere (not stopped, so a tap on Rematch still presses Rematch) → stopGroup('moment').
//   The floating rematch pill is excluded: pressing it must not unmount it before its click lands.
// - Audio only plays if a gesture has already unlocked it (spectators may watch silently). It never prompts.

interface Props {
  scene: MomentScene
  /** performance.now() when the sequencer entered `playing` */
  startedAt: number
  /** scene clock 0 = startedAt + delayMs */
  delayMs: number
  /** the board wrapper: gets the camera transform */
  wrapRef: React.RefObject<HTMLElement | null>
  /** the board's playing surface inside the wrapper (board units 0..vbw); null = the wrapper itself */
  boardSurface: (wrap: HTMLElement) => Element | null
  /** board units across the surface */
  boardUnits: number
  sfxName: (name: string) => string
  onSkip: () => void
  /** loser: floating rematch pill when the card's primary button is below the fold */
  pill?: boolean
  /** Enter presses the card's primary button once the card is visible */
  primary?: () => MomentAction | null
  lite: boolean
}

export default function EpicMoment({ scene, startedAt, delayMs, wrapRef, boardSurface, boardUnits, sfxName, onSkip, pill, primary, lite }: Props) {
  const skipRef = useRef(onSkip)
  skipRef.current = onSkip
  const primaryRef = useRef(primary)
  primaryRef.current = primary

  useEffect(() => {
    const wrapEl = wrapRef.current
    if (!wrapEl || typeof document === 'undefined') return
    const wrap: HTMLElement = wrapEl
    const column = (wrap.parentElement ?? wrap) as HTMLElement
    const root = document.documentElement
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.dataset.epicMoment = '1'
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:70'
    document.body.append(canvas)
    const ctx = canvas.getContext('2d')
    let W = 0
    let H = 0
    let ratio = 1
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      ratio = canvasRatio(W, H, window.devicePixelRatio, lite)
      canvas.width = Math.round(W * ratio)
      canvas.height = Math.round(H * ratio)
    }
    resize()
    window.addEventListener('resize', resize)

    // geometry: the surface inside the wrapper, measured once untransformed
    const prev = { transform: wrap.style.transform, origin: wrap.style.transformOrigin, filter: column.style.filter, overflowX: root.style.overflowX, willChange: wrap.style.willChange }
    wrap.style.transform = ''
    wrap.style.transformOrigin = '0 0'
    wrap.style.willChange = 'transform'
    root.style.overflowX = 'clip'
    const surface = boardSurface(wrap) ?? wrap
    const w0 = wrap.getBoundingClientRect()
    const s0 = surface.getBoundingClientRect()
    const offset = { x: s0.left - w0.left, y: s0.top - w0.top, w: s0.width || w0.width, h: s0.height || w0.height }
    let applied = { tx: 0, ty: 0, s: 1 }
    let gray = 0

    // rematch pill: only when the card's primary button is below the fold when the moment starts
    let pillEl: HTMLButtonElement | null = null
    const pillAction = pill ? primaryRef.current?.() : null
    if (pillAction) {
      const card = document.querySelector('.result-card .result-card__btn--primary') ?? document.querySelector('.result-card .result-card__btn')
      const below = card ? card.getBoundingClientRect().bottom > window.innerHeight : false
      if (below) {
        pillEl = document.createElement('button')
        pillEl.type = 'button'
        pillEl.className = 'epic-pill'
        pillEl.dataset.noTranslate = ''
        pillEl.dataset.epicPill = '1'
        pillEl.textContent = `${pillAction.label} ↻`
        pillEl.addEventListener('click', () => pillAction.onClick())
        document.body.append(pillEl)
      }
    }

    const cues = scene.cues
    let cueIndex = 0
    let raf = 0
    let frames = 0
    let firstFrame = 0
    let slowChecked = false
    const env: MomentEnv = { W, H, rect: { x: 0, y: 0, w: 0, h: 0 }, unit: 1, cam: NO_CAMERA }

    // set on the wrapper from the first drawn frame until unmount: the Board hides the piece the canvas draws
    // only then (no empty square before the moment starts, no upright flash between the last frame and settle)
    let live = false
    const frame = (now: number) => {
      const t = now - startedAt - delayMs
      if (t >= 0 && !live) {
        live = true
        wrap.dataset.epicLive = '1'
      }
      if (t >= scene.duration) {
        cleanupVisuals()
        return
      }
      // untransformed wrapper position (invert what was applied last frame; the page may have scrolled)
      const wr = wrap.getBoundingClientRect()
      const x0 = wr.left - applied.tx
      const y0 = wr.top - applied.ty
      const rect: Rect = { x: x0 + offset.x, y: y0 + offset.y, w: offset.w, h: offset.h }
      env.W = W
      env.H = H
      env.rect = rect
      env.unit = rect.w / boardUnits
      env.cam = NO_CAMERA
      const cam = t >= 0 ? scene.camera(t, env) : NO_CAMERA
      env.cam = cam
      const { tx, ty } = wrapperTranslate(x0, y0, cam)
      if (tx !== applied.tx || ty !== applied.ty || cam.s !== applied.s) {
        wrap.style.transform = cam.s === 1 && !tx && !ty ? '' : `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${cam.s.toFixed(4)})`
        applied = { tx, ty, s: cam.s }
      }
      if (Math.abs(cam.gray - gray) > 0.004) {
        gray = cam.gray
        column.style.filter = gray > 0.004 ? `grayscale(${gray.toFixed(3)}) brightness(${(1 - gray * 0.12).toFixed(3)})` : prev.filter
      }
      if (ctx) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        ctx.clearRect(0, 0, W, H)
        if (t >= 0) scene.render(t, ctx, env)
      }
      if (t >= -LOOKAHEAD_MS) {
        const { next, due } = dueCues(cues, cueIndex, t)
        cueIndex = next
        for (const { cue, delayMs: d } of due) fireCue(cue, d, sfxName)
      }
      if (pillEl) {
        const q = Math.min(1, Math.max(0, (t - 1000) / 200)) * (1 - Math.min(1, Math.max(0, (t - (scene.duration - 200)) / 200)))
        pillEl.style.opacity = String(q)
        pillEl.style.transform = `translate(-50%, ${((1 - q) * 8).toFixed(1)}px)`
        pillEl.style.pointerEvents = q > 0.5 ? 'auto' : 'none'
      }
      // quality ladder: frames 3–10 average over 20 ms → the next moment of this session is lite
      if (t >= 0) {
        frames++
        if (frames === 3) firstFrame = now
        if (frames === 11 && !slowChecked) {
          slowChecked = true
          if ((now - firstFrame) / 8 > 20) rememberLite()
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    let cleaned = false
    function cleanupVisuals(): void {
      if (cleaned) return
      cleaned = true
      cancelAnimationFrame(raf)
      canvas.remove()
      pillEl?.remove()
      wrap.style.transform = prev.transform
      wrap.style.transformOrigin = prev.origin
      wrap.style.willChange = prev.willChange
      column.style.filter = prev.filter
      root.style.overflowX = prev.overflowX
    }
    const onPointerDown = (e: PointerEvent) => {
      if (pillEl && e.target instanceof Node && pillEl.contains(e.target)) return
      stopGroup(MOMENT_GROUP, 140)
      cleanupVisuals()
      skipRef.current()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return
      const t = performance.now() - startedAt - delayMs
      if (t < scene.cardAt) return
      const action = primaryRef.current?.()
      if (!action) return
      e.preventDefault()
      stopGroup(MOMENT_GROUP, 140)
      cleanupVisuals()
      skipRef.current()
      action.onClick()
    }
    document.addEventListener('pointerdown', onPointerDown, { capture: true })
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true })
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', resize)
      cleanupVisuals()
      delete wrap.dataset.epicLive
    }
    // the moment is one run: scene and start time identify it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, startedAt])

  return null
}
