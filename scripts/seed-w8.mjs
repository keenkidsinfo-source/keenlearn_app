/**
 * seed-w8.mjs — Week 8 curriculum for G1-2 and G3-4.
 *
 * G1-2 Coding: Jungle Jump (simple platformer)
 *   Kids build a single-screen platformer with gravity, jump, and star collection.
 *   Includes animated tutorial screen before the editor on first visit.
 *
 * G3-4 Coding: Jungle Jump (advanced platformer)
 *   yVelocity-based physics, platform collision, enemy, lives system.
 *   Includes animated tutorial screen (2 steps) before the editor.
 *
 * Run: node scripts/seed-w8.mjs
 * Then: node scripts/patch-coding-w8.mjs  (fills in tutorial + steps + challenges)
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

async function seedWeek(gradeBand, weekTitle, theme, days) {
  // Remove any existing W8 rows for this grade band
  const existing = await sql`
    SELECT id FROM curriculum WHERE grade_band = ${gradeBand} AND week_number = 8
  `
  for (const row of existing) {
    await sql`DELETE FROM classroom_curriculum WHERE curriculum_id = ${row.id}`
    await sql`DELETE FROM curriculum WHERE id = ${row.id}`
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES (${weekTitle}, ${gradeBand}, 8, ${theme}, true)
    RETURNING id, title
  `
  console.log(`✓ Created curriculum: ${week.title}`)

  for (const d of days) {
    const [day] = await sql`
      INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
      VALUES (${week.id}, ${d.day}, ${d.subject}, ${d.theme})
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
        ${d.stepCount ?? 5},
        ${d.meta ?? null}
      )
      RETURNING id
    `
    await sql`
      INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
      VALUES (${day.id}, ${item.id}, 0)
    `
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }

  return week.id
}

async function run() {
  // ── G1-2 Week 8 — Jungle Jump (Simple) ──────────────────────────────────────
  const g12CodingMeta = {
    language: 'scratch',
    challenge: 'Jungle Jump!',
    tagline: 'Build a platformer — make your character fall, jump, and collect stars!',
    // tutorialSteps, steps, challenges filled in by patch-coding-w8.mjs
  }

  const g12WeekId = await seedWeek(
    'g1-2',
    'Week 8 — Jungle Jump!',
    'Platformer',
    [
      { day: 1, subject: 'build',           theme: 'Week 8 Build',           type: 'illustrated-steps', stepCount: 6 },
      { day: 2, subject: 'coding',          theme: 'Jungle Jump!',           type: 'sandbox',           stepCount: 6, meta: g12CodingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 8 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 8 Science',         type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: 'Free Build Friday',      type: 'illustrated-steps', stepCount: 3 },
      { day: 6, subject: 'math',            theme: 'Week 8 Math',            type: 'activity',          stepCount: 5 },
    ],
  )

  // ── G3-4 Week 8 — Jungle Jump (Advanced) ────────────────────────────────────
  const g34CodingMeta = {
    language: 'scratch',
    challenge: 'Jungle Jump! (Advanced)',
    tagline: 'Build a physics platformer with smooth gravity, platform collision, and an enemy!',
    // tutorialSteps, steps, challenges filled in by patch-coding-w8.mjs
  }

  const g34WeekId = await seedWeek(
    'g3-4',
    'Week 8 — Jungle Jump! (Advanced)',
    'Platformer',
    [
      { day: 1, subject: 'build',           theme: 'Week 8 Build',                type: 'illustrated-steps', stepCount: 8 },
      { day: 2, subject: 'coding',          theme: 'Jungle Jump! (Advanced)',      type: 'sandbox',           stepCount: 6, meta: g34CodingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 8 Public Speaking',       type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 8 Science',               type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: "Engineer's Choice Friday",     type: 'illustrated-steps', stepCount: 3 },
      { day: 6, subject: 'math',            theme: 'Week 8 Math',                  type: 'activity',          stepCount: 5 },
    ],
  )

  // ── Assign to all classrooms that have week 7 ───────────────────────────────
  const classrooms = await sql`
    SELECT DISTINCT c.id, c.name, c.grade_band
    FROM classrooms c
    JOIN classroom_curriculum cc ON cc.classroom_id = c.id
    JOIN curriculum cur ON cur.id = cc.curriculum_id
    WHERE cur.week_number = 7
  `

  console.log(`\nAssigning Week 8 to ${classrooms.length} classroom(s)…`)

  for (const cls of classrooms) {
    const weekId = cls.grade_band === 'g3-4' ? g34WeekId : g12WeekId

    const [w7row] = await sql`
      SELECT cc.week_start_date
      FROM classroom_curriculum cc
      JOIN curriculum cur ON cur.id = cc.curriculum_id
      WHERE cc.classroom_id = ${cls.id}
        AND cur.week_number = 7
        AND cur.grade_band = ${cls.grade_band}
      ORDER BY cc.week_start_date DESC
      LIMIT 1
    `

    let week8Start
    if (w7row?.week_start_date) {
      const d = new Date(w7row.week_start_date)
      d.setDate(d.getDate() + 7)
      const dow = d.getDay()
      if (dow !== 1) d.setDate(d.getDate() + (dow === 0 ? 1 : 8 - dow))
      const pad = n => String(n).padStart(2, '0')
      week8Start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    } else {
      week8Start = '2026-10-19'  // fallback: Oct 19 2026 (Monday)
    }

    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${cls.id}, ${weekId}, ${week8Start})
      ON CONFLICT DO NOTHING
    `
    console.log(`  ✓ ${cls.name} (${cls.grade_band}) → Week 8 starts ${week8Start}`)
  }

  await sql.end()
  console.log('\nDone! Now run:')
  console.log('  node scripts/patch-coding-w8.mjs')
}

run().catch(e => { console.error(e); process.exit(1) })
