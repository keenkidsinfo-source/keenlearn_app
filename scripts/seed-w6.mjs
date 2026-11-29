/**
 * seed-w6.mjs — Create Week 6 curriculum structure for both g1-2 and g3-4,
 * then assign it to every classroom that already has weeks 1–5.
 *
 * After running this, run:
 *   node scripts/patch-coding-w6.mjs
 *
 * Usage: node scripts/seed-w6.mjs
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
  // Wipe any existing week 6 for this grade so the script is idempotent
  const existing = await sql`
    SELECT id FROM curriculum WHERE grade_band = ${gradeBand} AND week_number = 6
  `
  for (const row of existing) {
    await sql`DELETE FROM classroom_curriculum WHERE curriculum_id = ${row.id}`
    await sql`DELETE FROM curriculum WHERE id = ${row.id}`
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES (${weekTitle}, ${gradeBand}, 6, ${theme}, true)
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
  // ── G1-2 Week 6 ─────────────────────────────────────────────────────────────
  const codingMeta = {
    language: 'scratch',
    challenge: 'Kart Smash!',
    tagline: 'Drive, aim, and blast — build your own arena battle game!',
    teacherOnly: true,
    steps: [],        // patch-coding-w6.mjs fills these in
    challenges: [],   // patch-coding-w6.mjs fills these in
  }

  const g12WeekId = await seedWeek(
    'g1-2',
    'Week 6 — Kart Smash!',
    'Arena Battle',
    [
      { day: 1, subject: 'build',           theme: 'Week 6 Build',           type: 'illustrated-steps', stepCount: 6 },
      { day: 2, subject: 'coding',          theme: 'Kart Smash!',            type: 'sandbox',           stepCount: 5, meta: codingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 6 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 6 Science',         type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: 'Free Build Friday',      type: 'illustrated-steps', stepCount: 3 },
      { day: 4, subject: 'math',            theme: 'Week 6 Math',            type: 'activity',          stepCount: 5 },
    ],
  )

  // ── G3-4 Week 6 ─────────────────────────────────────────────────────────────
  const g34WeekId = await seedWeek(
    'g3-4',
    'Week 6 — Kart Smash!',
    'Arena Battle',
    [
      { day: 1, subject: 'build',           theme: 'Week 6 Build',           type: 'illustrated-steps', stepCount: 8 },
      { day: 2, subject: 'coding',          theme: 'Kart Smash!',            type: 'sandbox',           stepCount: 5, meta: codingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 6 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 6 Science',         type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: "Engineer's Choice Friday", type: 'illustrated-steps', stepCount: 3 },
      { day: 4, subject: 'math',            theme: 'Week 6 Math',            type: 'activity',          stepCount: 5 },
    ],
  )

  // ── Assign to all classrooms that have weeks 1–5 ─────────────────────────────
  const classrooms = await sql`
    SELECT DISTINCT c.id, c.name, c.grade_band
    FROM classrooms c
    JOIN classroom_curriculum cc ON cc.classroom_id = c.id
    JOIN curriculum cur ON cur.id = cc.curriculum_id
    WHERE cur.week_number IN (1, 2, 3, 4, 5)
  `

  console.log(`\nAssigning Week 6 to ${classrooms.length} classroom(s)…`)

  for (const cls of classrooms) {
    const weekId = cls.grade_band === 'g3-4' ? g34WeekId : g12WeekId

    // Week 6 start = week 5 start + 7 days
    const [w5row] = await sql`
      SELECT cc.week_start_date
      FROM classroom_curriculum cc
      JOIN curriculum cur ON cur.id = cc.curriculum_id
      WHERE cc.classroom_id = ${cls.id}
        AND cur.week_number = 5
        AND cur.grade_band = ${cls.grade_band}
      ORDER BY cc.week_start_date DESC
      LIMIT 1
    `

    let week6Start
    if (w5row?.week_start_date) {
      const d = new Date(w5row.week_start_date)
      d.setDate(d.getDate() + 7)
      const pad = n => String(n).padStart(2, '0')
      week6Start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    } else {
      week6Start = '2026-10-05'  // fallback: Oct 5 2026
    }

    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${cls.id}, ${weekId}, ${week6Start})
      ON CONFLICT DO NOTHING
    `
    console.log(`  ✓ ${cls.name} (${cls.grade_band}) → Week 6 starts ${week6Start}`)
  }

  await sql.end()
  console.log('\nDone! Now run:')
  console.log('  node scripts/patch-coding-w6.mjs')
}

run().catch(e => { console.error(e); process.exit(1) })
