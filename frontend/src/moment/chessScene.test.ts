import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { MATE_PATTERNS } from '../chess/matePatterns'
import { planMoment } from '../play/useMateMoment'
import { buildChessScene, type ChessSceneInput } from './chessScene'
import { chessCardAt, chessMomentKind, chessSceneDuration, chessVoiceIds, MOMENT_DELAY_MS, patternTitle, splitTitle, type ChessMomentKind, type MomentView } from './chessTiming'
import { NO_CAMERA, type MomentEnv, type MomentScene } from './engine'
import { SFX_RECIPES } from './sfxRecipes'
import { installFakeCanvas, recordingContext } from './testCanvas'
import { VOICE_ALIASES, VOICE_IDS, voiceUrl } from './voice'

const KINDS: ChessMomentKind[] = ['checkmate', 'stalemate', 'resign', 'timeout', 'abandoned', 'draw']
const VIEWS: MomentView[] = ['winner', 'loser', 'neutral']

function input(over: Partial<ChessSceneInput> = {}): ChessSceneInput {
  return {
    kind: 'checkmate',
    view: 'winner',
    pattern: null,
    king: { x: 650, y: 50 },
    checker: { x: 50, y: 50 },
    net: [{ x: 650, y: 50 }, { x: 50, y: 50 }],
    kingFill: '#202020',
    kingStroke: '#fffdf5',
    title: 'CHECKMATE',
    kicker: 'CHECKMATE',
    line: 'You win · 1–0',
    voices: ['win-checkmate'],
    seed: 1234,
    ...over,
  }
}

const env = (): MomentEnv => ({ W: 390, H: 844, rect: { x: 8, y: 120, w: 374, h: 374 }, unit: 374 / 800, cam: NO_CAMERA })

function draw(scene: MomentScene, t: number): string[] {
  const log: string[] = []
  const e = env()
  e.cam = scene.camera(t, e)
  scene.render(t, recordingContext(log), e)
  return log
}

function every(fn: (scene: MomentScene, label: string) => void): void {
  for (const kind of KINDS) {
    for (const view of VIEWS) {
      for (const variant of ['full', 'short'] as const) {
        for (const reduced of [false, true]) {
          const pattern = kind === 'checkmate' ? { id: 'back-rank', title: 'BACK-RANK MATE' } : null
          fn(buildChessScene(input({ kind, view, variant, reduced, pattern })), `${kind}/${view}/${variant}/${reduced ? 'reduced' : 'motion'}`)
        }
      }
    }
  }
}

beforeAll(() => installFakeCanvas())

describe('chess epic moment scene', () => {
  it('render(t) is pure: the same t draws the same picture twice', () => {
    every((scene, label) => {
      for (const t of [0, 430, 800, 1300, 2200]) expect(draw(scene, t), `${label} @${t}`).toEqual(draw(scene, t))
    })
  })

  it('draws something while playing and nothing at the end', () => {
    every((scene, label) => {
      expect(draw(scene, Math.min(900, scene.duration - 400)).length, label).toBeGreaterThan(0)
      expect(draw(scene, scene.duration), label).toEqual([])
      expect(draw(scene, -10), label).toEqual([])
    })
  })

  it('the camera rests at 1 by the end and never moves under reduced motion or in review', () => {
    every((scene, label) => {
      expect(scene.camera(scene.duration - 1, env()).s, label).toBeCloseTo(1, 2)
      if (label.includes('reduced') || label.includes('short')) for (const t of [0, 430, 900]) expect(scene.camera(t, env()), label).toEqual(NO_CAMERA)
    })
  })

  it('the same game gets the same confetti; another game gets other confetti', () => {
    const a = draw(buildChessScene(input({ seed: 1 })), 1700)
    expect(a).toEqual(draw(buildChessScene(input({ seed: 1 })), 1700))
    expect(a).not.toEqual(draw(buildChessScene(input({ seed: 2 })), 1700))
  })

  it('the king is drawn in the theme colours and lies at 80° when the scene ends (the Board takes over)', () => {
    const log = draw(buildChessScene(input()), 2400)
    expect(log).toContain('fillStyle=#202020')
    expect(log).toContain(`rotate [${((80 * Math.PI) / 180).toFixed(3)}]`)
  })

  it('no beam without a checking piece', () => {
    expect(buildChessScene(input({ checker: null })).cues.some((c) => c.sfx === 'beam')).toBe(false)
  })
})

describe('chess moment timing (design §3.5)', () => {
  it('scene lengths', () => {
    expect(MOMENT_DELAY_MS).toBe(300)
    expect(MOMENT_DELAY_MS + chessSceneDuration('checkmate', 'winner', false)).toBe(3300)
    expect(MOMENT_DELAY_MS + chessSceneDuration('checkmate', 'winner', true)).toBe(3750)
    expect(MOMENT_DELAY_MS + chessSceneDuration('checkmate', 'loser', false)).toBe(3300)
    expect(chessSceneDuration('resign', 'winner', false)).toBe(2200)
    expect(chessSceneDuration('resign', 'loser', false)).toBe(1900)
    expect(MOMENT_DELAY_MS + chessSceneDuration('checkmate', 'winner', true, 'short')).toBe(1900)
  })

  it('the scene and the sequencer agree', () => {
    for (const kind of KINDS) {
      for (const view of VIEWS) {
        for (const named of [false, true]) {
          const pat = kind === 'checkmate' && named && view !== 'loser'
          const scene = buildChessScene(input({ kind, view, pattern: pat ? { id: 'back-rank', title: 'BACK-RANK MATE' } : null }))
          const endKind = kind === 'draw' ? 'draw-agreement' : kind
          const plan = planMoment({ end: { kind: endKind, finalPly: 9 }, runningPly: 8, plyAt: 0, now: 0, reducedMotion: false, mode: 'live', view, named: pat })
          expect(plan.settleAfter - plan.baseDelay, `${kind}/${view}/${named}`).toBe(scene.duration)
          expect(scene.cardAt).toBe(chessCardAt(kind, view))
        }
      }
    }
  })

  it('the loser\'s card (with Play again) is up within 1.3 s of the mating move', () => {
    expect(MOMENT_DELAY_MS + chessCardAt('checkmate', 'loser')).toBeLessThanOrEqual(1300)
  })

  it('aborted and unknown endings have no moment; every draw reason has one', () => {
    expect(chessMomentKind({ kind: 'aborted' })).toBeNull()
    expect(chessMomentKind({ kind: 'unknown' })).toBeNull()
    for (const k of ['threefold', 'fifty-move', 'insufficient-material', 'draw-agreement']) expect(chessMomentKind({ kind: k })).toBe('draw')
  })

  it('pattern titles: brackets dropped, long names on two lines that fit', () => {
    expect(patternTitle('Ladder Mate (Two Rooks)')).toBe('Ladder Mate')
    expect(splitTitle('SMOTHERED MATE')).toEqual(['SMOTHERED', 'MATE'])
    expect(splitTitle('KING AND ROOK BOX MATE')).toEqual(['KING AND ROOK', 'BOX MATE'])
    for (const info of Object.values(MATE_PATTERNS)) {
      for (const name of [info.nameEn, info.nameZh]) {
        const lines = splitTitle(patternTitle(name).toUpperCase())
        expect(lines.length, name).toBeLessThanOrEqual(2)
        for (const l of lines) expect(l.length, name).toBeLessThanOrEqual(16)
      }
    }
  })
})

describe('chess moment cues and assets', () => {
  const publicDir = join(__dirname, '../../public/audio/moment')

  it('cue sheets are sorted and only name registered synth clips and shipped voice lines', () => {
    every((scene, label) => {
      const ats = scene.cues.map((c) => c.at)
      expect(ats, label).toEqual([...ats].sort((a, b) => a - b))
      for (const cue of [...scene.cues, ...scene.reducedCues]) {
        if (cue.sfx) expect(SFX_RECIPES[cue.sfx], `${label} ${cue.sfx}`).toBeTypeOf('function')
        if (cue.voice) expect(existsSync(join(publicDir, `${cue.voice}.mp3`)), `${cue.voice}.mp3`).toBe(true)
      }
    })
  })

  it('every pattern has a voice line; every file shipped is used', () => {
    const used = new Set<string>()
    for (const kind of KINDS) for (const view of VIEWS) for (const zh of [false, true]) for (const id of chessVoiceIds(kind, view, null, zh)) used.add(id)
    for (const id of Object.keys(MATE_PATTERNS)) {
      for (const v of chessVoiceIds('checkmate', 'winner', id, false)) used.add(VOICE_ALIASES[v] ?? v)
      const file = VOICE_ALIASES[`pat-${id}`] ?? `pat-${id}`
      expect(existsSync(join(publicDir, `${file}.mp3`)), id).toBe(true)
    }
    const files = readdirSync(publicDir).filter((f) => f.endsWith('.mp3')).map((f) => f.replace(/\.mp3$/, ''))
    expect(new Set(files)).toEqual(used)
    expect(new Set(VOICE_IDS)).toEqual(used)
  })

  it('zh hears 将死！ on the plain mate; the pattern name and the loser line stay English', () => {
    expect(chessVoiceIds('checkmate', 'winner', null, true)).toEqual(['zh-win-jiangsi'])
    expect(chessVoiceIds('checkmate', 'winner', 'smothered', true)).toEqual(['pat-smothered'])
    expect(chessVoiceIds('checkmate', 'loser', null, true)).toEqual(['lose-checkmate'])
  })

  it('voice URLs carry the revision and aliases resolve to a shipped file', () => {
    expect(voiceUrl('win-checkmate')).toMatch(/audio\/moment\/win-checkmate\.mp3\?v=\w+$/)
    expect(voiceUrl('pat-queen-ladder')).toMatch(/pat-ladder\.mp3/)
  })
})
