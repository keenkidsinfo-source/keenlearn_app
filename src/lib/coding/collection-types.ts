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
  /** YYYY-MM-DD start of the assigned week (not always a Monday), or null when the date is pending */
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

/**
 * The cohort's coding date for a week: the first scheduled coding weekday on
 * or after the week's start date (week starts are not always Mondays: Week 14
 * starts Wed Dec 2, so a Monday cohort codes Mon Dec 7). YYYY-MM-DD or null.
 */
export function codingDateFor(weekStartDate: string | null, codingDow: number | null): string | null {
  if (!weekStartDate || !/^\d{4}-\d{2}-\d{2}$/.test(weekStartDate)) return null
  const d = new Date(`${weekStartDate}T12:00:00Z`)
  if (codingDow && codingDow >= 1 && codingDow <= 7) {
    const iso = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
    d.setUTCDate(d.getUTCDate() + ((codingDow - iso + 7) % 7))
  }
  return d.toISOString().slice(0, 10)
}
