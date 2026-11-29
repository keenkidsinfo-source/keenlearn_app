/**
 * clear-blank-w7-saves.mjs
 *
 * Deletes W7 G3-4 coding project saves that were created when the blank cat
 * was showing (no real student work). After deletion, students will get the
 * kart-smash-w7-starter.sb3 loaded automatically when they visit the page.
 *
 * Safe to run: only targets G3-4 W7. Does NOT affect students who have real
 * W6 saves (those load from W6 automatically via the prev-week fallback).
 *
 * Run: node scripts/clear-blank-w7-saves.mjs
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

// Find the G3-4 W7 coding curriculum_content_id
const rows = await sql`
  SELECT cc.id as curriculum_content_id
  FROM curriculum_content cc
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 7 AND cd.subject = 'coding'
  LIMIT 1
`
if (!rows[0]) { console.error('❌ G3-4 W7 coding day not found'); process.exit(1) }

const ccId = rows[0].curriculum_content_id

// Preview what will be deleted
const preview = await sql`
  SELECT id, student_id, r2_key,
    CASE WHEN r2_key IS NOT NULL THEN 'R2' ELSE 'inline' END as storage,
    pg_column_size(project_data) as data_size_bytes
  FROM coding_projects
  WHERE curriculum_content_id = ${ccId}
  ORDER BY student_id
`

console.log(`\nFound ${preview.length} W7 G3-4 coding project saves:`)
for (const r of preview) {
  console.log(`  Student ${r.student_id}: ${r.storage} storage, data_size=${r.data_size_bytes ?? 'n/a'} bytes, r2_key=${r.r2_key ?? 'none'}`)
}

if (preview.length === 0) {
  console.log('Nothing to delete.')
  await sql.end()
  process.exit(0)
}

console.log('\nDeleting all W7 G3-4 saves (blank cat saves from before the fix)...')
const result = await sql`
  DELETE FROM coding_projects WHERE curriculum_content_id = ${ccId}
`
console.log(`✅ Deleted ${result.count} save(s). Students will now get kart-smash starter on next visit.`)

await sql.end()
