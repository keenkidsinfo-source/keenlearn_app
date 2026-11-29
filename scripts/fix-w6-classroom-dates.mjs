/**
 * fix-w6-classroom-dates.mjs
 * Assigns Week 6 curriculum to all classrooms with the correct week_start_date
 * WITHOUT touching curriculum/curriculum_days/curriculum_content rows.
 *
 * Run: node scripts/fix-w6-classroom-dates.mjs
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

const WEEK6_START = '2026-10-05'

// Load all classrooms
const classrooms = await sql`SELECT id, name, grade_band FROM classrooms`
console.log(`Found ${classrooms.length} classroom(s)`)

for (const cls of classrooms) {
  // Find the Week 6 curriculum for this classroom's grade band
  const [week6] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${cls.grade_band} AND week_number = 6
    LIMIT 1
  `
  if (!week6) {
    console.warn(`⚠  No Week 6 curriculum found for grade ${cls.grade_band} — skipping ${cls.name}`)
    continue
  }

  // Derive week_start_date from Week 5 if it exists, else use fallback
  const [w5row] = await sql`
    SELECT week_start_date FROM classroom_curriculum cc
    JOIN curriculum c ON c.id = cc.curriculum_id
    WHERE cc.classroom_id = ${cls.id}
      AND c.week_number = 5
      AND c.grade_band = ${cls.grade_band}
    ORDER BY week_start_date DESC
    LIMIT 1
  `

  let week6Start = WEEK6_START
  if (w5row?.week_start_date) {
    const d = new Date(w5row.week_start_date)
    d.setUTCDate(d.getUTCDate() + 7)
    const pad = n => String(n).padStart(2, '0')
    week6Start = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
  }

  // Insert or update classroom_curriculum row
  const [existing] = await sql`
    SELECT id FROM classroom_curriculum
    WHERE classroom_id = ${cls.id} AND curriculum_id = ${week6.id}
    LIMIT 1
  `
  if (existing) {
    await sql`
      UPDATE classroom_curriculum
      SET week_start_date = ${week6Start}
      WHERE id = ${existing.id}
    `
  } else {
    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${cls.id}, ${week6.id}, ${week6Start})
    `
  }
  console.log(`✅ ${cls.name} (${cls.grade_band}): Week 6 → ${week6Start}`)
}

await sql.end()
console.log('\n✅ Done — classroom_curriculum dates fixed for Week 6.')
