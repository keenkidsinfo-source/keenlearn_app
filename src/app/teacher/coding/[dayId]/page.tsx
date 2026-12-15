export const dynamic = 'force-dynamic'

import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth/jwt'
import { db } from '@/lib/db'
import {
  users, classrooms, curriculumDays, curriculumContent, contentItems,
  studentSessions, classroomTeachers,
} from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import Link from 'next/link'
import { TeacherSidebar } from '../../TeacherSidebar'
import { CodingClassClient } from './CodingClassClient'
import { getTeacherClassroom } from '@/lib/teacher-classroom'
import { LessonGuide } from './LessonGuide'
import { catalogGame, catalogTheme, catalogTitle, withCatalogLesson } from '@/lib/coding/games/lesson'
import { schoolSlugOfClassroom } from '@/lib/school-slug'

interface Props {
  params: Promise<{ dayId: string }>
}

export default async function TeacherCodingDayPage({ params }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role === 'student') redirect('/dashboard')

  const { dayId } = await params

  const [day] = await db
    .select()
    .from(curriculumDays)
    .where(eq(curriculumDays.id, dayId))
    .limit(1)

  if (!day || day.subject !== 'coding') notFound()

  // Load content item for this coding day
  const items = await db
    .select({ curriculumContentId: curriculumContent.id, contentItem: contentItems })
    .from(curriculumContent)
    .innerJoin(contentItems, eq(curriculumContent.contentItemId, contentItems.id))
    .where(eq(curriculumContent.curriculumDayId, day.id))
    .orderBy(curriculumContent.orderIndex)

  if (items.length === 0) notFound()
  const { contentItem: item } = items[0]

  // Load classroom
  const classroom = session.role === 'admin'
    ? null
    : await getTeacherClassroom(session.sub)

  // Winter games read their steps from the catalog in code, as the student
  // page does, in the version the classroom's school teaches.
  const school = await schoolSlugOfClassroom(classroom?.id)
  const meta = withCatalogLesson(item.metadata, item.gradeBand, { school }) as any

  // Load students
  const studentRows = classroom
    ? await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(and(eq(users.classroomId, classroom.id), eq(users.role, 'student')))
    : []

  // Load session data for all students to get unlocked challenges
  const sessionDataRows = studentRows.length > 0
    ? await db
        .select({
          studentId: studentSessions.studentId,
          sessionData: studentSessions.sessionData,
        })
        .from(studentSessions)
        .where(and(
          eq(studentSessions.contentItemId, item.id),
        ))
    : []

  const sessionByStudent = new Map(sessionDataRows.map(r => [r.studentId, r.sessionData as any]))

  const students = studentRows.map(s => ({
    id: s.id,
    name: s.name,
    unlockedChallenges: (sessionByStudent.get(s.id)?.unlockedChallenges ?? []) as string[],
  }))

  const challenges: { id: string; title: string; hint: string; blocks?: string[]; tips?: string[] }[] =
    meta?.challenges ?? []
  // Steps can be plain strings OR rich objects {emoji, title, text, tip}
  const rawSteps: (string | Record<string, string>)[] = meta?.steps ?? []
  const steps: string[] = rawSteps.map(s =>
    typeof s === 'object' ? `${s.emoji ?? ''} ${s.title ?? ''}\n${s.text ?? ''}`.trim() : s
  )
  const isTeacherOnly = !!meta?.teacherOnly
  const game = catalogGame(item.metadata, { school })

  const sectionTitle = 'text-xs font-bold uppercase tracking-wider text-ink-soft'

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans">
      {/* Header */}
      <header className="bg-paper border-b border-paper-edge px-4 sm:px-6 py-3 shrink-0 flex items-center gap-3">
        <Link
          href="/teacher"
          aria-label="Back to dashboard"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-paper-edge text-ink-soft hover:bg-paper-deep hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >←</Link>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-faint">Coding{day.theme ? ` · ${catalogTheme(day.theme)}` : ''}</p>
          <h1 className="font-display text-2xl font-semibold leading-tight truncate">{catalogTitle(item.metadata, item.title)}</h1>
        </div>
        {classroom && (
          <span className="rounded-md bg-paper-deep border border-paper-edge text-ink-soft text-xs font-bold px-3 py-1">
            {classroom.name}
          </span>
        )}
      </header>

      <div className="flex flex-1 min-h-0">
        <TeacherSidebar activePage="coding" />

        <main className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-4xl space-y-6">

          {game && <LessonGuide game={game} />}

          {/* Steps + Challenges panel */}
          {(steps.length > 0 || challenges.length > 0) && (
            <section>
              <h2 className={`${sectionTitle} mb-2`}>
                Today&apos;s steps {isTeacherOnly && <span className="text-accent-dark normal-case tracking-normal">(teacher-only, project these)</span>}
              </h2>
              <div className="rounded-xl border border-paper-edge bg-white/60 divide-y divide-paper-edge">
                {steps.map((step, i) => (
                  <div key={i} className="px-4 py-3 flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-accent-tint text-accent-dark font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-ink whitespace-pre-line leading-snug">{step}</p>
                  </div>
                ))}
                {challenges.length > 0 && (
                  <div className="px-4 py-4 space-y-3">
                    <p className={sectionTitle}>Challenges: unlock per student below</p>
                    {challenges.map((c, i) => (
                      <div key={c.id} className="border border-amber-300 bg-amber-50/70 rounded-lg px-4 py-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 rounded-full bg-amber-400 text-ink font-black text-xs flex items-center justify-center shrink-0">
                            C{i + 1}
                          </span>
                          <p className="font-bold text-ink text-sm">{c.title}</p>
                        </div>
                        <p className="text-sm text-ink-soft ml-8">{c.hint}</p>
                        {(c.blocks?.length ?? 0) > 0 && (
                          <div className="flex flex-col gap-1 mt-2 ml-8 items-start">
                            {(c.blocks ?? []).map((b, j) => (
                              <span key={j} className="bg-amber-100 text-amber-950 text-xs font-semibold px-2 py-1 rounded">
                                {b}
                              </span>
                            ))}
                          </div>
                        )}
                        {(c.tips?.length ?? 0) > 0 && (
                          <div className="mt-2 ml-8">
                            <p className={`${sectionTitle} mb-1`}>Tips for students</p>
                            <ol className="flex flex-col gap-0.5 list-decimal pl-4">
                              {(c.tips ?? []).map((tip, j) => (
                                <li key={j} className="text-xs text-ink-soft">{tip}</li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Per-student challenge unlock grid */}
          {challenges.length > 0 && (
            <section>
              <div className="flex items-baseline gap-3 mb-2">
                <h2 className={sectionTitle}>Unlock challenges per student</h2>
                <span className="text-xs text-ink-faint">{challenges.length} challenges total</span>
              </div>
              {students.length === 0 ? (
                <p className="text-sm text-ink-soft italic">No students in classroom yet.</p>
              ) : (
                <CodingClassClient
                  students={students}
                  challenges={challenges}
                  contentItemId={item.id}
                />
              )}
            </section>
          )}

          {challenges.length === 0 && !isTeacherOnly && (
            <div className="rounded-xl border border-paper-edge bg-accent-tint px-5 py-4 text-sm text-ink">
              This coding day uses the standard step-by-step model, so no per-student challenge unlocking is needed.
              Students follow the steps on their own devices.
            </div>
          )}
        </div>
        </main>
      </div>
    </div>
  )
}
