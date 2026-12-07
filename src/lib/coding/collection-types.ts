// Data contract between the dashboard server query (src/lib/coding/collection.ts)
// and the student-facing coding collection UI. Pure types.

/**
 * - 'today'     : this cohort's coding day is today and this is the assigned game
 * - 'this-week' : assigned for the current teaching week (coding day not today)
 * - 'available' : published for the student's grade band and classroom; open any time
 * - 'upcoming'  : scheduled for a later week — still opens, date shown
 * - 'past'      : an earlier week's game
 */
export type CodingEntryStatus = 'today' | 'this-week' | 'available' | 'upcoming' | 'past'

export interface CodingCollectionEntry {
  /** curriculum_days.id — the /coding/day/<dayId> route param */
  dayId: string
  title: string
  /** Stable slug for the winter games; null for historic lessons */
  slug: string | null
  /** Versioned cover image URL, or null (render a calm text-only card) */
  coverUrl: string | null
  coverAlt: string | null
  /** One short read-aloud prompt, e.g. "Click the lantern. Does it glow?" */
  prompt: string | null
  weekNumber: number | null
  /** YYYY-MM-DD Monday of the assigned week, or null when the date is pending */
  weekStartDate: string | null
  /** Day of week (1=Mon…5=Fri) this cohort codes, from the school schedule */
  codingDow: number | null
  status: CodingEntryStatus
  /** The student has a saved project for this lesson → show "Continue" instead of "Open" */
  hasSave: boolean
}

export interface CodingCollection {
  /** The single primary action for the dashboard ("Continue your project" / "Open this week's game") */
  primary: CodingCollectionEntry | null
  entries: CodingCollectionEntry[]
}
