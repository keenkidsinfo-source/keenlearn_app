/**
 * restore-w7-starter-url.mjs
 *
 * The old patch-coding-w7.mjs wiped starterUrl from the W7 coding metadata.
 * This script adds it back — safe to run at any time.
 *
 * Run: node scripts/restore-w7-starter-url.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    const k = t.slice(0, i).trim()
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const STARTER_URL = '/scratch-starters/kart-smash-w7-starter.sb3'

for (const gradeBand of ['g1-2', 'g3-4']) {
  const [item] = await sql`
    SELECT ci.id, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.grade_band = ${gradeBand}
      AND c.week_number = 7
      AND cd.subject = 'coding'
    LIMIT 1
  `

  if (!item) {
    console.error(`❌ ${gradeBand} W7 coding content item not found`)
    continue
  }

  const current = item.metadata ?? {}
  const before = current.starterUrl ?? '(not set)'
  const updated = { ...current, starterUrl: STARTER_URL }

  await sql`
    UPDATE content_items
    SET metadata = ${updated}
    WHERE id = ${item.id}
  `

  console.log(`✅ ${gradeBand} W7: starterUrl set`)
  console.log(`   before: ${before}`)
  console.log(`   after:  ${STARTER_URL}`)
}

await sql.end()
console.log('\nDone — restart your dev server or redeploy to pick up the change.')
