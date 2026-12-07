export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/jwt'
import { db } from '@/lib/db'
import {
  users, classrooms, schools, studentSessions,
  classroomCurriculum, curriculum, curriculumDays, curriculumContent, contentItems,
  classroomTeachers,
} from '@/lib/db/schema'
import { eq, and, isNull, inArray, lte, desc } from 'drizzle-orm'
import Link from 'next/link'
import { SUBJECT_EMOJI, SUBJECT_LABEL } from '@/lib/utils'
import type { Subject } from '@/lib/db/schema'
import { StudentManager } from './StudentManager'
import { SendReportButton } from './SendReportButton'
import { CoTeacherPanel } from './CoTeacherPanel'
import { TeacherSidebar, type ActivitySubject } from './TeacherSidebar'
import { WeekOverrideControl } from './WeekOverrideControl'
import { getMondayStr, addDays, formatWeekLabel, summarizeClassProgress } from '@/lib/teacher-dashboard'

const SUBJECT_MARKER: Record<string, string> = {
  build: 'bg-build', coding: 'bg-coding', science: 'bg-science',
  public_speaking: 'bg-arts', free_build: 'bg-reading',
}

const AVATARS = ['🦊','🐼','🦁','🐸','🦋','🐬','🦄','🐉']

export default async function TeacherDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; classroomId?: string }>
}) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role === 'student') redirect('/dashboard')

  const PROGRAM_START = '2026-08-31'

  const { week, classroomId: qClassroomId } = await searchParams
  const currentMonday = getMondayStr()
  const mondayStr = (week && /^\d{4}-\d{2}-\d{2}$/.test(week)) ? week : currentMonday
  const isCurrentWeek = mondayStr === currentMonday
  const isBeforeStart = mondayStr < PROGRAM_START
  const prevWeek = addDays(mondayStr, -7)
  const nextWeek = addDays(mondayStr, 7)
  const isPrevDisabled = prevWeek < PROGRAM_START

  // Admins can pick any classroom via ?classroomId=; teachers use their own
  const isAdmin = session.role === 'admin'

  // For admin: load all classrooms with school names for the picker
  const allClassrooms = isAdmin
    ? await db.select({
        id:         classrooms.id,
        name:       classrooms.name,
        gradeLevel: classrooms.gradeLevel,
        schoolName: schools.name,
      })
        .from(classrooms)
        .leftJoin(schools, eq(classrooms.schoolId, schools.id))
        .orderBy(schools.name, classrooms.gradeLevel)
    : []

  // Load classroom(s) for teacher via junction table — join school name for tab labels
  const teacherClassrooms = isAdmin
    ? []  // admin uses allClassrooms picker above
    : await db
        .select({
          id:         classrooms.id,
          name:       classrooms.name,
          gradeLevel: classrooms.gradeLevel,
          gradeBand:  classrooms.gradeBand,
          schoolId:   classrooms.schoolId,
          accessCode: classrooms.accessCode,
          activeWeek: classrooms.activeWeek,
          schoolName: schools.name,
        })
        .from(classroomTeachers)
        .innerJoin(classrooms, eq(classroomTeachers.classroomId, classrooms.id))
        .leftJoin(schools, eq(classrooms.schoolId, schools.id))
        .where(eq(classroomTeachers.teacherId, session.sub))

  const [classroom] = isAdmin && qClassroomId
    ? await db.select().from(classrooms).where(eq(classrooms.id, qClassroomId)).limit(1)
    : qClassroomId && teacherClassrooms.some(c => c.id === qClassroomId)
      ? teacherClassrooms.filter(c => c.id === qClassroomId)
      : teacherClassrooms

  const [school] = classroom?.schoolId
    ? await db.select().from(schools).where(eq(schools.id, classroom.schoolId)).limit(1)
    : [undefined]

  // Load students (non-deleted)
  const students = classroom
    ? await db
        .select({ id: users.id, name: users.name, displayName: users.displayName, avatarId: users.avatarId, pin: users.pin, lastActiveAt: users.lastActiveAt, parentName: users.parentName, parentEmail: users.parentEmail, parentPhone: users.parentPhone })
        .from(users)
        .where(and(eq(users.classroomId, classroom.id), eq(users.role, 'student'), isNull(users.deletedAt)))
        .orderBy(users.name)
    : []

  // Load all assigned weeks for the week-override dropdown
  const assignedWeeks = classroom
    ? (await db
        .select({ weekNumber: curriculum.weekNumber })
        .from(classroomCurriculum)
        .innerJoin(curriculum, eq(classroomCurriculum.curriculumId, curriculum.id))
        .where(eq(classroomCurriculum.classroomId, classroom.id))
        .orderBy(curriculum.weekNumber)
      ).map(r => r.weekNumber)
    : []

  // Teacher preview: if activeWeek is set, resolve its Monday date so the dashboard
  // shows that week's content. Students are unaffected — they never read activeWeek.
  const classroomActiveWeek: number | null = (classroom as any)?.activeWeek ?? null
  let effectiveMondayStr = mondayStr
  if (classroom && classroomActiveWeek != null && !week) {
    // Look up the week_start_date for the pinned week
    const [pinRow] = await db
      .select({ weekStartDate: classroomCurriculum.weekStartDate })
      .from(classroomCurriculum)
      .innerJoin(curriculum, eq(classroomCurriculum.curriculumId, curriculum.id))
      .where(and(
        eq(classroomCurriculum.classroomId, classroom.id),
        eq(curriculum.weekNumber, classroomActiveWeek),
      ))
      .limit(1)
    if (pinRow?.weekStartDate) {
      effectiveMondayStr = typeof pinRow.weekStartDate === 'string'
        ? pinRow.weekStartDate
        : (pinRow.weekStartDate as Date).toISOString().slice(0, 10)
    }
  }

  // Load this week's curriculum assignment
  const [thisWeek] = classroom
    ? await db
        .select({ weekTitle: curriculum.title, theme: curriculum.theme, curriculumId: classroomCurriculum.curriculumId })
        .from(classroomCurriculum)
        .innerJoin(curriculum, eq(classroomCurriculum.curriculumId, curriculum.id))
        .where(and(
          eq(classroomCurriculum.classroomId, classroom.id),
          eq(classroomCurriculum.weekStartDate, effectiveMondayStr),
        ))
        .limit(1)
    : [undefined]

  // Build per-subject per-student progress for this week
  type SubjectProgress = { subject: Subject; dayId: string; contentItemId: string; title: string }
  let weekSubjects: SubjectProgress[] = []
  // sessionMap: studentId → Set of completed contentItemIds
  const sessionMap = new Map<string, Set<string>>()
  // inProgressMap: studentId → Set of started (not completed) contentItemIds
  const inProgressMap = new Map<string, Set<string>>()

  if (thisWeek) {
    // Get all curriculum days + content items for this week (always, even with no students)
    const dayItems = await db
      .select({
        subject:       curriculumDays.subject,
        dayId:         curriculumDays.id,
        contentItemId: curriculumContent.contentItemId,
        title:         contentItems.title,
      })
      .from(curriculumDays)
      .innerJoin(curriculumContent, eq(curriculumContent.curriculumDayId, curriculumDays.id))
      .innerJoin(contentItems, eq(curriculumContent.contentItemId, contentItems.id))
      .where(eq(curriculumDays.curriculumId, thisWeek.curriculumId))

    // Deduplicate by subject — if a day has multiple content items, keep the first only
    const seenSubjects = new Set<string>()
    const deduped = (dayItems as SubjectProgress[]).filter(ws => {
      if (seenSubjects.has(ws.subject)) return false
      seenSubjects.add(ws.subject)
      return true
    })
    // Enforce display order: build → coding → public_speaking → science
    const SUBJECT_ORDER: string[] = ['build', 'coding', 'public_speaking', 'science', 'free_build']
    weekSubjects = deduped.sort((a, b) => {
      const ai = SUBJECT_ORDER.indexOf(a.subject)
      const bi = SUBJECT_ORDER.indexOf(b.subject)
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })

    // Load student progress only if there are students
    if (weekSubjects.length > 0 && students.length > 0) {
      const contentItemIds = weekSubjects.map(d => d.contentItemId)
      const studentIds     = students.map(s => s.id)

      const sessions = await db
        .select({
          studentId:     studentSessions.studentId,
          contentItemId: studentSessions.contentItemId,
          completed:     studentSessions.completed,
        })
        .from(studentSessions)
        .where(and(
          inArray(studentSessions.studentId, studentIds),
          inArray(studentSessions.contentItemId, contentItemIds),
        ))

      for (const s of sessions) {
        if (s.completed) {
          if (!sessionMap.has(s.studentId)) sessionMap.set(s.studentId, new Set())
          sessionMap.get(s.studentId)!.add(s.contentItemId)
        } else {
          if (!inProgressMap.has(s.studentId)) inProgressMap.set(s.studentId, new Set())
          inProgressMap.get(s.studentId)!.add(s.contentItemId)
        }
      }
    }
  }

  const totalThisWeek   = weekSubjects.length
  const speakingDay     = weekSubjects.find(ws => ws.subject === 'public_speaking')
  const buildDay        = weekSubjects.find(ws => ws.subject === 'build')


  const weekHref = (w: string) =>
    `/teacher?week=${w}${qClassroomId ? `&classroomId=${qClassroomId}` : ''}`
  const iconLink = 'inline-flex h-8 w-8 items-center justify-center rounded-md border border-paper-edge bg-paper text-ink-soft hover:bg-paper-deep hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent'
  const topLink = 'rounded-md px-2 py-1 text-sm font-semibold text-ink-soft hover:text-ink hover:bg-paper-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent'
  const panel = 'rounded-xl border border-paper-edge bg-white/60 p-4 sm:p-5'
  const panelTitle = 'font-display text-xl font-semibold text-ink'

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans">
      {/* Header */}
      <header className="bg-paper border-b border-paper-edge px-4 sm:px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-faint truncate">
              {isAdmin ? 'Admin view' : 'KeenKids Teacher'}{school?.name ? ` · ${school.name}` : ''}
            </p>
            <h1 className="font-display text-2xl font-semibold leading-tight text-ink truncate">
              {classroom?.name ?? (isAdmin ? 'Pick a classroom' : 'No classroom yet')}
            </h1>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isAdmin && <Link href="/admin" className={topLink}>← Admin</Link>}
            <Link href="/account/password" className={topLink}>Password</Link>
            <form action="/api/v1/auth/logout" method="POST">
              <button type="submit" className={topLink}>Sign out</button>
            </form>
          </div>
        </div>
      </header>

      {/* Class switcher: only when the teacher has several classrooms */}
      {!isAdmin && teacherClassrooms.length > 1 && (
        <nav aria-label="Classes" className="bg-paper-deep border-b border-paper-edge px-4 sm:px-6 py-2 flex-shrink-0 overflow-x-auto">
          <div className="inline-flex gap-1 rounded-lg border border-paper-edge bg-paper p-1">
            {teacherClassrooms.map(c => {
              const gradeLabel = c.gradeBand === 'g1-2' ? 'Gr 1–2' : 'Gr 3–4'
              const label = c.schoolName ? `${c.schoolName} ${gradeLabel}` : gradeLabel
              const current = classroom?.id === c.id
              return (
                <Link
                  key={c.id}
                  href={`/teacher?classroomId=${c.id}`}
                  aria-current={current ? 'page' : undefined}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    current ? 'bg-accent text-white' : 'text-ink-soft hover:bg-paper-deep hover:text-ink'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </div>
        </nav>
      )}

      {/* Admin classroom picker */}
      {isAdmin && (
        <div className="bg-paper-deep border-b border-paper-edge px-4 sm:px-6 py-3 flex-shrink-0">
          <form method="GET" action="/teacher" className="flex items-center gap-3 max-w-3xl">
            <label htmlFor="admin-classroom" className="text-sm font-bold text-ink-soft whitespace-nowrap">Classroom</label>
            <select
              id="admin-classroom"
              name="classroomId"
              defaultValue={qClassroomId ?? ''}
              className="flex-1 min-w-0 bg-paper border border-paper-edge rounded-lg px-3 py-2 text-sm font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="">Pick a classroom</option>
              {allClassrooms.map(c => (
                <option key={c.id} value={c.id}>
                  {c.schoolName ? `${c.schoolName} — ` : ''}{c.name} (Grade {c.gradeLevel})
                </option>
              ))}
            </select>
            <button type="submit" className="bg-accent hover:bg-accent-dark text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              Load
            </button>
          </form>
        </div>
      )}

      {/* Sidebar + content */}
      <div className="flex flex-1">
        <TeacherSidebar
          activePage="dashboard"
          speakingHref={speakingDay ? `/teacher/speaking/${speakingDay.dayId}${isAdmin && qClassroomId ? `?classroomId=${qClassroomId}` : ''}` : null}
          buildDayId={buildDay?.dayId ?? null}
          subjectOrder={weekSubjects.map(ws => ws.subject as ActivitySubject)}
          email={session.email}
          scienceWeek={Math.max(1, Math.round((new Date(mondayStr).getTime() - new Date(PROGRAM_START).getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1)}
        />
        <main className="flex-1 min-w-0 px-3 sm:px-6 py-5 sm:py-6">
        <div className="mx-auto max-w-4xl space-y-6">

        {/* ── Access code + preview week ── */}
        <section aria-label="Class access" className="flex flex-wrap items-stretch gap-4">
          <div className="rounded-xl border border-paper-edge bg-paper-deep px-5 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Class access code</p>
            <p className="font-display text-4xl font-bold leading-tight tracking-[0.14em] text-ink tabular-nums">
              {classroom?.accessCode ?? '—'}
            </p>
            <p className="text-xs text-ink-faint">Students enter this on the login screen</p>
          </div>
          {classroom && (
            <div className="flex-1 min-w-[16rem] rounded-xl border border-paper-edge px-5 py-3 flex flex-col justify-center gap-1">
              <WeekOverrideControl
                classroomId={classroom.id}
                currentActiveWeek={(classroom as any).activeWeek ?? null}
                assignedWeeks={assignedWeeks}
              />
              <p className="text-xs text-ink-faint">Set to Auto before class starts.</p>
            </div>
          )}
        </section>

        {/* ── This Week ── */}
        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              {isPrevDisabled ? (
                <span aria-hidden="true" className={`${iconLink} opacity-40 cursor-not-allowed`}>←</span>
              ) : (
                <Link href={weekHref(prevWeek)} aria-label="Previous week" className={iconLink}>←</Link>
              )}
              <div className="min-w-[8rem]">
                <h2 className={`${panelTitle} leading-none`}>{isCurrentWeek ? 'This week' : 'Week of'}</h2>
                <p className="text-xs text-ink-faint mt-1">{formatWeekLabel(mondayStr)}</p>
              </div>
              <Link href={weekHref(nextWeek)} aria-label="Next week" className={iconLink}>→</Link>
            </div>
            <Link href="/teacher/curriculum" className="rounded-lg border border-accent px-3 py-1.5 text-sm font-bold text-accent-dark hover:bg-accent-tint transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              {thisWeek ? 'Change curriculum' : 'Assign curriculum'}
            </Link>
          </div>
          {isBeforeStart ? (
            <div className="py-6 text-center text-ink-soft">
              <p className="font-semibold">Program starts Aug 31</p>
              <p className="text-sm mt-1">No activities before the first week.</p>
            </div>
          ) : thisWeek ? (
            <div>
              <p className="text-sm font-bold text-ink-soft mb-2">{thisWeek.weekTitle}</p>
              <ul className="divide-y divide-paper-edge border-y border-paper-edge">
                {weekSubjects.filter(ws => ws.subject !== 'math').map(ws => {
                  const emoji = SUBJECT_EMOJI[ws.subject as Subject]
                  const label = SUBJECT_LABEL[ws.subject as Subject]
                  let href = '/teacher'
                  if (ws.subject === 'build') href = `/build/day/${ws.dayId}`
                  else if (ws.subject === 'coding') href = `/teacher/coding/${ws.dayId}`
                  else if (ws.subject === 'public_speaking' && speakingDay) href = `/teacher/speaking/${speakingDay.dayId}${isAdmin && qClassroomId ? `?classroomId=${qClassroomId}` : ''}`
                  else if (ws.subject === 'science') href = '/teacher/science'
                  return (
                    <li key={ws.contentItemId}>
                      <Link href={href}
                        className="group flex items-center gap-3 py-3 pr-2 hover:bg-paper-deep/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                        <span aria-hidden="true" className={`self-stretch w-1 rounded-full ${SUBJECT_MARKER[ws.subject] ?? 'bg-paper-edge'}`} />
                        <span aria-hidden="true" className="text-lg w-6 text-center">{emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">{label}</p>
                          <p className="font-bold text-ink truncate">{ws.title}</p>
                        </div>
                        <span aria-hidden="true" className="text-ink-faint group-hover:text-accent font-bold">→</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <SendReportButton
                weekStartDate={mondayStr}
                weekTitle={thisWeek.weekTitle}
                studentCount={students.length}
                classroomId={classroom?.id}
              />
            </div>
          ) : (
            <div className="py-6 text-center text-ink-soft">
              <p className="mb-2">No curriculum assigned for this week yet.</p>
              <Link href="/teacher/curriculum" className="text-accent-dark font-bold underline underline-offset-2">Assign now →</Link>
            </div>
          )}
        </section>

        {/* ── Student Progress ── */}
        <section className={panel}>
          <h2 className={`${panelTitle} mb-4`}>
            This week&apos;s progress
            {totalThisWeek > 0 && (
              <span className="ml-2 text-sm font-sans font-semibold text-ink-faint">{totalThisWeek} {totalThisWeek === 1 ? 'activity' : 'activities'}</span>
            )}
          </h2>

          {students.length === 0 ? (
            <p className="text-ink-soft py-4 text-sm">No students yet.</p>
          ) : !thisWeek ? (
            <p className="text-ink-soft py-4 text-sm">Assign a curriculum week to see progress.</p>
          ) : (
            <>
              {totalThisWeek > 0 && (() => {
                const { allDone, inProgress, notStarted, classPct } = summarizeClassProgress(
                  students.map(s => {
                    const completedCount = sessionMap.get(s.id)?.size ?? 0
                    const startedCount = (inProgressMap.get(s.id)?.size ?? 0) + completedCount
                    return { id: s.id, completedCount, startedCount }
                  }),
                  totalThisWeek,
                )

                return (
                  <div className="mb-4">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">Class completion</span>
                      <span className="font-display text-2xl font-bold text-ink tabular-nums">{classPct}%</span>
                    </div>
                    <div className="h-2 bg-paper-edge rounded-full overflow-hidden" role="progressbar" aria-valuenow={classPct} aria-valuemin={0} aria-valuemax={100} aria-label="Class completion">
                      <div className="h-2 bg-accent rounded-full transition-all" style={{ width: `${classPct}%` }} />
                    </div>
                    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <div className="flex items-center gap-1.5"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-green-700" /><dd className="font-bold text-ink tabular-nums">{allDone}</dd><dt className="text-ink-soft">done</dt></div>
                      <div className="flex items-center gap-1.5"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-amber-500" /><dd className="font-bold text-ink tabular-nums">{inProgress}</dd><dt className="text-ink-soft">in progress</dt></div>
                      <div className="flex items-center gap-1.5"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full border-2 border-ink-faint" /><dd className="font-bold text-ink tabular-nums">{notStarted}</dd><dt className="text-ink-soft">not yet</dt></div>
                    </dl>
                  </div>
                )
              })()}

              <div className="border-t border-paper-edge">
                {weekSubjects.length > 0 && (
                  <div className="flex items-center gap-2 py-2 pl-[3.25rem] text-ink-soft">
                    {weekSubjects.filter(ws => ws.subject !== 'math').map(ws => (
                      <div key={ws.contentItemId} className="w-9 text-center" title={SUBJECT_LABEL[ws.subject as Subject]}>
                        <span aria-hidden="true" className="text-base">{SUBJECT_EMOJI[ws.subject as Subject]}</span>
                        <span className="sr-only">{SUBJECT_LABEL[ws.subject as Subject]}</span>
                      </div>
                    ))}
                    <div className="ml-auto text-xs font-bold uppercase tracking-wider pr-1">Done</div>
                  </div>
                )}

                <ul className="divide-y divide-paper-edge border-t border-paper-edge">
                  {students.map(student => {
                    const completedIds   = sessionMap.get(student.id) ?? new Set<string>()
                    const inProgressIds  = inProgressMap.get(student.id) ?? new Set<string>()
                    const doneCount      = completedIds.size
                    const pct            = totalThisWeek > 0 ? Math.round((doneCount / totalThisWeek) * 100) : 0
                    const neverLoggedIn  = !student.lastActiveAt
                    const isAllDone      = doneCount >= totalThisWeek && totalThisWeek > 0

                    const daysAgo = student.lastActiveAt
                      ? Math.floor((Date.now() - new Date(student.lastActiveAt).getTime()) / 86400000)
                      : null

                    return (
                      <li key={student.id} className="flex items-center gap-3 py-2.5">
                        <div aria-hidden="true" className="w-9 h-9 rounded-full flex items-center justify-center text-xl flex-shrink-0 bg-paper-deep">
                          {AVATARS[((student.avatarId ?? 1) - 1) % 8]}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 mb-1">
                            <p className="font-bold text-ink text-sm truncate">{student.displayName ?? student.name}</p>
                            {isAllDone      && <span className="text-xs text-green-800 font-bold shrink-0">All done</span>}
                            {!isAllDone && daysAgo === 0 && <span className="text-xs text-accent-dark font-bold shrink-0">Active today</span>}
                            {!isAllDone && daysAgo === 1 && <span className="text-xs text-ink-soft shrink-0">Yesterday</span>}
                            {!isAllDone && daysAgo !== null && daysAgo > 1 && <span className="text-xs text-orange-800 font-bold shrink-0">{daysAgo}d ago</span>}
                            {neverLoggedIn  && <span className="text-xs text-red-800 font-bold shrink-0">Never logged in</span>}
                          </div>
                          {weekSubjects.length > 0 ? (
                            <div className="flex items-center gap-2">
                              {weekSubjects.filter(ws => ws.subject !== 'math').map(ws => {
                                const done  = completedIds.has(ws.contentItemId)
                                const going = inProgressIds.has(ws.contentItemId)
                                const status = done ? 'Done' : going ? 'In progress' : 'Not started'
                                return (
                                  <div key={ws.contentItemId} className="w-9 flex items-center justify-center" title={`${SUBJECT_LABEL[ws.subject as Subject]}: ${status}`}>
                                    <span
                                      aria-hidden="true"
                                      className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-black leading-none ${
                                        done ? 'bg-green-700 text-white'
                                        : going ? 'bg-amber-400 text-ink'
                                        : 'border-2 border-ink-faint text-transparent'
                                      }`}
                                    >
                                      {done ? '✓' : going ? '…' : '·'}
                                    </span>
                                    <span className="sr-only">{`${SUBJECT_LABEL[ws.subject as Subject]}: ${status}`}</span>
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <div className="h-2 bg-paper-edge rounded-full overflow-hidden">
                              <div className="h-2 bg-accent rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          )}
                        </div>

                        <div className="text-right flex-shrink-0 w-10">
                          <span className={`text-sm font-black tabular-nums ${isAllDone ? 'text-green-800' : 'text-ink-soft'}`}>
                            {doneCount}/{totalThisWeek || '?'}
                          </span>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-green-700 text-white text-[9px] font-black flex items-center justify-center">✓</span>Completed</span>
                <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-amber-400" />In progress</span>
                <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border-2 border-ink-faint" />Not started</span>
              </p>
            </>
          )}
        </section>

        {/* ── Manage Students ── */}
        <section id="students" className={`${panel} scroll-mt-4`}>
          <h2 className={`${panelTitle} mb-4`}>
            Students
            <span className="ml-2 text-sm font-sans font-semibold text-ink-faint">{students.length}</span>
          </h2>
          <StudentManager
            key={classroom?.id}
            classroomId={classroom?.id}
            initialStudents={students.map(s => ({
              id: s.id,
              name: s.name,
              displayName: s.displayName,
              avatarId: s.avatarId,
              pin: s.pin ?? null,
              parentName: s.parentName ?? null,
              parentEmail: s.parentEmail ?? null,
              parentPhone: s.parentPhone ?? null,
            }))}
          />
          <CoTeacherPanel />
        </section>

        </div>
        </main>
      </div>
    </div>
  )
}
