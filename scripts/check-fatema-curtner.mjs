// Diagnose why Fatema can't see the Curtner kids on her live chart.
// Read-only: changes nothing.
// Run from the repo root:
//   node scripts/check-fatema-curtner.mjs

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

// 1. Find Fatema
const fatemaRows = await sql`SELECT id, email, role FROM users WHERE email = 'fatema.life@gmail.com'`
if (fatemaRows.length === 0) {
  console.log('• No user found with email fatema.life@gmail.com. Fatema has no teacher account yet.')
  await sql.end()
  process.exit(1)
}
const fatema = fatemaRows[0]
console.log(`• Fatema: ${fatema.id} | ${fatema.email} | role=${fatema.role}`)

// 2. Fatema's classroom assignments (via classroom_teachers)
const assignments = await sql`
  SELECT c.id, c.name, c.grade_band, ct.is_primary
  FROM classroom_teachers ct
  JOIN classrooms c ON c.id = ct.classroom_id
  WHERE ct.teacher_id = ${fatema.id}
  ORDER BY c.name
`
console.log(`\nFatema is assigned to ${assignments.length} classroom(s) via classroom_teachers:`)
for (const a of assignments) {
  console.log(`  - "${a.name}" | ${a.id} | grade_band=${a.grade_band} | primary=${a.is_primary}`)
}
if (assignments.length === 0) {
  console.log('  (NONE — Fatema is not assigned to any classroom. Run seed-curtner-school.mjs.)')
}

// 3. Find the Curtner classroom
const curtnerRows = await sql`
  SELECT c.id, c.name, c.grade_band, c.teacher_id
  FROM classrooms c
  JOIN schools s ON s.id = c.school_id
  WHERE s.slug = 'curtner'
`
if (curtnerRows.length === 0) {
  console.log('\n• No Curtner classroom found. Run seed-curtner-school.mjs first.')
  await sql.end()
  process.exit(1)
}
const curtner = curtnerRows[0]
console.log(`\nCurtner classroom: ${curtner.id} | "${curtner.name}" | grade_band=${curtner.grade_band}`)

// 4. Is Fatema assigned to Curtner?
const fatemaOnCurtner = assignments.some(a => a.id === curtner.id)
console.log(`Fatema assigned to Curtner? ${fatemaOnCurtner ? 'YES' : 'NO — this is the problem. Run seed-curtner-school.mjs or add her.'}`)

// 5. Students in the Curtner classroom (users.classroom_id = Curtner)
const students = await sql`
  SELECT id, name, display_name, role
  FROM users
  WHERE classroom_id = ${curtner.id} AND role = 'student' AND deleted_at IS NULL
  ORDER BY name
`
console.log(`\nStudents in the Curtner classroom (${students.length}):`)
for (const s of students) {
  console.log(`  - ${s.display_name ?? s.name} (${s.name}) | ${s.id}`)
}
if (students.length === 0) {
  console.log('  (NONE — no students have classroom_id = Curtner. The 7 kids may be in a different classroom.)')
}

// 6. The chart's gradeBand lookup: the Curtner content item has grade_band 'both'.
//    The chart looks for a classroom with grade_band = 'both' for this teacher.
//    If the Curtner classroom is 'g1-2', the lookup misses and falls back to the
//    teacher's FIRST classroom (likely Mattos), so Fatema sees Mattos kids, not Curtner kids.
console.log(`\nChart lookup note: the Curtner content item has grade_band 'both'.`)
console.log(`The chart looks for a classroom with grade_band='both' for Fatema.`)
console.log(`Curtner classroom grade_band is '${curtner.grade_band}'.`)
if (curtner.grade_band !== 'both') {
  console.log(`MISMATCH — the chart will NOT find Curtner by gradeBand and will fall back to Fatema's first classroom (likely Mattos).`)
  console.log(`FIX: set the Curtner classroom grade_band to 'both'.`)
} else {
  console.log(`MATCH — gradeBand is 'both', so the chart should find Curtner (if Fatema is assigned).`)
}

await sql.end()
console.log('\nDone.')
