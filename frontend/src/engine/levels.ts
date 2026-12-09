// Levels 1-10 for the on-device engine (Stockfish 19 lite, single-threaded WASM), 2026-12-09.
//
// Stockfish's own handicaps do not fit: UCI_Elo has a floor of 1320 (too strong for a beginner), and with
// the lite network at short move times UCI_LimitStrength plays far below its nominal Elo (calibration
// 2026-12-09: UCI_Elo 1700 at 0.7 s scored 1/4 against level 5 below, UCI_Elo 2000 at 0.8 s 0/6 against
// level 6). So levels 1-8 use the server's scheme (backend/internal/engine/difficulty.go): a depth-limited
// search with several MultiPV lines, then a random pick among the lines within `margin` centipawns of the
// best; 9-10 search at full strength for a fixed time. Every level has a movetime cap, so a mid phone
// answers within about 2 s.

export interface LevelSettings {
  level: number
  /** `go depth N`; absent = time only */
  depth?: number
  /** `go movetime N` (ms): the cap on every level */
  movetime: number
  multiPV: number
  /** centipawns below the best line that still count as a candidate (0 = always the best line) */
  margin: number
}

export const MIN_LEVEL = 1
export const MAX_LEVEL = 10

const TABLE: Omit<LevelSettings, 'level'>[] = [
  { depth: 1, movetime: 300, multiPV: 12, margin: 700 }, // 1
  { depth: 2, movetime: 300, multiPV: 8, margin: 500 }, // 2
  { depth: 3, movetime: 400, multiPV: 6, margin: 350 }, // 3
  { depth: 4, movetime: 400, multiPV: 5, margin: 250 }, // 4
  { depth: 6, movetime: 500, multiPV: 4, margin: 180 }, // 5
  { depth: 8, movetime: 600, multiPV: 3, margin: 120 }, // 6
  { depth: 10, movetime: 800, multiPV: 3, margin: 80 }, // 7
  { depth: 14, movetime: 1000, multiPV: 2, margin: 40 }, // 8
  { movetime: 1200, multiPV: 1, margin: 0 }, // 9
  { movetime: 1800, multiPV: 1, margin: 0 }, // 10
]

export function clampLevel(level: number): number {
  if (!Number.isFinite(level)) return 3
  return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.round(level)))
}

export function levelSettings(level: number): LevelSettings {
  const l = clampLevel(level)
  return { level: l, ...TABLE[l - 1] }
}

/** The UCI commands that set the engine up for this level (sent before every search: levels can change). */
export function levelOptions(s: LevelSettings): string[] {
  return [`setoption name MultiPV value ${s.multiPV}`, 'setoption name UCI_LimitStrength value false']
}

export function goCommand(s: LevelSettings): string {
  return s.depth ? `go depth ${s.depth} movetime ${s.movetime}` : `go movetime ${s.movetime}`
}

/** One `info ... multipv N ... pv ...` line, score from the side to move's view. */
export interface UciInfo {
  depth: number
  multipv: number
  cp?: number
  mate?: number
  pv: string[]
}

/** Mate scores fold into a large value so lines compare on one scale (as the server does). */
export function effectiveScore(info: Pick<UciInfo, 'cp' | 'mate'>): number {
  if (info.mate !== undefined && info.mate !== 0) return info.mate > 0 ? 100000 - info.mate : -100000 - info.mate
  if (info.mate === 0) return -100000 // mated now (side to move has no moves)
  return info.cp ?? 0
}

/**
 * The move to play: the best line, or (levels with a margin) a random line within `margin` of it.
 * `lines` holds the deepest info seen per multipv slot; `bestmove` is the engine's own answer.
 */
export function pickLine(
  lines: ReadonlyMap<number, UciInfo>,
  bestmove: string,
  s: LevelSettings,
  random: () => number = Math.random,
): { move: string; info: UciInfo | null } {
  const best = lines.get(1)
  if (s.multiPV <= 1 || s.margin <= 0 || !best || lines.size < 2) {
    return { move: bestmove, info: best && best.pv[0] === bestmove ? best : (best ?? null) }
  }
  const floor = effectiveScore(best) - s.margin
  const candidates = [...lines.values()].filter((l) => l.pv.length > 0 && effectiveScore(l) >= floor)
  if (!candidates.length) return { move: bestmove, info: best }
  const chosen = candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))]
  return { move: chosen.pv[0], info: chosen }
}
