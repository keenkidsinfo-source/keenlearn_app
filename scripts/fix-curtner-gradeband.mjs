// Fix the Curtner chart so Fatema sees the Curtner kids.
// 1. Sets the Curtner STEAM classroom grade_band to 'both' (matches the
//    Turkey Launch content item, so the chart's gradeBand lookup finds it
//    instead of falling back to Fatema's Mattos classroom).
// 2. Fixes the "Jaspen Shen" typo to "Jasper Shen" (name + display_name).
// Safe to re-run. Run from the repo root:
//   node scripts/fix-curtner-gradeband.mjs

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

// Find the Curtner classroom
const curtnerRows = await sql`
  SELECT c.id, c.name, c.grade_band
  FROM classrooms c
  JOIN schools s ON s.id = c.school_id
  WHERE s.slug = 'curtner'
`
if (curtnerRows.length === 0) {
  console.log('No Curtner classroom found. Run seed-curtner-school.mjs first.')
  await sql.end()
  process.exit(1)
}
const curtner = curtnerRows[0]
console.log(`Curtner classroom: "${curtner.name}" | grade_band currently '${curtner.grade_band}'`)

// 1. Set grade_band to 'both'
if (curtner.grade_band !== 'both') {
  await sql`UPDATE classrooms SET grade_band = 'both' WHERE id = ${curtner.id}`
  console.log(`Updated grade_band: 'g1-2' -> 'both'.`)
} else {
  console.log('grade_band is already \'both\'. Nothing to change.')
}

// 2. Fix the "Jaspen Shen" typo (both name and display_name)
const jaspenRows = await sql`SELECT id, name, display_name FROM users WHERE name = 'Jaspen Shen' OR display_name = 'Jaspen Shen'`
for (const row of jaspenRows) {
  await sql`UPDATE users SET name = 'Jasper Shen', display_name = 'Jasper Shen' WHERE id = ${row.id}`
  console.log(`Fixed name: "Jaspen Shen" -> "Jasper Shen" (${row.id}).`)
}
if (jaspenRows.length === 0) {
  console.log('No "Jaspen Shen" record found — name already correct or spelled differently.')
}

// Verify
const after = await sql`SELECT id, name, grade_band FROM classrooms WHERE id = ${curtner.id}`
console.log(`\nVerify: Curtner classroom grade_band is now '${after[0].grade_band}'.`)
const students = await sql`
  SELECT display_name, name FROM users
  WHERE classroom_id = ${curtner.id} AND role = 'student' AND deleted_at IS NULL
  ORDER BY name
`
console.log(`Students in Curtner (${students.length}): ${students.map(s => s.display_name).join(', ')}`)

await sql.end()
console.log('\nDone. Fatema should now see the Curtner kids on the live chart — have her refresh the chart page.')
