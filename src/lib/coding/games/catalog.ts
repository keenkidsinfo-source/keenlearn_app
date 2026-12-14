import type { GameDefinition, GameSlug } from './types'
import { lanternLookout } from './lantern-lookout'
import { rooftopDrop } from './rooftop-drop'
import { moonSignal } from './moon-signal'
import { parcelPost } from './parcel-post'

/** The winter Scratch games in teaching order. */
export const GAMES: GameDefinition[] = [lanternLookout, rooftopDrop, moonSignal]

/**
 * Retired games. A lesson published under one of these slugs now teaches the
 * game that `replaces` it; the old steps are kept only for a child who already
 * saved work in the old game.
 */
export const RETIRED_GAMES: GameDefinition[] = [parcelPost]

/** The game with exactly this slug, current or retired. */
export function getGame(slug: string): GameDefinition | undefined {
  return [...GAMES, ...RETIRED_GAMES].find((g) => g.slug === (slug as GameSlug))
}

/** The game a lesson stored under this slug teaches today. */
export function currentGame(slug: string): GameDefinition | undefined {
  return GAMES.find((g) => g.slug === slug || g.replaces === slug) ?? getGame(slug)
}

/** True when this slug names a retired game. */
export function isRetiredSlug(slug: string): boolean {
  return RETIRED_GAMES.some((g) => g.slug === slug)
}
