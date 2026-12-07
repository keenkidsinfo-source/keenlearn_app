// Lesson metadata for the winter games, built from the catalog in code.
// Pure: no DB. Used by the publisher (what it writes to content_items) and by
// the coding page, which reads the steps from here so a content fix ships with
// a normal deploy instead of a production database write.
import { getGame } from './catalog'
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
    starterUrl: game.starterUrl,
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

/**
 * A published winter-game lesson (metadata.slug) gets its steps, tagline and
 * teacher notes from the catalog shipped with this deploy. The stored row
 * still decides which week and classroom see the lesson. Anything else passes
 * through unchanged.
 */
export function withCatalogLesson<T>(metadata: T, gradeBand: unknown): T {
  const m = metadata as { slug?: unknown } | null
  const game = typeof m?.slug === 'string' ? getGame(m.slug) : undefined
  if (!game || !isBand(gradeBand)) return metadata
  return { ...(metadata as object), ...lessonMetadata(game, gradeBand) } as T
}
