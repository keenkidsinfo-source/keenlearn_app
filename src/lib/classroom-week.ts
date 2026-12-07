// Resolve a classroom's teaching week from the database. Date rules live in
// src/lib/school-week.ts; this file only loads the rows they need.
import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { classrooms, classroomCurriculum, curriculum, curriculumDays, schoolSchedule } from '@/lib/db/schema'
import { isIsoDate, mondayOf, pickWeek, schoolToday, teachingMonday } from '@/lib/school-week'

export interface ClassroomWeek {
  curriculumId: string
  weekStartDate: string
  weekNumber: number
  title: string
  theme: string | null
}

export interface ClassroomCalendar {
  codingDow: number | null
  weeks: ClassroomWeek[]
}

/** Every week assigned to a classroom plus the school's coding weekday. */
export async function getClassroomCalendar(classroomId: string): Promise<ClassroomCalendar> {
  const [room] = await db
    .select({ schoolId: classrooms.schoolId })
    .from(classrooms)
    .where(eq(classrooms.id, classroomId))
    .limit(1)

  const [coding] = room?.schoolId
    ? await db
        .select({ dow: schoolSchedule.dayOfWeek })
        .from(schoolSchedule)
        .where(and(eq(schoolSchedule.schoolId, room.schoolId), eq(schoolSchedule.subject, 'coding')))
        .limit(1)
    : []

  const rows = await db
    .select({
      curriculumId:  classroomCurriculum.curriculumId,
      weekStartDate: classroomCurriculum.weekStartDate,
      weekNumber:    curriculum.weekNumber,
      title:         curriculum.title,
      theme:         curriculum.theme,
    })
    .from(classroomCurriculum)
    .innerJoin(curriculum, eq(curriculum.id, classroomCurriculum.curriculumId))
    .where(eq(classroomCurriculum.classroomId, classroomId))

  return {
    codingDow: coding?.dow ?? null,
    weeks: rows.filter((r): r is ClassroomWeek => isIsoDate(r.weekStartDate)),
  }
}

/** The week taught in the calendar week starting `monday` (default: this week, school time). */
export function weekFor(cal: ClassroomCalendar, monday: string = mondayOf(schoolToday())): ClassroomWeek | null {
  return pickWeek(cal.weeks, monday, cal.codingDow)
}

/** The Monday of the calendar week a curriculum is taught in for this classroom, or null if not assigned. */
export function mondayForCurriculum(cal: ClassroomCalendar, curriculumId: string): string | null {
  const rows = cal.weeks.filter(w => w.curriculumId === curriculumId)
  if (rows.length === 0) return null
  return rows.map(w => teachingMonday(w.weekStartDate, cal.codingDow)).sort()[0]
}

/**
 * Students may open a lesson day only if its week is assigned to their
 * classroom and has already started (this week or earlier). Later weeks stay
 * hidden until their week begins.
 */
export async function studentCanOpenDay(classroomId: string | null | undefined, dayId: string): Promise<boolean> {
  if (!classroomId) return false
  const [day] = await db
    .select({ curriculumId: curriculumDays.curriculumId })
    .from(curriculumDays)
    .where(eq(curriculumDays.id, dayId))
    .limit(1)
  if (!day) return false
  const monday = mondayForCurriculum(await getClassroomCalendar(classroomId), day.curriculumId)
  return monday != null && monday <= mondayOf(schoolToday())
}
