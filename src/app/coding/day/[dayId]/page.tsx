export const dynamic = 'force-dynamic'

import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth/jwt'
import { db } from '@/lib/db'
import { curriculum, curriculumDays, curriculumContent, contentItems, codingProjects, studentSessions } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { CodingSandbox } from './CodingSandbox'
import { catalogGame, catalogTheme, catalogTitle, withCatalogLesson } from '@/lib/coding/games/lesson'
import { getGame, isRetiredSlug } from '@/lib/coding/games/catalog'
import { schoolSlugOfClassroom } from '@/lib/school-slug'
import { classifyRetiredSave } from '@/lib/coding/games/retired-save'
import { studentCanOpenDay } from '@/lib/classroom-week'

interface Props {
  params: Promise<{ dayId: string }>
  searchParams: Promise<{ fresh?: string; tutorial?: string }>
}

export default async function CodingDayPage({ params, searchParams }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')
  // Coding editor is for students only — teachers use the theory slides
  if (session.role === 'teacher' || session.role === 'admin') redirect('/teacher')

  const { dayId } = await params
  const { fresh, tutorial } = await searchParams
  // Students open only weeks that have started (this week or earlier) for their own classroom.
  if (session.role === 'student' && !(await studentCanOpenDay(session.classroomId, dayId))) redirect('/dashboard')
  // ?tutorial=1 forces the tutorial screen to show — for teacher/admin preview only
  const forceShowTutorial = tutorial === '1'

  const [day] = await db.select().from(curriculumDays).where(eq(curriculumDays.id, dayId)).limit(1)
  if (!day || day.subject !== 'coding') notFound()

  const items = await db
    .select({ curriculumContentId: curriculumContent.id, contentItem: contentItems })
    .from(curriculumContent)
    .innerJoin(contentItems, eq(curriculumContent.contentItemId, contentItems.id))
    .where(eq(curriculumContent.curriculumDayId, day.id))
    .orderBy(curriculumContent.orderIndex)

  if (items.length === 0) notFound()
  const { curriculumContentId, contentItem: item } = items[0]

  const [project] = await db
    .select()
    .from(codingProjects)
    .where(and(
      eq(codingProjects.studentId, session.sub),
      eq(codingProjects.curriculumContentId, curriculumContentId),
    ))
    // Deterministic: if duplicates ever exist, the newest save wins.
    .orderBy(desc(codingProjects.lastSavedAt))
    .limit(1)

  // Load saved step position (same mechanism as build page)
  const [sessionData] = await db
    .select()
    .from(studentSessions)
    .where(and(
      eq(studentSessions.studentId, session.sub),
      eq(studentSessions.contentItemId, item.id),
    ))
    .limit(1)

  // A lesson stored under a retired game (Week 15's Parcel Post) teaches its
  // replacement. A child who already built something in the old game keeps it,
  // with the old steps; an untouched old starter gives way to the new game.
  const storedSlug = (item.metadata as { slug?: unknown } | null)?.slug
  const retired = !fresh && project && typeof storedSlug === 'string' && isRetiredSlug(storedSlug)
    ? await classifyRetiredSave(getGame(storedSlug)!, project)
    : null
  const keepRetired = retired === 'work'

  // A school with its own version of the game (Mattos) gets its steps. When
  // that version has its own starter, a save made from the base game's
  // starter is either the child's work (kept, with the base steps) or an
  // untouched starter (set aside so the school's starter loads).
  const school = await schoolSlugOfClassroom(session.classroomId)
  const base = keepRetired ? undefined : catalogGame(item.metadata)
  const own = base ? catalogGame(item.metadata, { school }) : undefined
  const ownLesson = own?.variant && (item.gradeBand === 'g1-2' || item.gradeBand === 'g3-4') ? own.bands[item.gradeBand] : undefined
  let baseSave: 'work' | 'empty' | 'other' | null = null
  if (!fresh && project && base && ownLesson?.starterUrl && ownLesson.spriteNames
      && (await classifyRetiredSave({ spriteNames: ownLesson.spriteNames }, project)) === 'other') {
    baseSave = await classifyRetiredSave(base, project)
  }
  const keepBase = baseSave === 'work'
  const setAsideRetired = retired === 'empty' || baseSave === 'empty'

  // Language from metadata, fall back to grade band
  // Winter games (metadata.slug) read their steps from the catalog in code.
  const meta = withCatalogLesson(item.metadata, item.gradeBand, { keepRetired, school, keepBase }) as any
  const language: 'scratch' | 'python' = meta?.language ?? (session.gradeBand === 'g3-4' ? 'python' : 'scratch')

  // If the student clicked "Start fresh", wipe the saved project server-side so the
  // blank editor is guaranteed — even if the client-side DELETE request failed.
  // Then redirect to the clean URL so ?fresh=1 doesn't stick: otherwise every
  // refresh would wipe the student's new work again. After the redirect the
  // lesson's starter loads as usual (the maze for Week 11).
  if (fresh) {
    if (project) {
      await db.delete(codingProjects).where(
        and(eq(codingProjects.id, project.id), eq(codingProjects.studentId, session.sub))
      )
    }
    redirect(`/coding/day/${dayId}`)
  }
  // Treat a tiny W7 save (≤5 KB, no R2 key) as if there's no project — it's the blank
  // default Scratch cat, not the student's actual work. This lets the starter/prev-week
  // fallback kick in and load the correct starting file instead of the empty canvas.
  // Lessons published with a stable slug (the winter games onward) never use
  // this heuristic: any existing save wins over the starter, even an
  // intentionally empty one.
  const projectIsTiny = !meta?.slug && project && !project.r2Key && (project.projectData?.length ?? 0) <= 5000
  const effectiveProject = (fresh || projectIsTiny || setAsideRetired) ? null : project

  const projectUrl = (language === 'scratch' && effectiveProject && (effectiveProject.projectData || effectiveProject.r2Key))
    ? `/api/v1/coding/${effectiveProject.id}/data`
    : null
  const savedCode = (language === 'python' && effectiveProject?.projectData)
    ? effectiveProject.projectData
    : null

  // Starter URL priority (highest → lowest):
  //   1. Student's own saved project from the PREVIOUS week — continuity first
  //   2. meta.starterUrl — explicit starter as fallback when no prev-week project exists
  //   3. Blank TurboWarp canvas
  // Skip when the student clicked "Start fresh" or metadata opts out.
  let starterUrl: string | null = null
  if (!effectiveProject && language === 'scratch' && !fresh) {
    if (!meta?.noStarterFallback && !meta?.slug) {
      // 1. Try prev-week project first — students continue their own work
      try {
        const [thisCurriculum] = await db
          .select({ weekNumber: curriculum.weekNumber, gradeBand: curriculum.gradeBand })
          .from(curriculum)
          .where(eq(curriculum.id, day.curriculumId))
          .limit(1)

        if (thisCurriculum && thisCurriculum.weekNumber > 1) {
          const [prevDay] = await db
            .select({ id: curriculumDays.id })
            .from(curriculumDays)
            .innerJoin(curriculum, eq(curriculum.id, curriculumDays.curriculumId))
            .where(and(
              eq(curriculum.weekNumber, thisCurriculum.weekNumber - 1),
              eq(curriculum.gradeBand, thisCurriculum.gradeBand),
              eq(curriculumDays.subject, 'coding'),
            ))
            .limit(1)

          if (prevDay) {
            const [prevContent] = await db
              .select({ id: curriculumContent.id })
              .from(curriculumContent)
              .where(eq(curriculumContent.curriculumDayId, prevDay.id))
              .limit(1)

            if (prevContent) {
              const [prevProject] = await db
                .select()
                .from(codingProjects)
                .where(and(
                  eq(codingProjects.studentId, session.sub),
                  eq(codingProjects.curriculumContentId, prevContent.id),
                ))
                .limit(1)

              if (prevProject && (prevProject.projectData || prevProject.r2Key)) {
                const prevSize = prevProject.projectData
                  ? prevProject.projectData.length
                  : 999999
                if (prevSize > 5000) {
                  starterUrl = `/api/v1/coding/${prevProject.id}/data`
                }
              }
            }
          }
        }
      } catch (e) {
        console.error('[coding/day] prev-week starter fallback failed:', e)
      }
    }
    // 2. No prev-week project found → use explicit starter if provided
    if (!starterUrl && meta?.starterUrl) {
      starterUrl = meta.starterUrl
    }
  }

  // A set-aside old starter also drops its step position: the new game starts at step 1.
  const rawSessionData = setAsideRetired ? {} : (sessionData?.sessionData as Record<string, unknown>) ?? {}

  return (
    <CodingSandbox
      // Remount per lesson so client-side navigation never carries one
      // lesson's editor, saves or Python view into another.
      key={curriculumContentId}
      studentId={session.sub}
      contentItemId={curriculumContentId}
      sessionContentItemId={item.id}
      title={catalogTitle(item.metadata, item.title, { keepRetired })}
      theme={keepRetired ? day.theme ?? '' : catalogTheme(day.theme) ?? ''}
      language={language}
      projectId={effectiveProject?.id ?? null}
      projectUrl={projectUrl}
      starterUrl={starterUrl}
      savedCode={savedCode}
      gradeBand={session.gradeBand ?? null}
      challenge={meta?.challenge}
      tagline={meta?.tagline}
      steps={meta?.steps}
      stretchFrom={typeof meta?.stretchFrom === 'number' ? meta.stretchFrom : undefined}
      showStepsForG12={meta?.showStepsForG12 === true}
      levels={meta?.levels ?? null}
      g12StopAfter={meta?.g12StopAfter}
      initialStep={sessionData?.lastStepIndex ?? 0}
      teacherOnly={meta?.teacherOnly}
      challenges={meta?.challenges}
      unlockedChallenges={(rawSessionData?.unlockedChallenges as string[]) ?? []}
      tutorialSteps={meta?.tutorialSteps}
      tutorialSeen={forceShowTutorial ? false : (rawSessionData?.tutorialSeen as boolean) ?? false}
      sessionDataRaw={rawSessionData}
    />
  )
}
