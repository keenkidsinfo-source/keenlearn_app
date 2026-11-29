// Add Anjana (admin) to the Curtner classroom as a co-teacher, so she can
// see the teacher view + the live chart (Results) page for Curtner.
// This does NOT make her primary (Fatema stays primary) and does NOT change
// her users.classroom_id / users.school_id — it only adds a row to
// classroom_teachers. Safe to re-run.
// Run from the repo root:
//   node scripts/add-anjana-to-curtner.mjs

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

// 1. Find Anjana by email
const users = await sql`SELECT id, email, role FROM users WHERE email = 'anjana.venkat@gmail.com'`
if (users.length === 0) {
  console.log('• No user found with email anjana.venkat@gmail.com. Check the email and try again.')
  await sql.end()
  process.exit(1)
}
const anjana = users[0]
console.log(`• Found user: ${anjana.id} | ${anjana.email} | role=${anjana.role}`)

// 2. Find the Curtner classroom (by school slug 'curtner', fallback to name)
let classrooms = await sql`
  SELECT c.id, c.name, c.grade_band
  FROM classrooms c
  JOIN schools s ON s.id = c.school_id
  WHERE s.slug = 'curtner'
`
if (classrooms.length === 0) {
  classrooms = await sql`SELECT id, name, grade_band FROM classrooms WHERE name ILIKE '%Curtner%'`
}
if (classrooms.length === 0) {
  console.log('• No Curtner classroom found. Run seed-curtner-school.mjs first.')
  await sql.end()
  process.exit(1)
}
const curtner = classrooms[0]
console.log(`• Found classroom: ${curtner.id} | "${curtner.name}" | band=${curtner.grade_band}`)

// 3. Add her as a co-teacher (is_primary=false). Fatema stays primary.
//    ON CONFLICT DO NOTHING so re-running is safe.
const inserted = await sql`
  INSERT INTO classroom_teachers (classroom_id, teacher_id, is_primary)
  VALUES (${curtner.id}, ${anjana.id}, false)
  ON CONFLICT (classroom_id, teacher_id) DO NOTHING
  RETURNING id
`
if (inserted.length > 0) {
  console.log('✓ Added Anjana to the Curtner classroom as a co-teacher (is_primary=false).')
} else {
  console.log('• Anjana is already assigned to the Curtner classroom — nothing to add.')
}

// 4. List all of Anjana's classroom assignments (to confirm)
const assignments = await sql`
  SELECT c.id, c.name, ct.is_primary
  FROM classroom_teachers ct
  JOIN classrooms c ON c.id = ct.classroom_id
  WHERE ct.teacher_id = ${anjana.id}
  ORDER BY c.name
`
console.log('\nAnjana is now assigned to these classrooms:')
for (const a of assignments) {
  console.log(`  - "${a.name}" | ${a.id} | primary=${a.is_primary}`)
}

await sql.end()
console.log('\nDone. Refresh the teacher view — Anjana should now see the Curtner classroom and its Results (live chart) page.')
