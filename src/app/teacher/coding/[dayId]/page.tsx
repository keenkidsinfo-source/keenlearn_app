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
  const meta = item.metadata as any

  // Load classroom
  const classroom = session.role === 'admin'
    ? null
    : await getTeacherClassroom(session.sub)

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

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-purple-700 text-white px-6 py-4 shrink-0 flex items-center gap-4">
        <Link href="/teacher" className="text-purple-300 hover:text-white text-2xl">←</Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-black text-lg truncate">💻 {item.title}</h1>
          {day.theme && <p className="text-purple-200 text-xs">{day.theme}</p>}
        </div>
        {classroom && (
          <span className="bg-purple-600 text-purple-100 text-xs font-bold px-3 py-1 rounded-xl">
            {classroom.name}
          </span>
        )}
      </header>

      <div className="flex flex-1 min-h-0">
        <TeacherSidebar activePage="coding" />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Steps + Challenges panel */}
          {(steps.length > 0 || challenges.length > 0) && (
            <section>
              <h2 className="font-black text-gray-700 text-sm uppercase tracking-wide mb-3">
                📋 Today&apos;s Steps {isTeacherOnly && <span className="text-purple-500">(teacher-only — project these)</span>}
              </h2>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm divide-y divide-gray-100">
                {steps.map((step, i) => (
                  <div key={i} className="px-4 py-3 flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-gray-700 whitespace-pre-line leading-snug">{step}</p>
                  </div>
                ))}
                {challenges.length > 0 && (
                  <div className="px-4 py-4 bg-yellow-50 space-y-3">
                    <p className="text-xs font-black text-yellow-700 uppercase tracking-wide">🎯 Challenges — unlock per student below</p>
                    {challenges.map((c, i) => (
                      <div key={c.id} className="bg-white border-2 border-yellow-200 rounded-xl px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 rounded-full bg-yellow-400 text-white font-black text-xs flex items-center justify-center shrink-0">
                            C{i + 1}
                          </span>
                          <p className="font-black text-gray-800 text-sm">{c.title}</p>
                        </div>
                        <p className="text-sm text-gray-600 ml-8">{c.hint}</p>
                        {(c.blocks?.length ?? 0) > 0 && (
                          <div className="flex flex-col gap-1 mt-2 ml-8">
                            {(c.blocks ?? []).map((b, j) => (
                              <span key={j} className="bg-yellow-100 text-yellow-900 text-[11px] font-semibold px-2 py-1 rounded">
                                {b}
                              </span>
                            ))}
                          </div>
                        )}
                        {(c.tips?.length ?? 0) > 0 && (
                          <div className="mt-2 ml-8">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-wide mb-1">💡 Tips for students</p>
                            <ol className="flex flex-col gap-0.5 list-decimal pl-4">
                              {(c.tips ?? []).map((tip, j) => (
                                <li key={j} className="text-[11px] text-blue-800">{tip}</li>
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
              <div className="flex items-center gap-3 mb-3">
                <h2 className="font-black text-gray-700 text-sm uppercase tracking-wide">
                  🎯 Unlock Challenges Per Student
                </h2>
                <span className="text-xs text-gray-400">{challenges.length} challenges total</span>
              </div>
              {students.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No students in classroom yet.</p>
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
            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 text-sm text-blue-700">
              This coding day uses the standard step-by-step model — no per-student challenge unlocking needed.
              Students follow the steps on their own devices.
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
