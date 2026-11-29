/**
 * seed-w9.mjs — Create the Week 9 curriculum structure for both g1-2 and g3-4
 * (Soccer Striker week), following the same pattern as seed-w5.mjs, then assign
 * Week 9 to every classroom that has Week 8, one week after their Week 8 start.
 *
 * Safety:
 *   - If Week 9 already exists WITH a coding item → does nothing for that band.
 *   - If Week 9 exists WITHOUT a coding item → adds only the coding day + item.
 *   - Never deletes or overwrites existing curriculum, days, or items.
 *   - Classrooms already assigned Week 9 are skipped.
 *
 * After running this, run:
 *   node scripts/seed-coding-soccer.mjs
 *
 * Usage: node scripts/seed-w9.mjs   (from the keenlearn_app repo root)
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

// Same weekly layout as seed-w5.mjs; non-coding subjects are placeholders the
// teachers fill in from the app, coding is the Soccer Striker slot.
function daysFor(gradeBand) {
  return [
    { day: 1, subject: 'build',           theme: 'Week 9 Build',           type: 'illustrated-steps', stepCount: gradeBand === 'g3-4' ? 8 : 6 },
    { day: 2, subject: 'coding',          theme: 'Soccer Striker!',        type: 'sandbox',           stepCount: 6 },
    { day: 3, subject: 'public_speaking', theme: 'Week 9 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: 'Week 9 Science',         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',      type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: 'Week 9 Math',            type: 'activity',          stepCount: 5 },
  ]
}

async function insertDayWithItem(curriculumId, gradeBand, d) {
  const [day] = await sql`
    INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
    VALUES (${curriculumId}, ${d.day}, ${d.subject}, ${d.theme})
    RETURNING id
  `
  const [item] = await sql`
    INSERT INTO content_items (subject, type, title, description, grade_band, duration_mins, step_count, metadata)
    VALUES (
      ${d.subject},
      ${d.type},
      ${d.theme},
      ${'A fun ' + d.subject + ' activity'},
      ${gradeBand},
      70,
      ${d.stepCount},
      ${null}
    )
    RETURNING id
  `
  await sql`
    INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
    VALUES (${day.id}, ${item.id}, 1)
  `
  return item.id
}

async function ensureWeek9(gradeBand) {
  const [existing] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${gradeBand} AND week_number = 9
    LIMIT 1
  `

  if (existing) {
    const [coding] = await sql`
      SELECT ci.id
      FROM content_items ci
      JOIN curriculum_content cc ON cc.content_item_id = ci.id
      JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
      WHERE cd.curriculum_id = ${existing.id}
        AND ci.subject = 'coding'
      LIMIT 1
    `
    if (coding) {
      console.log(`↷ ${gradeBand}: Week 9 already exists with a coding item — nothing created.`)
      return existing.id
    }
    const codingDay = daysFor(gradeBand).find(d => d.subject === 'coding')
    await insertDayWithItem(existing.id, gradeBand, codingDay)
    console.log(`✓ ${gradeBand}: Week 9 existed without coding — added the coding day + item only.`)
    return existing.id
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES ('Week 9 — Soccer Striker', ${gradeBand}, 9, 'Soccer Striker', true)
    RETURNING id
  `
  for (const d of daysFor(gradeBand)) {
    await insertDayWithItem(week.id, gradeBand, d)
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }
  console.log(`✓ ${gradeBand}: created Week 9 curriculum.`)
  return week.id
}

const weekIds = {}
for (const gradeBand of ['g1-2', 'g3-4']) {
  weekIds[gradeBand] = await ensureWeek9(gradeBand)
}

// ── Assign Week 9 to every classroom that has Week 8 (+7 days) ───────────────
const w8Assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 8
`

if (w8Assignments.length === 0) {
  console.log('\nℹ️  No Week 8 classroom assignments found — Week 9 was created but not assigned to any classroom.')
}

let assigned = 0
for (const row of w8Assignments) {
  const weekId = weekIds[row.grade_band]
  if (!weekId) continue

  const [already] = await sql`
    SELECT id FROM classroom_curriculum
    WHERE classroom_id = ${row.classroom_id} AND curriculum_id = ${weekId}
    LIMIT 1
  `
  if (already) continue

  const start = new Date(row.week_start_date)
  start.setDate(start.getDate() + 7)
  const weekStartDate = start.toISOString().slice(0, 10)

  await sql`
    INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
    VALUES (${row.classroom_id}, ${weekId}, ${weekStartDate})
    ON CONFLICT DO NOTHING
  `
  assigned++
  console.log(`  ✓ Assigned Week 9 (${row.grade_band}) starting ${weekStartDate}`)
}

console.log(`\n✅ Done — Week 9 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: node scripts/seed-coding-soccer.mjs')

await sql.end()
