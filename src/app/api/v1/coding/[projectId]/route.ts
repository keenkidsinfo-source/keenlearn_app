export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { codingProjects } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { apiOk, apiError } from '@/lib/utils'
import { uploadProject } from '@/lib/scratch-storage'

// GET /api/v1/coding/:projectId — load a coding project
export async function GET(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const studentId = req.headers.get('x-user-id')
  if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)

  const { projectId } = await params

  const [project] = await db
    .select()
    .from(codingProjects)
    .where(and(
      eq(codingProjects.id, projectId),
      eq(codingProjects.studentId, studentId),
    ))
    .limit(1)

  if (!project) return apiError('Project not found', 'NOT_FOUND', 404)
  return apiOk(project)
}

// PUT /api/v1/coding/:projectId — save a coding project
export async function PUT(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const studentId = req.headers.get('x-user-id')
    if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)

    const { projectId } = await params
    const body = await req.json().catch(() => null)
    if (!body?.projectJson) return apiError('Invalid body', 'VALIDATION_ERROR', 400)

    // Always save inline to project_data — guaranteed to work.
    // Also attempt Supabase Storage upload as a secondary copy (for future CDN/perf use),
    // but never let a storage failure block the save.
    const updates: Record<string, unknown> = {
      projectData: body.projectJson,
      lastSavedAt: new Date(),
    }
    if (body.curriculumContentId) updates.curriculumContentId = body.curriculumContentId

    try {
      const storagePath = await uploadProject(projectId, body.projectJson)
      updates.r2Key = storagePath
    } catch (storageErr: any) {
      console.warn('[PUT /api/v1/coding/:id] storage upload failed (inline save still succeeds):', storageErr?.message)
    }

    const updated = await db
      .update(codingProjects)
      .set(updates as any)
      .where(and(eq(codingProjects.id, projectId), eq(codingProjects.studentId, studentId)))
      .returning({ id: codingProjects.id })

    // Never report a save that didn't happen (wrong owner or deleted project).
    if (updated.length === 0) return apiError('Project not found', 'NOT_FOUND', 404)

    return apiOk({ saved: true, lastSavedAt: new Date().toISOString() })
  } catch (err: any) {
    console.error('[PUT /api/v1/coding/:id] error:', err?.message ?? err)
    return apiError(err?.message ?? 'Internal error', 'INTERNAL_ERROR', 500)
  }
}

// DELETE /api/v1/coding/:projectId — wipe saved data so student starts fresh
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const studentId = req.headers.get('x-user-id')
  if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)
  const { projectId } = await params
  await db.delete(codingProjects).where(
    and(eq(codingProjects.id, projectId), eq(codingProjects.studentId, studentId))
  )
  return apiOk({ deleted: true })
}
