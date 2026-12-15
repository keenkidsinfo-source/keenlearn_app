// Lesson metadata for the winter games, built from the catalog in code.
// Pure: no DB. Used by the publisher (what it writes to content_items) and by
// the coding page, which reads the steps from here so a content fix ships with
// a normal deploy instead of a production database write.
import { currentGame, getGame, RETIRED_GAMES } from './catalog'
import { forSchool } from './variants'
import type { Band, GameDefinition } from './types'

export function lessonMetadata(game: GameDefinition, band: Band) {
  const lesson = game.bands[band]
  return {
    language: 'scratch',
    slug: game.slug,
    challenge: game.title,
    tagline: lesson.tagline,
    teacherOnly: false,
    // G1-2 kids see their (simpler) steps too; older G1-2 lessons keep them hidden.
    showStepsForG12: true,
    starterUrl: lesson.starterUrl ?? game.starterUrl,
    // A new game always starts from its own starter, never last week's project.
    noStarterFallback: true,
    coverUrl: game.coverUrl,
    coverAlt: game.coverAlt,
    prompt: game.prompt,
    steps: lesson.steps.map(s => ({ emoji: s.emoji, title: s.title, text: s.text, ...(s.tip ? { tip: s.tip } : {}) })),
    step_count: lesson.steps.length,
    firstPlayableAfter: lesson.firstPlayableAfter,
    ...(lesson.stretchFrom ? { stretchFrom: lesson.stretchFrom } : {}),
    ...(lesson.minutes ? { minutes: lesson.minutes } : {}),
    teacher: game.teacher,
    levels: [],
    challenges: [],
  }
}

const isBand = (b: unknown): b is Band => b === 'g1-2' || b === 'g3-4'

export interface LessonOpts {
  /** A child who already saved work in a retired game keeps that game. */
  keepRetired?: boolean
  /** schools.slug of the classroom: a school variant replaces the base game's steps. */
  school?: string | null
  /** A child who already saved work in the base game keeps it (ignores the school variant). */
  keepBase?: boolean
}

/**
 * A published winter-game lesson (metadata.slug) gets its steps, tagline and
 * teacher notes from the catalog shipped with this deploy. The stored row
 * still decides which week and classroom see the lesson. A lesson stored
 * under a retired game's slug teaches the game that replaced it, unless
 * `keepRetired` is set (a child who already saved work in the old game).
 * A school with its own version of the game gets that version's steps.
 * Anything else passes through unchanged.
 */
export function withCatalogLesson<T>(metadata: T, gradeBand: unknown, opts: LessonOpts = {}): T {
  const game = catalogGame(metadata, opts)
  if (!game || !isBand(gradeBand)) return metadata
  return { ...(metadata as object), ...lessonMetadata(game, gradeBand) } as T
}

/** The game a lesson teaches, resolved for the classroom's school; undefined for other lessons. */
export function catalogGame(metadata: unknown, opts: LessonOpts = {}): GameDefinition | undefined {
  const game = gameFor(metadata, opts.keepRetired)
  if (!game || opts.keepRetired || opts.keepBase) return game
  return forSchool(game, opts.school)
}

function gameFor(metadata: unknown, keepRetired = false): GameDefinition | undefined {
  const slug = (metadata as { slug?: unknown } | null)?.slug
  if (typeof slug !== 'string') return undefined
  return keepRetired ? getGame(slug) : currentGame(slug)
}

/** What a dashboard card shows for a lesson: the catalog game's, else the stored values. */
export function catalogCard(metadata: unknown): { title: string; coverUrl: string; coverAlt: string; prompt: string } | null {
  const game = gameFor(metadata)
  return game ? { title: game.title, coverUrl: game.coverUrl, coverAlt: game.coverAlt, prompt: game.prompt } : null
}

/** A lesson's title: the catalog game's when it has one. */
export function catalogTitle(metadata: unknown, stored: string, opts: { keepRetired?: boolean } = {}): string {
  return gameFor(metadata, opts.keepRetired)?.title ?? stored
}

/**
 * A coding day's theme. The publisher named Week 15's day after Parcel Post;
 * it now shows the title of the game that replaced it.
 */
export function catalogTheme<T extends string | null | undefined>(theme: T): T | string {
  const retired = RETIRED_GAMES.find((g) => g.title === theme)
  if (!retired) return theme
  return currentGame(retired.slug)?.title ?? theme
}
