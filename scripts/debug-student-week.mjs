/**
 * debug-student-week.mjs
 * Shows what week + science content a student's classroom currently resolves to.
 * Run: cd ~/Documents/keenlearn_app && node scripts/debug-student-week.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })
const today = new Date().toISOString().slice(0, 10)
console.log('Today:', today, '\n')

// 1. All classrooms and their resolved current week
const classrooms = await sql`
  SELECT
    cl.id   AS classroom_id,
    cl.name AS classroom_name,
    cl.active_week,
    c.week_number,
    c.grade_band,
    cc.week_start_date
  FROM classrooms cl
  JOIN classroom_curriculum cc ON cc.classroom_id = cl.id
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE cc.week_start_date <= ${today}
  ORDER BY cl.name, cc.week_start_date DESC
`

// Group by classroom and show the resolved (most recent) week
const seen = new Set()
console.log('=== Resolved week per classroom ===')
for (const row of classrooms) {
  const key = row.classroom_id + row.grade_band
  if (seen.has(key)) continue
  seen.add(key)
  console.log(`Classroom: ${row.classroom_name} (${row.grade_band}) → Week ${row.week_number} (start: ${String(row.week_start_date).slice(0,10)})`)
}

// 2. What science content_item title is linked to W7 vs W6
console.log('\n=== Science content_items for W6 and W7 ===')
const scienceItems = await sql`
  SELECT c.week_number, c.grade_band, ci.id, ci.title
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE ci.subject = 'science'
    AND c.week_number IN (6, 7)
  ORDER BY c.grade_band, c.week_number
`
console.table(scienceItems)

await sql.end()
