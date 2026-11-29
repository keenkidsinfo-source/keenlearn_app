/**
 * assign-w8-to-classrooms.mjs
 * Assigns W8 curriculum to any classroom that has W7 but not yet W8.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/assign-w8-to-classrooms.mjs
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

// Find classrooms with W7 but missing W8
const classrooms = await sql`
  SELECT DISTINCT c.id, c.name, c.grade_band,
    cc7.week_start_date AS w7_start
  FROM classrooms c
  JOIN classroom_curriculum cc7 ON cc7.classroom_id = c.id
  JOIN curriculum cur7 ON cur7.id = cc7.curriculum_id AND cur7.week_number = 7
  WHERE NOT EXISTS (
    SELECT 1 FROM classroom_curriculum cc8
    JOIN curriculum cur8 ON cur8.id = cc8.curriculum_id
    WHERE cc8.classroom_id = c.id AND cur8.week_number = 8
  )
`

console.log(`Found ${classrooms.length} classroom(s) missing W8`)

for (const cls of classrooms) {
  // Find the W8 curriculum for this grade band
  const [w8cur] = await sql`
    SELECT id FROM curriculum
    WHERE week_number = 8 AND grade_band = ${cls.grade_band}
    LIMIT 1
  `

  if (!w8cur) {
    console.warn(`⚠️  No W8 curriculum found for grade band ${cls.grade_band} — run seed-w8.mjs first`)
    continue
  }

  // Calculate W8 start date = W7 start + 7 days
  let week8Start = null
  if (cls.w7_start) {
    const d = new Date(cls.w7_start)
    d.setDate(d.getDate() + 7)
    const pad = n => String(n).padStart(2, '0')
    week8Start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  await sql`
    INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
    VALUES (${cls.id}, ${w8cur.id}, ${week8Start})
    ON CONFLICT DO NOTHING
  `

  console.log(`✅ Assigned W8 to "${cls.name}" (${cls.grade_band}) — starts ${week8Start ?? 'no date'}`)
}

await sql.end()
console.log('\nDone! Refresh the teacher dashboard to see Week 8.')
