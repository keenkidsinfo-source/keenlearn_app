/**
 * seed-w12-thanksgiving-feast.mjs
 * Week 12 "Thanksgiving Feast" — DESIGN week (owners' decision, Nov 12, 2026).
 *
 * WHY THIS FILE EXISTS: Week 12 was built to run in plain TurboWarp
 * (File → Load), and it works there — but the owners asked for it to load
 * on the KeenLearn app too. This script creates the Week 12 structure in
 * the app's database, following the proven seed-w11-maze-levels.mjs
 * pattern exactly:
 *   - curriculum row per band ("Week 12 — Thanksgiving Feast", week_number 12)
 *   - all 6 week days (build Mon, CODING Tue, public speaking Wed, science
 *     Thu, free_build Fri, math Thu — same layout as Weeks 9-11, kept
 *     deliberately, including its two day-4 entries, science + math)
 *   - the coding day carries the REAL Thanksgiving Feast content immediately
 *   - other days are placeholders the teachers fill from the app, exactly
 *     as Weeks 9-11's were
 *   - Week 12 is assigned to every classroom that has Week 11, one week
 *     after their Week 11 start (Week 11 starts 2026-11-09, so Week 12
 *     starts 2026-11-16 and the coding session is Tue Nov 17)
 *
 * DESIGN WEEK — NO LEVELS, NO CHALLENGES, NO ACHIEVEMENTS, NO AUTO-UNLOCK:
 *   This week is a design-your-own-game week, not a level-based lesson.
 *   G1-2 is teacher-guided only (11 demo actions, no written steps, no
 *   design task); G3-4 gets ONLY the theme (Thanksgiving Feast) and
 *   designs their own game with their own sprites — 4 open design-brief
 *   chunks, no must-haves, no stretch menu, no prescribed mechanics.
 *   There is nothing to auto-unlock, so the coding metadata below sets
 *   levels: [] and challenges: [] and carries NO achievements field at
 *   all. The app's rendering code must not expect levels here — if it
 *   renders a level list or an auto-unlock check for this week, that is
 *   a bug in the app, not in this seed. (Confirm against the app's
 *   rendering code before the Nov 17 session.)
 *
 * SAFETY (same as seed-w11-maze-levels.mjs):
 *   - If Week 12 already exists WITH a coding item → does nothing for that
 *     band. (There is no patch file for this design week — to update its
 *     content, edit the coding item's metadata directly.)
 *   - If Week 12 exists WITHOUT a coding item → adds only the coding day
 *     + item.
 *   - Never deletes or overwrites existing curriculum, days, or items.
 *   - Classrooms already assigned Week 12 are skipped (plus ON CONFLICT
 *     DO NOTHING on the classroom/week unique constraint).
 *   - Safe to re-run: a second run finds Week 12 with coding and skips.
 *
 * G1-2 is teacher-guided ONLY — the 11 strings below are teacher demo
 * scripts, not kid-facing steps. After the demo the kids customize (their
 * own player — a turkey? — their own foods, their own fall speed). G1-2
 * does NOT get a design task.
 * G3-4 gets ONLY the theme (Thanksgiving Feast) — no pre-made sprites,
 * no must-have/stretch spec, no demo, no prescribed mechanics. They
 * come up with their own sprites and design their own game. The teacher
 * must NOT rebuild the full template in front of G3-4 (they would copy
 * the whole game). While the teacher demos to G1-2, G3-4 sketches their
 * own game on paper. The G3-4 starter is backdrop-only for this reason:
 * there are no sprites to copy.
 *
 * The G1-2 step strings below are taken from Thanksgiving_Feast_Design.md
 * and Thanksgiving_Feast_Tuesday_Run_Sheet.md (Nov 12, 2026). The G3-4
 * chunks are an open design brief written Nov 13, 2026 per the owners'
 * correction (G3-4 gets only the theme). The starter .sb3 files are
 * zero-code by design (backdrop only in the G3-4 starter — G3-4 draws
 * their own sprites; Chef + Food + backdrop in the G1-2 starter).
 *
 * Run from the repo root:  node scripts/seed-w12-thanksgiving-feast.mjs
 * Then refresh a G1-2 and a G3-4 student page and confirm the Thanksgiving
 * Feast steps appear (11 demo actions for G1-2, 4 design-brief chunks
 * for G3-4) and the starter loads.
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

// ── G1-2 demo actions: teacher-demo scripts (11 actions, ceiling 19) ────────
const g12Steps = [
`DEMO 1 — Open the starter 🍂
Teacher shows: load the starter — the Chef, the Food sprite, and the feast backdrop are already there; your job is the CODE. The starter has zero blocks — building the code is the lesson.
DONE when: every kid sees the chef, the pumpkin, and the kitchen backdrop.`,

`DEMO 2 — Chef starts at the bottom 🎩
Teacher shows: click Chef. Green flag → go to x 0, y -130. The chef waits at the bottom of the kitchen, in the middle, ready to catch.
DONE when: on every green flag the chef is back at the bottom center.`,

`DEMO 3 — Score! ⭐
Teacher shows: make a variable called Score (for all sprites). On the flag stack, add: set Score to 0. Score counts the food you catch — it starts at 0 every game.
DONE when: the Score monitor shows 0 when you click the flag.`,

`DEMO 4 — Follow the mouse! 🖱️
Teacher shows: forever → set x to (mouse x). Wiggle the mouse — the chef slides left and right with it. The chef only moves sideways (x) — it never goes up or down, so it stays at the bottom.
DONE when: the chef follows the mouse left and right and never leaves the bottom.`,

`DEMO 5 — The spawner hides 🎃
Teacher shows: click Food. Green flag → hide. The Food sprite itself never shows up in the game — it only makes copies of itself. That is the spawner: one hidden sprite that makes all the falling food.
DONE when: the Food sprite is hidden on the stage — only its clones will be seen.`,

`DEMO 6 — Make clones! 👯
Teacher shows: on Food, forever → wait (pick random 1 to 2) secs → create clone of [myself]. The random wait means food does not fall on a steady beat — sometimes fast, sometimes slow, so you have to watch.
DONE when: new pumpkins keep appearing, at random times.`,

`DEMO 7 — Clones appear at the top 🌧️
Teacher shows: when I start as a clone → show → go to x: (pick random -200 to 200), y: 180. The clone stack must start with show — clones are born hidden (they copy the hidden spawner), so without show the food is invisible and can never be caught. The random x means it can fall anywhere across the top.
DONE when: pumpkins appear at the top, in different places each time.`,

`DEMO 8 — Fall! ⬇️
Teacher shows: repeat until (y position) < -170 → change y by -8. The clone falls until it reaches the bottom, then the repeat ends. Change y by -8 is the fall speed — slow enough to catch.
DONE when: the pumpkin falls smoothly to the bottom.`,

`DEMO 9 — Catch! Score +1 🎯
Teacher shows: inside the repeat, after the fall: if touching [Chef] → change [Score] by 1. Touching the chef is the catch — one catch, one point.
DONE when: catching a pumpkin adds exactly 1 to the Score.`,

`DEMO 10 — Win at 10! 🏆
Teacher shows: inside the catch, after the score: if (Score) > 9 → say "Feast Ready!" for 2 secs → stop all. The check is Score > 9, not Score = 10 — greater-than catches the win even if the score jumps past 10. Win at 10 and the feast is ready.
DONE when: at Score 10 the chef says "Feast Ready!" and the game stops.`,

`DEMO 11 — Delete every clone! 🗑️
Teacher shows: delete this clone — in TWO places: inside the catch (after the win check) AND after the repeat (the miss, when the food reaches the bottom). Every clone must be deleted on catch AND on miss. If you skip one, clones pile up and the game slows down.
DONE when: no pumpkins pile up at the bottom, and the Score never jumps by 2 on one catch.`,
]

// ── G3-4 design brief: OPEN — only the theme (4 chunks, ceiling 25) ───────
// G3-4 gets ONLY the theme (Thanksgiving Feast). They come up with their
// own sprites and design their own game. No must-haves, no stretch menu,
// no prescribed mechanics — no arrows, no clones, no catch, no set win.
// The only constraint is the theme.
const g34Steps = [
`DESIGN 1 — Your game idea ✏️
GOAL: Sketch your game on paper first — who is the player, what happens, how do you win?
HINT: While the teacher demos to G1-2, you sketch. Draw the player, draw what happens in the game, and decide how a player wins. Your game only has to be about the Thanksgiving Feast — the rest is yours to invent. A good sketch has a player, a goal, and one thing that can go wrong.
DONE when: your sketch shows the player, what happens, and how you win — and you can explain it to the teacher in one sentence.`,

`DESIGN 2 — Draw your own sprites 🎨
GOAL: Paint every sprite your game needs — a chef, a turkey, food, whatever your game needs.
HINT: Paint them yourself in the editor. No copies of the teacher's sprites and no copies of a classmate's — your game looks like yours because you drew it. Keep the shapes simple so you can finish them.
DONE when: every sprite your sketch needs is painted and on the stage.`,

`DESIGN 3 — Build it from your sketch 🔨
GOAL: Build the game you sketched — player first, then what happens, then the win.
HINT: Start with the player moving. Then add what happens in your game. Then add how you win. Build in that order — if the player doesn't move, nothing else matters yet. Test after each part.
DONE when: your player moves, something happens, and the game can be won — your sketch is now a working game.`,

`DESIGN 4 — Make it fun 😄
GOAL: Add one thing that makes your game fun, then play it and fix what doesn't work.
HINT: One fun thing is enough — a timer, a hazard, a surprise. Add it, play your game all the way through, and fix anything that doesn't work. If it is too easy or too hard, change it and play again.
DONE when: you played your game through, it has one fun extra, and the broken parts are fixed.`,
]

// ── Band bundles: steps only — NO levels, NO challenges, NO achievements ─────
// (Design week: there is nothing to auto-unlock. See the header comment.)
const bands = {
  'g1-2': { steps: g12Steps },
  'g3-4': { steps: g34Steps },
}

// ── Week structure (mirrors seed-w11-maze-levels.mjs; coding day carries real content) ────
function daysFor(gradeBand) {
  return [
    { day: 1, subject: 'build',           theme: 'Week 12 Build',           type: 'illustrated-steps', stepCount: gradeBand === 'g3-4' ? 8 : 6 },
    { day: 2, subject: 'coding',          theme: 'Thanksgiving Feast!',     type: 'sandbox',           stepCount: gradeBand === 'g1-2' ? 11 : 4, coding: true },
    { day: 3, subject: 'public_speaking', theme: 'Week 12 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: 'Week 12 Science',         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',       type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: 'Week 12 Math',            type: 'activity',          stepCount: 5 },
  ]
}

function codingMetadata(gradeBand) {
  const { steps } = bands[gradeBand]
  return {
    language: 'scratch',
    challenge: 'Thanksgiving Feast!',
    // G3-4 gets only the theme — no prescribed mechanic in the tagline.
    tagline: gradeBand === 'g1-2'
      ? 'Catch the falling food, fill the feast table, and design a game that is yours!'
      : 'Thanksgiving Feast — design your own game, with your own sprites!',
    teacherOnly: false,
    starterUrl: gradeBand === 'g1-2'
      ? '/scratch-starters/Thanksgiving_Feast_Starter_G12.sb3'
      : '/scratch-starters/Thanksgiving_Feast_Starter_G34.sb3',
    noStarterFallback: true,
    steps,
    step_count: steps.length,
    // Design week: no level-based auto-unlock. levels and challenges are
    // intentionally empty, and there is NO achievements field — the app
    // must not expect levels for this week.
    levels: [],
    challenges: [],
  }
}

async function insertDayWithItem(curriculumId, gradeBand, d) {
  const [day] = await sql`
    INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
    VALUES (${curriculumId}, ${d.day}, ${d.subject}, ${d.theme})
    RETURNING id
  `
  const meta = d.coding ? codingMetadata(gradeBand) : null
  const [item] = await sql`
    INSERT INTO content_items (subject, type, title, description, grade_band, duration_mins, step_count, metadata)
    VALUES (
      ${d.subject},
      ${d.type},
      ${d.theme},
      ${d.coding
        ? (gradeBand === 'g1-2'
          ? 'Catch falling food for the feast — design your own game, then play it!'
          : 'A Thanksgiving Feast game — design it yourself, with your own sprites, then play it!')
        : 'A fun ' + d.subject + ' activity'},
      ${gradeBand},
      70,
      ${d.stepCount},
      ${meta ? JSON.stringify(meta) : null}
    )
    RETURNING id
  `
  await sql`
    INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
    VALUES (${day.id}, ${item.id}, 1)
  `
  return item.id
}

async function ensureWeek12(gradeBand) {
  const [existing] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${gradeBand} AND week_number = 12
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
      console.log(`↷ ${gradeBand}: Week 12 already exists with a coding item — nothing created (there is no patch file for this design week; to update its content, edit the coding item's metadata directly).`)
      return existing.id
    }
    const codingDay = daysFor(gradeBand).find(d => d.subject === 'coding')
    await insertDayWithItem(existing.id, gradeBand, codingDay)
    console.log(`✓ ${gradeBand}: Week 12 existed without coding — added the coding day + Thanksgiving Feast item only.`)
    return existing.id
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES ('Week 12 — Thanksgiving Feast', ${gradeBand}, 12, 'Thanksgiving Feast', true)
    RETURNING id
  `
  for (const d of daysFor(gradeBand)) {
    await insertDayWithItem(week.id, gradeBand, d)
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }
  console.log(`✓ ${gradeBand}: created Week 12 curriculum.`)
  return week.id
}

const weekIds = {}
for (const gradeBand of ['g1-2', 'g3-4']) {
  weekIds[gradeBand] = await ensureWeek12(gradeBand)
}

// ── Assign Week 12 to every classroom that has Week 11 (+7 days) ──────────────
const w11Assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 11
`

if (w11Assignments.length === 0) {
  console.log('\nℹ️  No Week 11 classroom assignments found — Week 12 was created but not assigned to any classroom. Assign it from the app.')
}

let assigned = 0
for (const row of w11Assignments) {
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
  console.log(`  ✓ Assigned Week 12 (${row.grade_band}) starting ${weekStartDate}`)
}

console.log(`\n✅ Done — Week 12 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: refresh a G1-2 and a G3-4 student page and confirm the Thanksgiving Feast steps appear (11 demo actions for G1-2, 4 design-brief chunks for G3-4) and the starter loads.')

await sql.end()
