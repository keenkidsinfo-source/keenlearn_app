/**
 * seed-curtner-week1-catapult.mjs
 * Curtner STEAM — Week 1: Catapult (Wed Nov 18, 2026, the first session).
 *
 * WHY THIS FILE EXISTS: Curtner is a weekly STEAM program, and its projects
 * are DIFFERENT from the Mattos/Sinnott coding curriculum. Week 1 is a
 * popsicle-stick catapult (bottle-cap cup, tennis ball, cardboard
 * box target) — the owners' video shows exactly this build. This script
 * creates the Week 1 curriculum in the app and assigns it to the Curtner
 * classroom, so the project shows up for the class.
 *
 * WHAT IT CREATES:
 *   - curriculum: "Curtner STEAM — Week 1: Catapult" (gradeBand 'g1-2',
 *     weekNumber 1, theme 'Catapult'). Looked up by TITLE, not by
 *     weekNumber — the coding program already has its own g1-2 Week 1,
 *     and there is no unique constraint on (gradeBand, weekNumber), so
 *     the title is the only reliable key for this program's weeks.
 *   - ONE curriculum_day: Wednesday (dayOfWeek 3), subject 'build',
 *     theme 'Catapult'. Curtner meets Wednesdays only, so the week has
 *     just this one day — the other days are not created.
 *   - ONE content_item: type 'illustrated-steps', subject 'build',
 *     title 'Build a Catapult', gradeBand 'both', 120 mins, 7 steps.
 *     The steps live in metadata.steps as {emoji, title, text, tip} —
 *     the exact shape the build-day page renders
 *     (src/app/build/day/[dayId]/page.tsx). No step images are used
 *     (contentUrl is null); the step text cards render on their own.
 *     Build days are TEACHER-ONLY for the steps view (students are
 *     redirected to the results page), so Fatema sees the steps and
 *     guides the build live.
 *   - classroom_curriculum: assigns this curriculum to the Curtner
 *     classroom for weekStartDate 2026-11-16 (the week of Wed Nov 18).
 *
 * PREREQUISITE: Run seed-curtner-school.mjs FIRST — the Curtner
 * classroom must exist. This script fails clearly if it does not.
 *
 * SAFETY (same as seed-w11 / seed-w12):
 *   - Never deletes or overwrites anything.
 *   - Idempotent: safe to re-run. Existing curriculum (by title), day,
 *     and linked item are reused; the classroom assignment is
 *     ON CONFLICT DO NOTHING.
 *   - Week 2-4 (Dec 2, 9, 16) follow this same pattern once the owners
 *     share those projects — one curriculum + one Wednesday build day
 *     + one item each, with weekStartDates 2026-11-30, 2026-12-07,
 *     2026-12-14.
 *
 * Run from the repo root AFTER seed-curtner-school.mjs:
 *   node scripts/seed-curtner-week1-catapult.mjs
 * Then: open the Curtner classroom as a teacher and confirm the
 * Wednesday build day shows "Build a Catapult" with 7 steps.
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

const TITLE = 'Curtner STEAM — Week 1: Catapult'
const WEEK_START = '2026-11-16'

// ── Catapult build steps (from the owners' video) ────────────────────────────
// Popsicle sticks + rubber bands + bottle-cap cup + tennis ball + cardboard box.
const steps = [
  {
    emoji: '🥞',
    title: 'Stack 5 sticks',
    text: 'Stack 5 popsicle sticks neatly on top of each other. Wrap a rubber band tightly around one end.',
    tip: 'The tighter the band, the stronger the launch.',
  },
  {
    emoji: '🥢',
    title: 'Stack 2 sticks',
    text: 'Stack 2 more sticks. Wrap a rubber band tightly around one end.',
    tip: 'This short stack is the fulcrum — the point your lever pivots on.',
  },
  {
    emoji: '🔺',
    title: 'Make the fulcrum',
    text: 'Slide the 2-stick stack between the top stick and the other 4 sticks of the big stack, near the end WITHOUT the rubber band.',
    tip: 'Push it in about halfway — not too close to the band, not too close to the end.',
  },
  {
    emoji: '🧢',
    title: 'Add the cup',
    text: 'Tape the bottle cap to the top of the free end of the top stick — the end that lifts up. The cap is the cup that holds your tennis ball.',
    tip: 'Tape it on well — it takes the hit on every launch.',
  },
  {
    emoji: '🔴',
    title: 'Load it',
    text: 'Put the tennis ball on the bottle cap.',
    tip: 'The ball sits on top of the cap — it is bigger than the cap, so it balances there.',
  },
  {
    emoji: '🚀',
    title: 'Launch!',
    text: 'Hold the base down with one hand. With your other hand, press the cup end down, then let go fast. The tennis ball flies!',
    tip: 'Aim at the cardboard box.',
  },
  {
    emoji: '🎯',
    title: 'Test and tweak',
    text: 'Launch 3 times. Then slide the fulcrum (the 2-stick stack) a little closer to the cup or a little farther away, and launch again.',
    tip: 'A small move changes how far it flies. Find the spot that launches farthest into the box.',
  },
]

const materials = [
  '7 jumbo popsicle sticks (craft sticks) per kid',
  '3 rubber bands per kid',
  '1 plastic bottle cap per kid',
  '1 tennis ball per kid',
  'Tape — a short strip per kid',
  'Cardboard box (target) — 1 per table, or 1 shared',
]

// ── 0. Prerequisite: Curtner classroom must exist ───────────────────────────
const [room] = await sql`
  SELECT c.id, c.name, s.name AS school_name FROM classrooms c
  JOIN schools s ON s.id = c.school_id
  WHERE s.slug = 'curtner' ORDER BY c.name LIMIT 1
`
if (!room) {
  console.error('✗ No Curtner classroom found (school slug "curtner"). Run seed-curtner-school.mjs first, then re-run this script.')
  await sql.end()
  process.exit(1)
}
console.log(`• Curtner classroom: ${room.school_name} — ${room.name}`)

// ── 1. Curriculum (looked up by TITLE) ───────────────────────────────────────
let [week] = await sql`SELECT id, title FROM curriculum WHERE title = ${TITLE} LIMIT 1`
if (!week) {
  ;[week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES (${TITLE}, 'g1-2', 1, 'Catapult', true)
    RETURNING id, title
  `
  console.log(`✓ Created curriculum: ${week.title}`)
} else {
  console.log(`• Curriculum already exists: ${week.title}`)
}

// ── 2. Wednesday build day ───────────────────────────────────────────────────
let [day] = await sql`
  SELECT id FROM curriculum_days
  WHERE curriculum_id = ${week.id} AND day_of_week = 3 AND subject = 'build' LIMIT 1
`
if (!day) {
  ;[day] = await sql`
    INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
    VALUES (${week.id}, 3, 'build', 'Catapult')
    RETURNING id
  `
  console.log('✓ Created Wednesday build day (day 3, build)')
} else {
  console.log('• Wednesday build day already exists')
}

// ── 3. Content item (the catapult project) ───────────────────────────────────
const [linked] = await sql`
  SELECT ci.id FROM curriculum_content cc
  JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE cc.curriculum_day_id = ${day.id} LIMIT 1
`
if (!linked) {
  const meta = { steps, step_count: steps.length, materials, target: 'cardboard box', session_mins: 120 }
  const [item] = await sql`
    INSERT INTO content_items (subject, type, title, description, grade_band, duration_mins, step_count, metadata)
    VALUES (
      'build',
      'illustrated-steps',
      'Build a Catapult',
      'Build a popsicle-stick catapult with a bottle-cap cup, then launch tennis balls into a cardboard box. Materials per kid: 7 popsicle sticks, 3 rubber bands, 1 bottle cap, 1 tennis ball, tape. Target: a cardboard box.',
      'both',
      120,
      ${steps.length},
      ${JSON.stringify(meta)}
    )
    RETURNING id
  `
  await sql`
    INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
    VALUES (${day.id}, ${item.id}, 0)
  `
  console.log(`✓ Created content item: Build a Catapult (${steps.length} steps)`)
} else {
  console.log('• Content item already linked to the Wednesday build day')
}

// ── 4. Assign to the Curtner classroom for the week of Nov 16 ───────────────
await sql`
  INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
  VALUES (${room.id}, ${week.id}, ${WEEK_START})
  ON CONFLICT DO NOTHING
`
const [assigned] = await sql`
  SELECT id FROM classroom_curriculum
  WHERE classroom_id = ${room.id} AND week_start_date = ${WEEK_START} AND curriculum_id = ${week.id}
`
if (assigned) {
  console.log(`✓ Assigned "${TITLE}" to ${room.name} for the week of ${WEEK_START}`)
} else {
  console.log(`• ${room.name} already has a different curriculum for the week of ${WEEK_START} — the catapult was NOT assigned. Check the classroom's week assignment.`)
}

console.log('\n✅ Done — Curtner Week 1 (Catapult) is in the app.')
console.log('   Next: open the Curtner classroom as a teacher and confirm the')
console.log('   Wednesday build day shows "Build a Catapult" with 7 steps.')

await sql.end()
