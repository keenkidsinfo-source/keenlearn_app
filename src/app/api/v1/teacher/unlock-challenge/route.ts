import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/jwt'
import { db } from '@/lib/db'
import { studentSessions, users } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getTeacherClassroom } from '@/lib/teacher-classroom'

// POST /api/v1/teacher/unlock-challenge
// Body: { studentId, contentItemId, challengeId, unlock: boolean }
// Adds or removes a challenge ID from student_sessions.metadata.unlockedChallenges
export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || (session.role !== 'teacher' && session.role !== 'admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { studentId, contentItemId, challengeId, unlock = true } = body

  if (!studentId || !contentItemId || !challengeId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Verify teacher owns the classroom this student belongs to (skip for admin)
  if (session.role === 'teacher') {
    const classroom = await getTeacherClassroom(session.sub)
    if (!classroom) {
      return NextResponse.json({ error: 'No classroom' }, { status: 403 })
    }
    const [student] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, studentId), eq(users.classroomId, classroom.id)))
      .limit(1)
    if (!student) {
      return NextResponse.json({ error: 'Student not in your classroom' }, { status: 403 })
    }
  }

  // Load or create the student_sessions row
  const [existing] = await db
    .select()
    .from(studentSessions)
    .where(and(
      eq(studentSessions.studentId, studentId),
      eq(studentSessions.contentItemId, contentItemId),
    ))
    .limit(1)

  const currentSessionData = (existing?.sessionData as any) ?? {}
  const currentUnlocked: string[] = currentSessionData.unlockedChallenges ?? []

  let newUnlocked: string[]
  if (unlock) {
    newUnlocked = currentUnlocked.includes(challengeId)
      ? currentUnlocked
      : [...currentUnlocked, challengeId]
  } else {
    newUnlocked = currentUnlocked.filter((id: string) => id !== challengeId)
  }

  const newSessionData = { ...currentSessionData, unlockedChallenges: newUnlocked }

  if (existing) {
    await db
      .update(studentSessions)
      .set({ sessionData: newSessionData })
      .where(and(
        eq(studentSessions.studentId, studentId),
        eq(studentSessions.contentItemId, contentItemId),
      ))
  } else {
    await db.insert(studentSessions).values({
      studentId,
      contentItemId,
      lastStepIndex: 0,
      progressPct: 0,
      completed: false,
      sessionData: newSessionData,
    })
  }

  return NextResponse.json({ ok: true, unlockedChallenges: newUnlocked })
}
