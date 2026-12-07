// Student coding collection: every coding lesson this student's classroom can
// open, with today's assignment kept distinct from "available to open".
//
// Visibility follows the existing content model exactly:
//   classroom → classroom_curriculum (week_start_date) → curriculum (grade band,
//   is_active) → curriculum_days (subject 'coding') → curriculum_content
//   (lowest order_index wins, as on /coding/day) → content_items.
// Published winter games (metadata.slug) for the classroom's grade band whose
// week is not yet assigned to this classroom are listed as "available" with
// the date pending, so a stable link exists before the calendar is confirmed.

import { and, asc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  classrooms, classroomCurriculum, codingProjects, contentItems, curriculum,
  curriculumContent, curriculumDays, schoolSchedule,
} from '@/lib/db/schema'
import type { CodingCollection, CodingCollectionEntry, CodingEntryStatus } from './collection-types'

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

function isoDow(dateStr: string): number {
  const d = new Date(`${dateStr}T12:00:00Z`).getUTCDay()
  return d === 0 ? 7 : d
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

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

  // The current teaching week = latest assigned start date ≤ today (same rule as the dashboard).
  const assignedStarts = Array.from(byDay.values())
    .map(r => r.weekStartDate)
    .filter((d): d is string => !!d && d <= today)
    .sort()
  const currentStart = assignedStarts[assignedStarts.length - 1] ?? null

  const entries: CodingCollectionEntry[] = []
  for (const r of Array.from(byDay.values())) {
    const meta = (r.metadata ?? {}) as LessonMeta
    // Unfilled weekly placeholders are not lessons a child can do.
    if (!r.metadata && PLACEHOLDER_TITLE.test(r.title)) continue
    let status: CodingEntryStatus
    if (!r.weekStartDate) status = 'available'
    else if (r.weekStartDate === currentStart) {
      // First coding weekday on or after the start date (week starts are not always Mondays).
      const codingDate = codingDow ? addDays(r.weekStartDate, (codingDow - isoDow(r.weekStartDate) + 7) % 7) : null
      status = codingDate === today ? 'today' : 'this-week'
    } else if (r.weekStartDate > today) status = 'upcoming'
    else status = 'past'

    entries.push({
      dayId: r.dayId,
      title: r.title,
      slug: typeof meta.slug === 'string' ? meta.slug : null,
      coverUrl: typeof meta.coverUrl === 'string' ? meta.coverUrl : null,
      coverAlt: typeof meta.coverAlt === 'string' ? meta.coverAlt : null,
      prompt: typeof meta.prompt === 'string' ? meta.prompt : null,
      weekNumber: r.weekNumber,
      weekStartDate: r.weekStartDate,
      codingDow,
      status,
      hasSave: savedContentIds.has(r.curriculumContentId),
    })
  }

  const rank: Record<CodingEntryStatus, number> = { today: 0, 'this-week': 0, upcoming: 1, available: 2, past: 3 }
  entries.sort((a, b) => {
    const s = rank[a.status] - rank[b.status]
    if (s) return s
    if (a.status === 'past') return (b.weekStartDate ?? '').localeCompare(a.weekStartDate ?? '')
    return (a.weekStartDate ?? '9999').localeCompare(b.weekStartDate ?? '9999') || (a.weekNumber ?? 0) - (b.weekNumber ?? 0)
  })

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

  // 2. Published games for this grade band in weeks not assigned to this classroom yet.
  const assignedDayIds = new Set(assigned.map(r => r.dayId))
  const published = await db
    .select(columns)
    .from(contentItems)
    .innerJoin(curriculumContent, eq(curriculumContent.contentItemId, contentItems.id))
    .innerJoin(curriculumDays, eq(curriculumDays.id, curriculumContent.curriculumDayId))
    .innerJoin(curriculum, eq(curriculum.id, curriculumDays.curriculumId))
    .where(and(
      eq(contentItems.subject, 'coding'),
      eq(contentItems.gradeBand, band),
      eq(curriculum.gradeBand, band),
      eq(curriculum.isActive, true),
      isNotNull(sql`${contentItems.metadata}->>'slug'`),
    ))

  const rows: LessonRow[] = [
    ...assigned.map(r => ({ ...r, weekStartDate: r.weekStartDate ?? null })),
    ...published.filter(r => !assignedDayIds.has(r.dayId)).map(r => ({ ...r, weekStartDate: null })),
  ]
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
