// School variants: one school's own version of a catalog game (harder steps,
// a longer lesson, its own starter for a band). Pure data, no DB.
import type { Band, BandLesson, GameDefinition, SchoolVariant } from './types'
import { rooftopDropMattos } from './rooftop-drop-mattos'

export const SCHOOL_VARIANTS: SchoolVariant[] = [rooftopDropMattos]

/** The variant a school has for this game, if any. */
export function variantFor(game: GameDefinition, school: string | null | undefined): SchoolVariant | undefined {
  if (!school) return undefined
  return SCHOOL_VARIANTS.find((v) => v.school === school && v.base === game.slug)
}

/** The game as this school teaches it: the variant's bands and notes over the base game. */
export function forSchool(game: GameDefinition, school: string | null | undefined): GameDefinition {
  const v = variantFor(game, school)
  if (!v) return game
  const bands = { ...game.bands } as Record<Band, BandLesson>
  for (const [band, lesson] of Object.entries(v.bands) as [Band, BandLesson][]) bands[band] = lesson
  return { ...game, variant: v.id, bands, teacher: v.teacher ?? game.teacher }
}
