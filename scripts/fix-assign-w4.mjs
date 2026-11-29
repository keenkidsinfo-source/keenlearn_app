/**
 * fix-assign-w4.mjs
 * Force-assigns Week 4 curriculum to all classrooms.
 * Run: cd ~/Documents/keenlearn_app && node scripts/fix-assign-w4.mjs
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

const sql = postgres(process.env.DATABASE_URL)

// Show current state
console.log('\n=== Current classroom_curriculum state ===')
const rows = await sql`
  SELECT c.name, c.grade_band, cur.week_number, cur.title, cc.week_start_date
  FROM classrooms c
  JOIN classroom_curriculum cc ON cc.classroom_id = c.id
  JOIN curriculum cur ON cur.id = cc.curriculum_id
  ORDER BY c.grade_band, cur.week_number
`
for (const r of rows) {
  console.log(`  ${r.name} [${r.grade_band}] W${r.week_number}: ${r.title} (${r.week_start_date ?? 'no date'})`)
}

// Get all Week 4 curriculum IDs
const w4 = await sql`SELECT id, grade_band, title FROM curriculum WHERE week_number = 4`
console.log(`\nWeek 4 curricula: ${w4.map(w => `${w.grade_band} "${w.title}"`).join(', ')}`)

if (w4.length === 0) {
  console.error('❌ No Week 4 curriculum rows found — run seed-w4.mjs first')
  await sql.end(); process.exit(1)
}

// Get all classrooms
const classrooms = await sql`SELECT id, name, grade_band FROM classrooms ORDER BY grade_band`
console.log(`\nClassrooms: ${classrooms.map(c => `${c.name} [${c.grade_band}]`).join(', ')}`)

// Assign Week 4 to each classroom, replacing any existing W4 assignment
for (const cls of classrooms) {
  const week = w4.find(w => w.grade_band === cls.grade_band)
  if (!week) { console.warn(`  ⚠️  No W4 curriculum for grade_band "${cls.grade_band}" — skipping ${cls.name}`); continue }

  // Delete existing W4 assignment if any (so we can re-insert cleanly)
  await sql`
    DELETE FROM classroom_curriculum
    WHERE classroom_id = ${cls.id} AND curriculum_id = ${week.id}
  `

  await sql`
    INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
    VALUES (${cls.id}, ${week.id}, '2026-09-21')
  `
  console.log(`  ✅ ${cls.name} [${cls.grade_band}] → W4 "${week.title}"`)
}

console.log('\nDone! Hard-refresh the dashboard and click Next →')
await sql.end()
