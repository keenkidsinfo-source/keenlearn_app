/**
 * diagnose-w5.mjs — Check what week 5 data exists in the DB
 * Run: node scripts/diagnose-w5.mjs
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

const sql = postgres(process.env.DATABASE_URL)

// 1. What curricula exist?
const curricula = await sql`SELECT id, grade_band, week_number, title FROM curriculum ORDER BY grade_band, week_number`
console.log('\n=== CURRICULA ===')
for (const c of curricula) console.log(`  w${c.week_number} ${c.grade_band}: ${c.title}  [${c.id}]`)

// 2. What classroom_curriculum assignments exist?
const assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.week_number, c.grade_band, c.title
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  ORDER BY cc.week_start_date, c.grade_band
`
console.log('\n=== CLASSROOM ASSIGNMENTS ===')
for (const a of assignments) console.log(`  ${a.week_start_date}  w${a.week_number} ${a.grade_band}  classroom:${a.classroom_id}`)

// 3. For week 5 specifically, what days are seeded?
const w5Days = await sql`
  SELECT c.grade_band, cd.day_of_week, cd.subject, cd.theme, cd.id
  FROM curriculum_days cd
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.week_number = 5
  ORDER BY c.grade_band, cd.day_of_week
`
console.log('\n=== WEEK 5 CURRICULUM DAYS ===')
if (w5Days.length === 0) {
  console.log('  ⚠️  NO WEEK 5 DAYS FOUND — seed-w5.mjs has not been run successfully')
} else {
  for (const d of w5Days) console.log(`  ${d.grade_band}  day${d.day_of_week}  ${d.subject}: ${d.theme}`)
}

// 4. School schedules
const schedules = await sql`
  SELECT s.name, ss.day_of_week, ss.subject
  FROM school_schedule ss
  JOIN schools s ON s.id = ss.school_id
  ORDER BY s.name, ss.day_of_week
`
console.log('\n=== SCHOOL SCHEDULES ===')
for (const r of schedules) console.log(`  ${r.name}  day${r.day_of_week}: ${r.subject}`)

await sql.end()
console.log('\n✅ Done')
