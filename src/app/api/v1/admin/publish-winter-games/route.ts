/**
 * ONE-TIME publish endpoint for the three winter Scratch games (Weeks 14–16).
 * Same narrowly scoped publisher as scripts/coding-games/publish-winter-games.ts,
 * run with the deployment's own database connection. DELETE THIS FILE after
 * the production publish (as with the earlier seed-build-w3 endpoint).
 *
 * POST /api/v1/admin/publish-winter-games            → dry run (rolled back), exact report
 * POST /api/v1/admin/publish-winter-games?apply=1    → publish
 * POST …?action=rollback&apply=1                     → rollback (never removes a link with saves)
 *
 * Needs a signed-in session (middleware) AND the one-time token as
 * `Authorization: Bearer <token>`. Only the token's SHA-256 is in the repo.
 */
export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { createHash, timingSafeEqual } from 'node:crypto'
import postgres from 'postgres'
import { getSession } from '@/lib/auth/jwt'
import { runPublisher } from '@/lib/coding/games/publish'

const TOKEN_SHA256 = '4c82603f09986436df5c6cf836f08ebc42ac22772d503f7260515ae7cd59de77'

function tokenOk(req: NextRequest): boolean {
  const presented = req.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if (!presented) return false
  const a = createHash('sha256').update(presented).digest()
  const b = Buffer.from(TOKEN_SHA256, 'hex')
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || !tokenOk(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const url = new URL(req.url)
  const apply = url.searchParams.get('apply') === '1'
  const action = url.searchParams.get('action') === 'rollback' ? 'rollback' : 'publish'

  const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1, onnotice: () => {} })
  try {
    const summary = await runPublisher(sql, { apply, action })
    return NextResponse.json(summary)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Publish failed' }, { status: 500 })
  } finally {
    await sql.end({ timeout: 5 })
  }
}
