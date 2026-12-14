import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/jwt'

// Always render fresh — never serve a cached/stale week view from Vercel's edge
export const dynamic = 'force-dynamic'
import { db } from '@/lib/db'
import {
  classrooms, curriculumDays, curriculumContent, schoolSchedule, schools, users,
} from '@/lib/db/schema'
import { eq, and, inArray } from 'drizzle-orm'
import type { Subject } from '@/lib/db/schema'
import { getCodingCollection } from '@/lib/coding/collection'
import { CodingCollection } from '@/components/student/CodingCollection'
import { DashboardView } from './DashboardView'

import type { WeekNav } from '@/lib/student-week-nav'
import { isIsoDate, isoDow, mondayOf, schoolToday, teachingMonday } from '@/lib/school-week'
import { catalogTheme } from '@/lib/coding/games/lesson'
import { getClassroomCalendar, weekFor } from '@/lib/classroom-week'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>
}) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'student') redirect('/teacher')

  const { week } = await searchParams
  // "This week" is the Mon–Fri week containing today in the school's time zone.
  // ?week=YYYY-MM-DD lets students look back at earlier weeks, never ahead:
  // teachers show only the current week so kids don't start next week early.
  const todayStr = schoolToday()
  const currentMonday = mondayOf(todayStr)
  const viewMonday = isIsoDate(week) ? mondayOf(week) : currentMonday
  if (viewMonday > currentMonday) redirect('/dashboard')

  // Load student's school name
  const [student] = await db
    .select({ schoolId: users.schoolId })
    .from(users)
    .where(eq(users.id, session.sub))
    .limit(1)

  const [school] = student?.schoolId
    ? await db.select().from(schools).where(eq(schools.id, student.schoolId)).limit(1)
    : [undefined]

  // Load classroom → school
  const [classroom] = await db
    .select()
    .from(classrooms)
    .where(eq(classrooms.id, session.classroomId!))
    .limit(1)

  // Load school's day schedule (day_of_week → subject)
  const scheduleRows = classroom?.schoolId
    ? await db
        .select()
        .from(schoolSchedule)
        .where(eq(schoolSchedule.schoolId, classroom.schoolId))
        .orderBy(schoolSchedule.dayOfWeek)
    : []

  const dayToSubject = new Map(scheduleRows.map(r => [r.dayOfWeek, r.subject as Subject]))

  // The classroom's week for the viewed calendar week (null: nothing assigned that week).
  const calendar = await getClassroomCalendar(session.classroomId!)
  const assigned = weekFor(calendar, viewMonday)

  // Load curriculum days keyed by subject
  const currDays = assigned
    ? await db
        .select()
        .from(curriculumDays)
        .where(eq(curriculumDays.curriculumId, assigned.curriculumId))
    : []

  const subjectToDay = new Map(currDays.map(d => [d.subject, d]))

  // Build week view: 5 days using school schedule
  // Note: today-detection moved to WeekDays client component to use browser's local clock
  const weekDays = [1, 2, 3, 4, 5].map(dow => {
    const subject = dayToSubject.get(dow) ?? null
    const currDay = subject ? subjectToDay.get(subject) : undefined
    return { dow, subject, dayId: currDay?.id ?? null, theme: catalogTheme(currDay?.theme ?? null) }
  })

  // G1-2 students don't self-enter results — teacher handles their data via the chart page
  const canEnterResults = classroom?.gradeBand !== 'g1-2'

  // The most recent build day whose week has started (this week or earlier).
  // Never surface a future build week before it begins.
  const startedWeeks = calendar.weeks
    .map(w => ({ ...w, monday: teachingMonday(w.weekStartDate, calendar.codingDow) }))
    .filter(w => w.monday <= currentMonday)
    .sort((a, b) => b.monday.localeCompare(a.monday))
  const buildDays = canEnterResults && startedWeeks.length > 0
    ? await db
        .select({ dayId: curriculumDays.id, curriculumId: curriculumDays.curriculumId })
        .from(curriculumDays)
        .innerJoin(curriculumContent, eq(curriculumContent.curriculumDayId, curriculumDays.id))
        .where(and(
          eq(curriculumDays.subject, 'build'),
          inArray(curriculumDays.curriculumId, startedWeeks.map(w => w.curriculumId)),
        ))
    : []
  const nearestBuildRows = startedWeeks
    .map(w => buildDays.find(d => d.curriculumId === w.curriculumId))
    .filter((d): d is { dayId: string; curriculumId: string } => !!d)
  const nearestBuildDayId = nearestBuildRows[0]?.dayId ?? null

  const nav: WeekNav = {
    build:           subjectToDay.get('build')?.id           ?? null,
    coding:          subjectToDay.get('coding')?.id          ?? null,
    public_speaking: subjectToDay.get('public_speaking')?.id ?? null,
    science:         subjectToDay.get('science')?.id         ?? null,
    math:            subjectToDay.get('math')?.id            ?? null,
    arts:            subjectToDay.get('arts')?.id            ?? null,
    weekNumber:      null,
  }

  const codingCollection = await getCodingCollection({
    studentId:   session.sub,
    classroomId: session.classroomId!,
    gradeBand:   (classroom?.gradeBand ?? null),
    today:       todayStr,
  }).catch(() => null)

  return (
    <DashboardView
      schoolName={school?.name ?? null}
      weekTitle={assigned?.title ?? null}
      studentName={session.name}
      nav={nav}
      gradeBand={(classroom?.gradeBand as 'g1-2' | 'g3-4') ?? null}
      week={{
        weekDays,
        weekStart:  viewMonday,
        currentMonday,
        todayDow:   isoDow(todayStr),
        hasContent: !!assigned,
        canEnterResults,
      }}
      buildResultsDayId={
        nearestBuildDayId && !weekDays.some(d => d.subject === 'build' && d.dayId) ? nearestBuildDayId : null
      }
      coding={codingCollection ? <CodingCollection collection={codingCollection} /> : null}
    />
  )
}
