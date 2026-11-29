/**
 * seed-w7.mjs — Week 7 curriculum for G1-2 and G3-4.
 *
 * G1-2 Coding: Kart Smash Part 2 (teacher-led live coding)
 *   Kids open their saved W6 project and add: lives system, turbo boost,
 *   sound effects, customise sprites, win/lose screen.
 *
 * G3-4 Coding: Kart Smash — Finish & Remix
 *   Most students continue W6 challenges.
 *   Fast finishers (all 5 done) get the Remix Challenge: theme-swap the game.
 *
 * Run: node scripts/seed-w7.mjs
 * Then: node scripts/patch-coding-w7.mjs  (fills in coding steps/challenges)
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
  const existing = await sql`
    SELECT id FROM curriculum WHERE grade_band = ${gradeBand} AND week_number = 7
  `
  for (const row of existing) {
    await sql`DELETE FROM classroom_curriculum WHERE curriculum_id = ${row.id}`
    await sql`DELETE FROM curriculum WHERE id = ${row.id}`
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES (${weekTitle}, ${gradeBand}, 7, ${theme}, true)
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
  // ── G1-2 Week 7 — Kart Smash Part 2 ────────────────────────────────────────
  const g12CodingMeta = {
    language: 'scratch',
    challenge: 'Kart Smash! (Finish It!)',
    tagline: 'Open your saved project — today we finish the game! Cannonball + score, then a bonus!',
    teacherOnly: true,
    continuedFrom: 6,
    continueFromStep: 3,   // most G1-2 kids reached step 3 in W6
    // Fallback starter for G1-2 kids whose W6 project is missing or got reset to the
    // bare base file (≤5 KB). Has Kart (arrow keys) + Enemy already set up so they
    // can continue from step 4 (cannonball) without rebuilding from scratch.
    starterUrl: '/scratch-starters/kart-smash-w7-starter.sb3',
    steps: [],          // patch-coding-w7.mjs fills these in
    // No challenges array for G1-2 — they follow steps only
  }

  const g12WeekId = await seedWeek(
    'g1-2',
    'Week 7 — Kart Smash: Finish It!',
    'Arena Battle',
    [
      { day: 1, subject: 'build',           theme: 'Week 7 Build',           type: 'illustrated-steps', stepCount: 6 },
      { day: 2, subject: 'coding',          theme: 'Kart Smash! (Finish It!)', type: 'sandbox',         stepCount: 3, meta: g12CodingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 7 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 7 Science',         type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: 'Free Build Friday',      type: 'illustrated-steps', stepCount: 3 },
      { day: 6, subject: 'math',            theme: 'Week 7 Math',            type: 'activity',          stepCount: 5 },
    ],
  )

  // ── G3-4 Week 7 — Kart Smash Finish & Remix ─────────────────────────────────
  const remixChallenge = {
    id: 'c6-remix',
    title: 'Remix Challenge 🎨',
    hint: 'ALL 5 challenges done? Now make it YOUR game. Change the theme, sprites, and story — keep the code!',
    tips: [
      'Pick a new theme: space shooter, underwater race, jungle battle, basketball — anything you like',
      'Right-click each sprite → choose a new one from the library, or draw your own',
      'Change the backdrop to match your theme (Backdrops tab → Choose a Backdrop)',
      'Rename variables if they don\'t make sense with the new theme (e.g. "Lives" → "Hearts")',
      'Update the Game Over and Win messages to match your new story',
    ],
  }

  const g34CodingMeta = {
    language: 'scratch',
    challenge: 'Kart Smash! — Finish & Remix',
    tagline: 'Finish your challenges — then make the game completely your own!',
    teacherOnly: false,
    continuedFrom: 6,
    // Fallback for G3-4 kids whose W6 save got reset (≤5 KB).
    // Gives them a working kart + enemy so they can jump straight into the challenges.
    starterUrl: '/scratch-starters/kart-smash-w7-starter.sb3',
    steps: [],          // patch-coding-w7.mjs fills these in
    challenges: [remixChallenge],   // existing c1-c5 kept on the W6 content_item; this adds c6
  }

  const g34WeekId = await seedWeek(
    'g3-4',
    'Week 7 — Kart Smash: Finish & Remix',
    'Arena Battle',
    [
      { day: 1, subject: 'build',           theme: 'Week 7 Build',              type: 'illustrated-steps', stepCount: 8 },
      { day: 2, subject: 'coding',          theme: 'Kart Smash! Finish & Remix', type: 'sandbox',           stepCount: 5, meta: g34CodingMeta },
      { day: 3, subject: 'public_speaking', theme: 'Week 7 Public Speaking',     type: 'illustrated-steps', stepCount: 4 },
      { day: 4, subject: 'science',         theme: 'Week 7 Science',             type: 'illustrated-steps', stepCount: 4 },
      { day: 5, subject: 'free_build',      theme: "Engineer's Choice Friday",   type: 'illustrated-steps', stepCount: 3 },
      { day: 4, subject: 'math',            theme: 'Week 7 Math',                type: 'activity',          stepCount: 5 },
    ],
  )

  // ── Assign to all classrooms that have week 6 ───────────────────────────────
  const classrooms = await sql`
    SELECT DISTINCT c.id, c.name, c.grade_band
    FROM classrooms c
    JOIN classroom_curriculum cc ON cc.classroom_id = c.id
    JOIN curriculum cur ON cur.id = cc.curriculum_id
    WHERE cur.week_number = 6
  `

  console.log(`\nAssigning Week 7 to ${classrooms.length} classroom(s)…`)

  for (const cls of classrooms) {
    const weekId = cls.grade_band === 'g3-4' ? g34WeekId : g12WeekId

    const [w6row] = await sql`
      SELECT cc.week_start_date
      FROM classroom_curriculum cc
      JOIN curriculum cur ON cur.id = cc.curriculum_id
      WHERE cc.classroom_id = ${cls.id}
        AND cur.week_number = 6
        AND cur.grade_band = ${cls.grade_band}
      ORDER BY cc.week_start_date DESC
      LIMIT 1
    `

    let week7Start
    if (w6row?.week_start_date) {
      const d = new Date(w6row.week_start_date)
      d.setDate(d.getDate() + 7)
      // Snap to Monday — week_start_date should always be a Monday
      const dow = d.getDay()  // 0=Sun
      if (dow !== 1) d.setDate(d.getDate() + (dow === 0 ? 1 : 8 - dow))
      const pad = n => String(n).padStart(2, '0')
      week7Start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    } else {
      week7Start = '2026-10-12'  // fallback: Oct 12 2026 (Monday)
    }

    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${cls.id}, ${weekId}, ${week7Start})
      ON CONFLICT DO NOTHING
    `
    console.log(`  ✓ ${cls.name} (${cls.grade_band}) → Week 7 starts ${week7Start}`)
  }

  await sql.end()
  console.log('\nDone! Now run:')
  console.log('  node scripts/patch-coding-w7.mjs')
}

run().catch(e => { console.error(e); process.exit(1) })
