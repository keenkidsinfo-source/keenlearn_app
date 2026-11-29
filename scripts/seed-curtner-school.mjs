/**
 * seed-curtner-school.mjs
 * Adds Curtner Elementary to the KeenLearn app + ONE mixed-grade classroom
 * + assigns Fatema Lanewala to it WITHOUT removing her Mattos assignment.
 *
 * WHY THIS FILE EXISTS: Curtner Elementary starts as a weekly STEAM class
 * Wed Nov 18, 2026, and the owners need the school in the learning app with
 * a Mattos teacher (Fatema Lanewala, who conducts the Curtner sessions)
 * assigned to it as well. The app already has the plumbing for a teacher
 * in multiple classrooms — the classroom_teachers junction table is
 * many-to-many, and the teacher dashboard already has a switcher
 * (src/app/teacher/page.tsx) — but the admin "assign classroom" button
 * MOVES a teacher: it strips them from all other classrooms first
 * (src/app/api/v1/admin/teachers/[id]/assign-classroom/route.ts).
 * So assigning Fatema via the admin panel would pull her off Mattos.
 * This script does an ADD instead: it inserts a classroom_teachers row
 * for Fatema → Curtner and touches NOTHING else about her assignments.
 *
 * WHAT IT DOES:
 *   1. schools: insert 'Curtner Elementary' (slug 'curtner') if missing.
 *   2. classrooms: create ONE classroom 'Curtner STEAM' for the school
 *      (gradeLevel '1-5', gradeBand 'g1-2') with a unique 6-char access
 *      code, if the school has no classroom yet.
 *      - gradeLevel '1-5' follows the admin UI's own range convention
 *        (it uses '1-2' / '3-4'); it is display-only, never parsed as a
 *        number, so '1-5' is safe.
 *      - gradeBand 'g1-2' is the STORED band for this single mixed
 *        classroom (the schema requires one band). It is a placeholder:
 *        if Curtner later splits into a G1-2 and a G3-4 classroom, create
 *        the second room and re-run this script's assignment step for it.
 *      - No curriculum is assigned here — Curtner is a STEAM/build
 *        program (motorized car), not a coding week. Assign curriculum
 *        later from the admin panel when there is content for it.
 *   3. classroom_teachers: add Fatema (looked up by email
 *      fatema.life@gmail.com) to the Curtner classroom. If the room has
 *      no primary teacher yet she becomes primary (and classrooms.
 *      teacherId is set for backward compat); otherwise she is added as
 *      a co-teacher. Her Mattos assignment is NEVER touched.
 *   4. school_schedule: Wednesday (day 3) = 'build' for Curtner.
 *
 * SAFETY (same as seed-w11 / seed-w12):
 *   - Never deletes or overwrites anything. No users.classroomId or
 *     users.schoolId changes — Fatema's primary school stays Mattos.
 *   - Idempotent: safe to re-run. Existing school / classroom / schedule
 *     rows are reused; the junction insert is ON CONFLICT DO NOTHING.
 *   - Fails clearly (exit 1) if no teacher account is found for
 *     fatema.life@gmail.com — create/approve that account first.
 *   - Prints every classroom Fatema is assigned to at the end, so you
 *     can verify Mattos is still there.
 *
 * Run from the repo root:  node scripts/seed-curtner-school.mjs
 * Then: log in as Fatema, confirm the teacher dashboard shows a
 * classroom switcher with both the Mattos classroom and Curtner STEAM.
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

const TEACHER_EMAIL = 'fatema.life@gmail.com'
const SCHOOL_NAME = 'Curtner Elementary'
const SCHOOL_SLUG = 'curtner'
const CLASSROOM_NAME = 'Curtner STEAM'
const GRADE_LEVEL = '1-5'
const GRADE_BAND = 'g1-2'

// ── 1. School ───────────────────────────────────────────────────────────────
let [school] = await sql`SELECT id, name, slug FROM schools WHERE slug = ${SCHOOL_SLUG}`
if (!school) {
  ;[school] = await sql`INSERT INTO schools (name, slug) VALUES (${SCHOOL_NAME}, ${SCHOOL_SLUG}) RETURNING id, name, slug`
  console.log(`✓ Created school: ${school.name} (${school.slug})`)
} else {
  console.log(`• School already exists: ${school.name} (${school.slug})`)
}

// ── 2. Classroom (one mixed-grade room for now) ─────────────────────────────
let [room] = await sql`SELECT id, name, grade_level, grade_band, access_code, teacher_id FROM classrooms WHERE school_id = ${school.id} LIMIT 1`
if (!room) {
  let accessCode = ''
  for (let i = 0; i < 10; i++) {
    const candidate = Math.random().toString(36).slice(2, 8).toUpperCase()
    const [taken] = await sql`SELECT id FROM classrooms WHERE access_code = ${candidate}`
    if (!taken) { accessCode = candidate; break }
  }
  if (!accessCode) throw new Error('Could not generate a unique access code')
  ;[room] = await sql`
    INSERT INTO classrooms (school_id, name, grade_level, grade_band, access_code)
    VALUES (${school.id}, ${CLASSROOM_NAME}, ${GRADE_LEVEL}, ${GRADE_BAND}, ${accessCode})
    RETURNING id, name, grade_level, grade_band, access_code, teacher_id
  `
  console.log(`✓ Created classroom: ${room.name} (Grade ${room.grade_level}, ${room.grade_band}) — access code ${room.access_code}`)
} else {
  console.log(`• Classroom already exists: ${room.name} (Grade ${room.grade_level}, ${room.grade_band}) — access code ${room.access_code}`)
}

// ── 3. Teacher lookup ───────────────────────────────────────────────────────
const [teacher] = await sql`SELECT id, name, email, role, approved_at FROM users WHERE email = ${TEACHER_EMAIL} AND role = 'teacher' LIMIT 1`
if (!teacher) {
  console.error(`✗ No teacher account found for ${TEACHER_EMAIL}. Create/approve the teacher account first, then re-run.`)
  await sql.end()
  process.exit(1)
}
if (!teacher.approved_at) {
  console.log(`⚠ Teacher ${teacher.name} (${teacher.email}) is not yet approved — assignment added anyway, but she cannot log in until approved.`)
} else {
  console.log(`• Teacher found: ${teacher.name} (${teacher.email})`)
}

// ── 4. Assign teacher to the Curtner classroom (ADD — never removes) ────────
const hasPrimary = !!room.teacher_id
await sql`
  INSERT INTO classroom_teachers (classroom_id, teacher_id, is_primary)
  VALUES (${room.id}, ${teacher.id}, ${!hasPrimary})
  ON CONFLICT (classroom_id, teacher_id) DO NOTHING
`
if (!hasPrimary) {
  await sql`UPDATE classrooms SET teacher_id = ${teacher.id} WHERE id = ${room.id}`
  console.log(`✓ Assigned ${teacher.name} to ${room.name} as PRIMARY teacher`)
} else {
  console.log(`✓ Added ${teacher.name} to ${room.name} as co-teacher (primary unchanged)`)
}

// Verify: list every classroom she is assigned to (Mattos must still be here)
const assignments = await sql`
  SELECT c.name AS classroom_name, s.name AS school_name
  FROM classroom_teachers ct
  JOIN classrooms c ON c.id = ct.classroom_id
  LEFT JOIN schools s ON s.id = c.school_id
  WHERE ct.teacher_id = ${teacher.id}
  ORDER BY s.name, c.name
`
console.log(`• ${teacher.name} is now assigned to ${assignments.length} classroom(s):`)
for (const a of assignments) {
  console.log(`    - ${a.school_name ?? 'No school'} — ${a.classroom_name}`)
}

// ── 5. School schedule: Wednesday = build ──────────────────────────────────
const [sched] = await sql`SELECT id FROM school_schedule WHERE school_id = ${school.id} AND day_of_week = 3`
if (!sched) {
  await sql`INSERT INTO school_schedule (school_id, day_of_week, subject) VALUES (${school.id}, 3, 'build')`
  console.log('✓ School schedule: Wednesday = build')
} else {
  console.log('• School schedule already has a Wednesday entry')
}

console.log('\n✅ Done — Curtner is in the app.')
console.log('   Next: log in as Fatema and confirm the teacher dashboard shows a')
console.log('   classroom switcher with both her Mattos classroom and Curtner STEAM.')

await sql.end()
