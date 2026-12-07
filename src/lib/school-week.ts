// Which teaching week is "this week" — pure date helpers shared by the student
// dashboard, the sidebar, the coding collection, lesson guards and the teacher
// dashboard. No DB, no React.
//
// Two facts about the data drive this:
//   1. The server runs in UTC, but the schools are in California. "Today" must
//      be the school's date, or the week flips at 4 pm on Sunday.
//   2. classroom_curriculum.week_start_date is not always a Monday. Some weeks
//      were entered on the cohort's coding day (Tue Dec 8) or mid-week (Wed
//      Dec 9 for a week whose coding is Mon Dec 14 / Tue Dec 15). A row belongs
//      to the calendar week of its cohort's coding day: the first scheduled
//      coding weekday on or after the stored date.

export const SCHOOL_TIME_ZONE = 'America/Los_Angeles'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(s: unknown): s is string {
  return typeof s === 'string' && ISO_DATE.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`))
}

/** Today's date (YYYY-MM-DD) in the school's time zone. */
export function schoolToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SCHOOL_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now)
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** 1 = Monday … 7 = Sunday */
export function isoDow(date: string): number {
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay()
  return dow === 0 ? 7 : dow
}

/** Monday of the week containing `date` (Sunday belongs to the week before). */
export function mondayOf(date: string): string {
  return addDays(date, 1 - isoDow(date))
}

/**
 * The cohort's coding date for a week: the first scheduled coding weekday on
 * or after the stored start date. Without a coding day, the start date itself.
 */
export function codingDateFor(weekStartDate: string | null, codingDow: number | null): string | null {
  if (!isIsoDate(weekStartDate)) return null
  if (!codingDow || codingDow < 1 || codingDow > 7) return weekStartDate
  return addDays(weekStartDate, (codingDow - isoDow(weekStartDate) + 7) % 7)
}

/**
 * The Monday of the calendar week an assignment row is taught in. Anchored on
 * the cohort's coding day; a weekend anchor counts toward the following week.
 */
export function teachingMonday(weekStartDate: string, codingDow: number | null): string {
  const anchor = codingDateFor(weekStartDate, codingDow) ?? weekStartDate
  return isoDow(anchor) >= 6 ? addDays(mondayOf(anchor), 7) : mondayOf(anchor)
}

/**
 * The assignment taught in the week starting `monday`, or null (no week
 * assigned: a holiday, or a classroom whose calendar has not been filled in).
 * If two rows land in the same week, the earlier one wins.
 */
export function pickWeek<T extends { weekStartDate: string }>(
  rows: T[], monday: string, codingDow: number | null,
): T | null {
  let best: T | null = null
  for (const r of rows) {
    if (!isIsoDate(r.weekStartDate) || teachingMonday(r.weekStartDate, codingDow) !== monday) continue
    if (!best || r.weekStartDate < best.weekStartDate) best = r
  }
  return best
}

/** "Dec 7–11" or "Nov 30 – Dec 4" for the Mon–Fri week starting `monday`. */
export function formatWeekLabel(monday: string): string {
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`))
  const friday = addDays(monday, 4)
  const m1 = fmt(monday, { month: 'short' }), m2 = fmt(friday, { month: 'short' })
  const d1 = Number(monday.slice(8)), d2 = Number(friday.slice(8))
  return m1 === m2 ? `${m1} ${d1}–${d2}` : `${m1} ${d1} – ${m2} ${d2}`
}
