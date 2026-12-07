export const dynamic = 'force-dynamic'

import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth/jwt'
import { db } from '@/lib/db'
import { curriculumDays, curriculumContent, contentItems, studentSessions } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getStepImageUrls } from '@/lib/r2/client'
import { ArtsActivity } from './ArtsActivity'
import { studentCanOpenDay } from '@/lib/classroom-week'

interface Props { params: { dayId: string } }

export default async function ArtsDayPage({ params }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')
  // Students open only weeks that have started (this week or earlier) for their own classroom.
  if (session.role === 'student' && !(await studentCanOpenDay(session.classroomId, params.dayId))) redirect('/dashboard')

  const [day] = await db.select().from(curriculumDays).where(eq(curriculumDays.id, params.dayId)).limit(1)
  if (!day || day.subject !== 'arts') notFound()

  const items = await db
    .select({ contentItem: contentItems })
    .from(curriculumContent)
    .innerJoin(contentItems, eq(curriculumContent.contentItemId, contentItems.id))
    .where(eq(curriculumContent.curriculumDayId, day.id))
    .orderBy(curriculumContent.orderIndex)

  if (items.length === 0) notFound()
  const item = items[0].contentItem

  const [sessionData] = await db
    .select()
    .from(studentSessions)
    .where(and(eq(studentSessions.studentId, session.sub), eq(studentSessions.contentItemId, item.id)))
    .limit(1)

  const stepUrls = item.stepCount && item.contentUrl
    ? await getStepImageUrls(item.contentUrl.replace(/\/$/, ''), item.stepCount)
    : []

  return (
    <ArtsActivity
      contentItemId={item.id}
      title={item.title}
      description={item.description ?? ''}
      theme={day.theme ?? ''}
      stepUrls={stepUrls}
      initialStep={sessionData?.lastStepIndex ?? 0}
      completed={sessionData?.completed ?? false}
      gradeBand={session.gradeBand ?? null}
    />
  )
}
