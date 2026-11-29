export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { achievements } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { apiOk, apiError } from '@/lib/utils'

const awardSchema = z.object({
  badgeType: z.string().min(1).max(64),
})

// POST /api/v1/achievements
// Awards one badge to the current student. Idempotent: awarding a badge the
// student already has returns { awarded: false, already: true } and writes
// nothing — this is the server-side dedupe behind auto-unlock (the client
// also dedupes per page session, but a reload must not double-award).
// Auth follows the sessions route convention: the middleware attaches the
// student id as x-user-id from the JWT; no separate session lookup here.
// NOTE: badgeType is not allowlisted against a hardcoded list, because the
// valid badges come from lesson content (meta.achievements per lesson), not
// from code. Allowlisting per lesson is future hardening, not v1 scope.
export async function POST(req: NextRequest) {
  const studentId = req.headers.get('x-user-id')
  if (!studentId) return apiError('Unauthorized', 'UNAUTHORIZED', 401)

  const body = await req.json().catch(() => null)
  const parsed = awardSchema.safeParse(body)
  if (!parsed.success) return apiError('Invalid request', 'VALIDATION_ERROR', 400)

  const { badgeType } = parsed.data

  const [existing] = await db
    .select()
    .from(achievements)
    .where(and(
      eq(achievements.studentId, studentId),
      eq(achievements.badgeType, badgeType),
    ))
    .limit(1)

  if (existing) return apiOk({ awarded: false, already: true })

  await db
    .insert(achievements)
    .values({ studentId, badgeType, metadata: {} })

  return apiOk({ awarded: true })
}
