import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { curriculum, curriculumDays, curriculumContent, contentItems, codingProjects, studentSessions } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getSession } from '@/lib/auth/jwt'

// Temporary debug endpoint — mimics what coding/day/[dayId]/page.tsx does
// and returns the result as JSON so we can see what crashes.
// Visit: /api/v1/debug/coding-page?dayId=<uuid>
export async function GET(req: NextRequest) {
  const results: Record<string, unknown> = {}
  try {
    const session = await getSession()
    results.session = session ? { sub: session.sub, role: session.role, gradeBand: session.gradeBand } : null
    if (!session) return NextResponse.json({ error: 'not logged in', results })

    const dayId = req.nextUrl.searchParams.get('dayId') ?? ''
    results.dayId = dayId

    const [day] = await db.select().from(curriculumDays).where(eq(curriculumDays.id, dayId)).limit(1)
    results.day = day ?? null
    if (!day) return NextResponse.json({ error: 'day not found', results })

    const items = await db
      .select({ curriculumContentId: curriculumContent.id, contentItem: contentItems })
      .from(curriculumContent)
      .innerJoin(contentItems, eq(curriculumContent.contentItemId, contentItems.id))
      .where(eq(curriculumContent.curriculumDayId, day.id))
      .orderBy(curriculumContent.orderIndex)

    results.itemCount = items.length
    if (items.length === 0) return NextResponse.json({ error: 'no content items', results })

    const { curriculumContentId, contentItem: item } = items[0]
    results.contentItemId = curriculumContentId
    results.itemId = item.id
    results.itemTitle = item.title
    results.itemGradeBand = item.gradeBand

    const meta = item.metadata as any
    results.metaKeys = meta ? Object.keys(meta) : null
    results.metaLanguage = meta?.language
    results.metaTeacherOnly = meta?.teacherOnly
    results.stepsType = typeof meta?.steps
    results.stepsIsArray = Array.isArray(meta?.steps)
    results.stepsLength = Array.isArray(meta?.steps) ? meta.steps.length : null
    results.stepsFirstType = Array.isArray(meta?.steps) && meta.steps.length > 0 ? typeof meta.steps[0] : null
    if (typeof meta?.steps?.[0] === 'object' && meta.steps[0] !== null) {
      results.stepsFirstKeys = Object.keys(meta.steps[0])
    } else if (typeof meta?.steps?.[0] === 'string') {
      results.stepsFirstSnippet = String(meta.steps[0]).slice(0, 80)
    }
    results.challengesLength = Array.isArray(meta?.challenges) ? meta.challenges.length : null
    results.stepCount = item.stepCount
    results.tutorialStepsIsArray = Array.isArray(meta?.tutorialSteps)
    results.tutorialStepsLength = Array.isArray(meta?.tutorialSteps) ? meta.tutorialSteps.length : null
    results.tutorialStepsFirstTitle = Array.isArray(meta?.tutorialSteps) && meta.tutorialSteps.length > 0
      ? meta.tutorialSteps[0]?.title : null

    const [project] = await db
      .select({ id: codingProjects.id, r2Key: codingProjects.r2Key })
      .from(codingProjects)
      .where(and(
        eq(codingProjects.studentId, session.sub),
        eq(codingProjects.curriculumContentId, curriculumContentId),
      ))
      .limit(1)
    results.projectId = project?.id ?? null

    const [sessionData] = await db
      .select({ lastStepIndex: studentSessions.lastStepIndex, sessionData: studentSessions.sessionData })
      .from(studentSessions)
      .where(and(
        eq(studentSessions.studentId, session.sub),
        eq(studentSessions.contentItemId, item.id),
      ))
      .limit(1)
    results.lastStepIndex = sessionData?.lastStepIndex ?? null
    const rawSession = (sessionData?.sessionData as Record<string, unknown>) ?? {}
    results.tutorialSeenInSession = rawSession?.tutorialSeen ?? null

    const [thisCurriculum] = await db
      .select({ weekNumber: curriculum.weekNumber, gradeBand: curriculum.gradeBand })
      .from(curriculum)
      .where(eq(curriculum.id, day.curriculumId))
      .limit(1)
    results.weekNumber = thisCurriculum?.weekNumber ?? null
    results.curriculumGradeBand = thisCurriculum?.gradeBand ?? null

    return NextResponse.json({ ok: true, results })
  } catch (err: any) {
    return NextResponse.json({
      error: err?.message ?? String(err),
      stack: err?.stack?.split('\n').slice(0, 10).join('\n') ?? null,
      results,
    }, { status: 500 })
  }
}
