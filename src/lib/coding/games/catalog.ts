import type { GameDefinition, GameSlug } from './types'
import { lanternLookout } from './lantern-lookout'
import { parcelPost } from './parcel-post'
import { moonSignal } from './moon-signal'

/** The winter Scratch games in teaching order. */
export const GAMES: GameDefinition[] = [lanternLookout, parcelPost, moonSignal]

export function getGame(slug: string): GameDefinition | undefined {
  return GAMES.find((g) => g.slug === (slug as GameSlug))
}
