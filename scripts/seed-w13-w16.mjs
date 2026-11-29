/**
 * seed-w13-w16.mjs
 * Creates enrichment curriculum rows for W13-W16 (both grade bands)
 * and assigns them to every classroom that has W12.
 *
 * Week dates (Tuesdays, skipping no-session weeks):
 *   W13: Nov 18, 2026
 *   W14: Dec 2,  2026  (skips Thanksgiving Nov 25)
 *   W15: Dec 9,  2026
 *   W16: Dec 16, 2026
 *
 * Run: node scripts/seed-w13-w16.mjs
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim(); if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim(); const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const WEEKS = [
  { weekNumber: 13, title: 'Week 13 — Impromptu / Picture Topics', theme: 'Impromptu Speaking', startDate: '2026-11-18' },
  { weekNumber: 14, title: 'Week 14 — Speech Prep',                theme: 'Speech Preparation',  startDate: '2026-12-02' },
  { weekNumber: 15, title: 'Week 15 — Best Speech',                theme: 'Best Speech',          startDate: '2026-12-09' },
  { weekNumber: 16, title: 'Week 16 — Semester Wrap-Up',           theme: 'Showcase & Wrap-Up',   startDate: '2026-12-16' },
]

function daysFor(gradeBand, weekNumber) {
  const steps = gradeBand === 'g3-4' ? 8 : 6
  return [
    { day: 1, subject: 'build',           theme: `Week ${weekNumber} Build`,           type: 'illustrated-steps', stepCount: steps },
    { day: 2, subject: 'coding',          theme: `Week ${weekNumber} Coding`,          type: 'sandbox',           stepCount: 6 },
    { day: 3, subject: 'public_speaking', theme: `Week ${weekNumber} Public Speaking`, type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: `Week ${weekNumber} Science`,         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',                  type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: `Week ${weekNumber} Math`,            type: 'activity',          stepCount: 5 },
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
      ${d.subject}, ${d.type}, ${d.theme},
      ${'A fun ' + d.subject + ' activity'},
      ${gradeBand}, 70, ${d.stepCount}, ${null}
    )
    RETURNING id
  `
  await sql`
    INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
    VALUES (${day.id}, ${item.id}, 1)
  `
  return item.id
}

const createdWeekIds = {}

for (const gradeBand of ['g1-2', 'g3-4']) {
  createdWeekIds[gradeBand] = {}

  for (const week of WEEKS) {
    const [existing] = await sql`
      SELECT id FROM curriculum
      WHERE grade_band = ${gradeBand} AND week_number = ${week.weekNumber}
      LIMIT 1
    `

    if (existing) {
      console.log(`↷ ${gradeBand} W${week.weekNumber}: already exists — skipping`)
      createdWeekIds[gradeBand][week.weekNumber] = existing.id
      continue
    }

    const [created] = await sql`
      INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
      VALUES (${week.title}, ${gradeBand}, ${week.weekNumber}, ${week.theme}, true)
      RETURNING id
    `
    for (const d of daysFor(gradeBand, week.weekNumber)) {
      await insertDayWithItem(created.id, gradeBand, d)
    }
    createdWeekIds[gradeBand][week.weekNumber] = created.id
    console.log(`✅ ${gradeBand} W${week.weekNumber}: created`)
  }
}

// ── Assign to classrooms that have W12 ───────────────────────────────────────
const w12Assignments = await sql`
  SELECT cc.classroom_id, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 12
`

if (w12Assignments.length === 0) {
  console.log('\nℹ️  No W12 classroom assignments found — weeks created but not assigned.')
}

let assigned = 0
for (const row of w12Assignments) {
  for (const week of WEEKS) {
    const curriculumId = createdWeekIds[row.grade_band]?.[week.weekNumber]
    if (!curriculumId) continue

    const [already] = await sql`
      SELECT id FROM classroom_curriculum
      WHERE classroom_id = ${row.classroom_id} AND curriculum_id = ${curriculumId}
      LIMIT 1
    `
    if (already) continue

    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${row.classroom_id}, ${curriculumId}, ${week.startDate})
      ON CONFLICT DO NOTHING
    `
    assigned++
    console.log(`  ✓ Assigned ${row.grade_band} W${week.weekNumber} → classroom ${row.classroom_id} (${week.startDate})`)
  }
}

await sql.end()
console.log(`\n✅ Done — W13-W16 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: node scripts/patch-public-speaking-w13.mjs')
