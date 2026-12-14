// Student coding collection: this week's coding lesson for the student's
// classroom, plus earlier weeks' lessons so saved work can be finished.
// Later weeks are never listed (teachers show only the current week, so kids
// don't start next week's project early).
//
// Visibility follows the existing content model exactly:
//   classroom → classroom_curriculum (week_start_date) → curriculum (grade band,
//   is_active) → curriculum_days (subject 'coding') → curriculum_content
//   (lowest order_index wins, as on /coding/day) → content_items.
// "This week" is the calendar week of the cohort's coding day for each
// assignment (src/lib/school-week.ts), in the school's time zone.

import { and, asc, eq, inArray, isNotNull, or } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  classrooms, classroomCurriculum, codingProjects, contentItems, curriculum,
  curriculumContent, curriculumDays, schoolSchedule,
} from '@/lib/db/schema'
import type { CodingCollection, CodingCollectionEntry, CodingEntryStatus } from './collection-types'
import { codingDateFor, isIsoDate, mondayOf, teachingMonday } from '@/lib/school-week'
import { catalogCard } from '@/lib/coding/games/lesson'

interface Args {
  studentId: string
  classroomId: string
  gradeBand: string | null
  /** YYYY-MM-DD in the school's local date */
  today: string
}

interface LessonMeta {
  slug?: string
  coverUrl?: string
  coverAlt?: string
  prompt?: string
  steps?: unknown[]
}

const PLACEHOLDER_TITLE = /^Week \d+ Coding$/

export interface LessonRow {
  dayId: string
  curriculumContentId: string
  orderIndex: number | null
  title: string
  metadata: unknown
  weekNumber: number
  weekStartDate: string | null
}

/** Pure: rows → collection. Exported for unit tests. */
export function buildCollection(
  rows: LessonRow[],
  savedContentIds: Set<string>,
  codingDow: number | null,
  today: string,
): CodingCollection {
  // One entry per coding day: the lowest order_index item, as the lesson page uses.
  const byDay = new Map<string, LessonRow>()
  for (const r of rows) {
    const cur = byDay.get(r.dayId)
    if (!cur || (r.orderIndex ?? 0) < (cur.orderIndex ?? 0)) byDay.set(r.dayId, r)
  }

  const thisMonday = mondayOf(today)

  const entries: CodingCollectionEntry[] = []
  for (const r of Array.from(byDay.values())) {
    const meta = (r.metadata ?? {}) as LessonMeta
    // Unfilled weekly placeholders are not lessons a child can do.
    if (!r.metadata && PLACEHOLDER_TITLE.test(r.title)) continue
    // Unassigned or later weeks are not shown at all.
    if (!isIsoDate(r.weekStartDate)) continue
    const monday = teachingMonday(r.weekStartDate, codingDow)
    if (monday > thisMonday) continue
    let status: CodingEntryStatus
    if (monday === thisMonday) {
      status = codingDow && codingDateFor(r.weekStartDate, codingDow) === today ? 'today' : 'this-week'
    } else status = 'past'

    // A winter game's card comes from the catalog (a replaced game shows its successor).
    const card = catalogCard(r.metadata)
    entries.push({
      dayId: r.dayId,
      title: card?.title ?? r.title,
      slug: typeof meta.slug === 'string' ? meta.slug : null,
      coverUrl: card?.coverUrl ?? (typeof meta.coverUrl === 'string' ? meta.coverUrl : null),
      coverAlt: card?.coverAlt ?? (typeof meta.coverAlt === 'string' ? meta.coverAlt : null),
      prompt: card?.prompt ?? (typeof meta.prompt === 'string' ? meta.prompt : null),
      weekNumber: r.weekNumber,
      weekStartDate: r.weekStartDate,
      codingDow,
      status,
      hasSave: savedContentIds.has(r.curriculumContentId),
    })
  }

  const rank: Record<CodingEntryStatus, number> = { today: 0, 'this-week': 0, past: 1 }
  entries.sort((a, b) =>
    rank[a.status] - rank[b.status]
    || (b.weekStartDate ?? '').localeCompare(a.weekStartDate ?? '')
    || (b.weekNumber ?? 0) - (a.weekNumber ?? 0))

  const primary = entries.find(e => e.status === 'today' || e.status === 'this-week') ?? null
  return { primary, entries }
}

export async function getCodingCollection({ studentId, classroomId, gradeBand, today }: Args): Promise<CodingCollection> {
  const [classroom] = await db.select().from(classrooms).where(eq(classrooms.id, classroomId)).limit(1)
  if (!classroom) return { primary: null, entries: [] }
  const band = classroom.gradeBand ?? gradeBand
  if (!band) return { primary: null, entries: [] }

  const schedule = classroom.schoolId
    ? await db.select().from(schoolSchedule).where(eq(schoolSchedule.schoolId, classroom.schoolId))
    : []
  const codingDow = schedule.find(s => s.subject === 'coding')?.dayOfWeek ?? null

  const columns = {
    dayId: curriculumDays.id,
    curriculumContentId: curriculumContent.id,
    orderIndex: curriculumContent.orderIndex,
    title: contentItems.title,
    metadata: contentItems.metadata,
    weekNumber: curriculum.weekNumber,
  }

  // 1. Coding days of weeks assigned to this classroom.
  const assigned = await db
    .select({ ...columns, weekStartDate: classroomCurriculum.weekStartDate })
    .from(classroomCurriculum)
    .innerJoin(curriculum, eq(curriculum.id, classroomCurriculum.curriculumId))
    .innerJoin(curriculumDays, and(eq(curriculumDays.curriculumId, curriculum.id), eq(curriculumDays.subject, 'coding')))
    .innerJoin(curriculumContent, eq(curriculumContent.curriculumDayId, curriculumDays.id))
    .innerJoin(contentItems, eq(contentItems.id, curriculumContent.contentItemId))
    .where(and(
      eq(classroomCurriculum.classroomId, classroomId),
      eq(curriculum.isActive, true),
      eq(curriculum.gradeBand, band),
    ))
    .orderBy(asc(classroomCurriculum.weekStartDate))

  // A classroom with no assigned weeks sees no lessons here either (enrollment visibility).
  const rows: LessonRow[] = assigned
    .filter(r => isIsoDate(r.weekStartDate))
    .map(r => ({ ...r, weekStartDate: r.weekStartDate }))
  if (rows.length === 0) return { primary: null, entries: [] }

  const contentIds = Array.from(new Set(rows.map(r => r.curriculumContentId)))
  const saves = await db
    .select({ id: codingProjects.curriculumContentId })
    .from(codingProjects)
    .where(and(
      eq(codingProjects.studentId, studentId),
      inArray(codingProjects.curriculumContentId, contentIds),
      or(isNotNull(codingProjects.projectData), isNotNull(codingProjects.r2Key)),
    ))
  const saved = new Set(saves.map(s => s.id).filter((x): x is string => !!x))

  return buildCollection(rows, saved, codingDow, today)
}
