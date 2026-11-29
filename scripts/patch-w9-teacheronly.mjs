/**
 * patch-w9-teacheronly.mjs
 * Fixes Week 9 "Soccer Striker" — students see NO instructions.
 *
 * Cause: seed-coding-soccer.mjs copied Week 6's metadata, which included
 *   teacherOnly: true   // "steps are hidden from students in new UI"
 * Week 6 wanted teacher-projected steps; Week 9 steps are meant for
 * students to follow on their own Chromebooks.
 *
 * Fix: set metadata.teacherOnly = false on the W9 coding items for BOTH
 * grade bands. Everything else in metadata (steps, challenges, tagline,
 * language) is left untouched.
 *
 * Run from the repo root:  node scripts/patch-w9-teacheronly.mjs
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

for (const gradeBand of ['g1-2', 'g3-4']) {
  const [item] = await sql`
    SELECT ci.id, ci.title, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
    JOIN curriculum c          ON c.id  = cd.curriculum_id
    WHERE ci.subject    = 'coding'
      AND ci.grade_band = ${gradeBand}
      AND c.week_number = 9
      AND c.grade_band  = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W9 coding`)
    continue
  }

  const meta = typeof item.metadata === 'string'
    ? JSON.parse(item.metadata)
    : (item.metadata ?? {})

  const before = meta.teacherOnly
  meta.teacherOnly = false

  await sql`
    UPDATE content_items
    SET metadata = ${JSON.stringify(meta)}
    WHERE id = ${item.id}
  `

  console.log(`✅ ${gradeBand} W9 "${item.title}" — teacherOnly: ${before} → false (steps: ${meta.steps?.length ?? 0})`)
}

await sql.end()
console.log('\n✅ Done — students should now see the Soccer Striker steps. Refresh the student page to check.')
