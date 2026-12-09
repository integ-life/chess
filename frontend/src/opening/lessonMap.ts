// Which opening-course lesson teaches a book opening. Prose-free on purpose: the opening chip (Play,
// Review, Analysis) imports this without pulling the lesson text into those chunks.
// Keys are family strings from the shipped book (lichess-org/chess-openings, CC0): the part of the
// English name before ':' and ',' (eco/matcher.ts familyOf). Generic families such as "King's Pawn
// Game", "Queen's Pawn Game" or "Indian Defense" map to no lesson. opening/course.test.ts checks that
// every lesson line and every trap line resolves to its own lesson through this map.
import { familyOf } from './eco/matcher'

export const openingLessonIds = [
  'italian', 'ruy-lopez', 'petrov', 'philidor', 'kings-gambit', 'sicilian',
  'french', 'caro-kann', 'scandinavian', 'qgd', 'slav', 'kings-indian',
] as const

export type OpeningLessonId = (typeof openingLessonIds)[number]

export const openingLessonFamilies: Record<OpeningLessonId, readonly string[]> = {
  italian: ['Italian Game'],
  'ruy-lopez': ['Ruy Lopez'],
  petrov: ["Petrov's Defense"],
  philidor: ['Philidor Defense'],
  'kings-gambit': ["King's Gambit", "King's Gambit Accepted", "King's Gambit Declined"],
  sicilian: ['Sicilian Defense'],
  french: ['French Defense'],
  'caro-kann': ['Caro-Kann Defense'],
  scandinavian: ['Scandinavian Defense'],
  qgd: ["Queen's Gambit Declined"],
  slav: ['Slav Defense', "Queen's Gambit Accepted"],
  'kings-indian': ["King's Indian Defense"],
}

const byFamily = new Map<string, OpeningLessonId>(
  openingLessonIds.flatMap((id) => openingLessonFamilies[id].map((family) => [family, id] as const)),
)

/** The lesson for a book opening name such as "B90 Sicilian Defense: Najdorf Variation" or its nameEn. */
export function openingLessonFor(nameEn: string | undefined | null): OpeningLessonId | null {
  if (!nameEn) return null
  return byFamily.get(familyOf(nameEn.replace(/^[A-E]\d\d /, ''))) ?? null
}

export const openingLessonPath = (id: OpeningLessonId) => `/course/opening?lesson=${id}`
