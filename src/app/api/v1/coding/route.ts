export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { codingProjects, curriculumContent, studentSessions } from '@/lib/db/schema'
import { and, desc, eq, sql } from 'drizzle-orm'
import { apiOk, apiError } from '@/lib/utils'

async function upsertCodingSession(studentId: string, curriculumContentId: string) {
  try {
    const [cc] = await db.select({ contentItemId: curriculumContent.contentItemId })
      .from(curriculumContent).where(eq(curriculumContent.id, curriculumContentId)).limit(1)
    if (!cc) return
    await db.insert(studentSessions).values({
      studentId,
      contentItemId: cc.contentItemId,
      progressPct: 50,
      lastActiveAt: new Date(),
      completed: false,
    }).onConflictDoUpdate({
      target: [studentSessions.studentId, studentSessions.contentItemId],
      set: { lastActiveAt: new Date(), progressPct: sql`GREATEST(student_sessions.progress_pct, 50)` },
    })
  } catch (e) {
    console.warn('[upsertCodingSession] failed:', e)
  }
}

// GET /api/v1/coding — list all coding projects for the current student
export async function GET(req: NextRequest) {
  const studentId = req.headers.get('x-user-id')
  if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)

  const projects = await db
    .select()
    .from(codingProjects)
    .where(eq(codingProjects.studentId, studentId))
    .orderBy(codingProjects.lastSavedAt)

  return apiOk(projects)
}

const createSchema = z.object({
  title:                z.string().min(1).max(100).optional(),
  language:             z.enum(['scratch', 'python', 'blocks']),
  curriculumContentId:  z.string().uuid().optional(),
  projectJson:          z.string().optional(),
})

// POST /api/v1/coding — create a new coding project and upload initial JSON to R2
export async function POST(req: NextRequest) {
  try {
    const studentId = req.headers.get('x-user-id')
    if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)

    const body = await req.json().catch(() => null)
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) {
      console.error('[POST /api/v1/coding] validation error', parsed.error.flatten())
      return apiError('Invalid request', 'VALIDATION_ERROR', 400)
    }

    const { title, language, curriculumContentId, projectJson } = parsed.data

    // Idempotent per student + lesson: a second create (the 8 s first-save
    // racing a manual Save, two tabs, an emergency-backup upload) updates the
    // existing project instead of creating a duplicate.
    if (curriculumContentId) {
      const [existing] = await db
        .select({ id: codingProjects.id })
        .from(codingProjects)
        .where(and(eq(codingProjects.studentId, studentId), eq(codingProjects.curriculumContentId, curriculumContentId)))
        .orderBy(desc(codingProjects.lastSavedAt))
        .limit(1)
      if (existing) {
        const [project] = await db
          .update(codingProjects)
          // An empty create never blanks an existing save.
          .set(projectJson ? { projectData: projectJson, lastSavedAt: new Date() } : { lastSavedAt: new Date() })
          .where(and(eq(codingProjects.id, existing.id), eq(codingProjects.studentId, studentId)))
          .returning()
        await upsertCodingSession(studentId, curriculumContentId)
        return apiOk(project, 200)
      }
    }

    const [project] = await db
      .insert(codingProjects)
      .values({
        studentId,
        title:               title ?? 'My Project',
        language,
        curriculumContentId: curriculumContentId ?? null,
        projectData:         projectJson ?? null,
        lastSavedAt:         new Date(),
      })
      .returning()

    if (curriculumContentId) await upsertCodingSession(studentId, curriculumContentId)
    return apiOk(project, 201)
  } catch (err: any) {
    const msg = err?.cause?.message ?? err?.message ?? 'Internal error'
    console.error('[POST /api/v1/coding] error:', msg, err?.cause ?? err)
    return apiError(msg, 'INTERNAL_ERROR', 500)
  }
}
