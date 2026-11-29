/**
 * seed-w13-ski-to-the-lodge.mjs
 * Week 13 "Ski to the Lodge" — GUIDED game (owners' decision, Nov 26, 2026).
 *
 * WHY THIS FILE EXISTS: the ski game was built and playtested Nov 27
 * (Ski_Tuesday_Run_Sheet.md, Ski_Design.md) but never seeded into the
 * app's database, so it would NOT load automatically when students log
 * in. This script creates the Week 13 structure in the database,
 * following the proven seed-w12-thanksgiving-feast.mjs pattern exactly:
 *   - curriculum row per band ("Week 13 — Ski to the Lodge", week_number 13)
 *   - all 6 week days (build Mon, CODING Tue, public speaking Wed, science
 *     Thu, free_build Fri, math Thu — same layout as Weeks 9-12, kept
 *     deliberately, including its two day-4 entries, science + math)
 *   - the coding day carries the REAL Ski to the Lodge content immediately
 *   - other days are placeholders the teachers fill from the app, exactly
 *     as Weeks 9-12's were
 *   - Week 13 is assigned to every classroom that has Week 12, TWO weeks
 *     after their Week 12 start: the week of Nov 23 was Thanksgiving
 *     (no session — the Nov 24 session never ran), so Week 13 starts
 *     Mon Nov 30, 2026 and the coding session is Tue Dec 1, 2026.
 *
 * GUIDED GAME — NOT A DESIGN WEEK:
 *   Both bands are teacher-guided: the teacher demos live, kids copy.
 *   G1-2 gets 18 demo actions (ceiling 19), no written steps for kids —
 *   the 18 strings below are teacher demo scripts, exactly as Week 12's
 *   G1-2 strings were. G3-4 watches actions 1-18 with the whole class,
 *   then stays for 7 more actions (19-25: Score, speed-up, Snowman, Bot),
 *   so the G3-4 list is the same 18 plus the 7 extras (ceiling 25,
 *   exactly at the ceiling). If time runs short, cut the Bot (24-25)
 *   first, then the Snowman (23), then the Score (19-20) — the
 *   speed-up stays.
 *   New concepts: SCROLLING WORLD, LIVES that go UP and DOWN, DISTANCE
 *   as the win condition. Collecting is revision (Week 10); the new
 *   link is collecting -> extra life.
 *
 * NO LEVELS: this is one continuous game (reach Distance 100 to win),
 * not a level-based lesson, so the coding metadata below sets
 * levels: [] and challenges: [] and carries NO achievements field at
 * all. The app's rendering code must not expect levels here — if it
 * renders a level list or an auto-unlock check for this week, that is
 * a bug in the app, not in this seed. (Confirm against the app's
 * rendering code before the Dec 1 session.)
 *
 * SAFETY (same as seed-w12-thanksgiving-feast.mjs):
 *   - If Week 13 already exists WITH a coding item → does nothing for that
 *     band. (There is no patch file for this week — to update its
 *     content, edit the coding item's metadata directly.)
 *   - If Week 13 exists WITHOUT a coding item → adds only the coding day
 *     + item.
 *   - Never deletes or overwrites existing curriculum, days, or items.
 *   - Classrooms already assigned Week 13 are skipped (plus ON CONFLICT
 *     DO NOTHING on the classroom/week unique constraint).
 *   - Safe to re-run: a second run finds Week 13 with coding and skips.
 *
 * STARTER FILES: the coding metadata points at
 *   /scratch-starters/Ski_Starter_G12.sb3  (3,225 bytes, 0 blocks)
 *   /scratch-starters/Ski_Starter_G34.sb3  (4,247 bytes, 0 blocks)
 * Copy both files into the repo's public/scratch-starters/ folder
 * BEFORE running this script. The starters only reach the live site
 * when a deploy succeeds — the Nov 19 production build failed
 * (commit 8182697, npm run build exited with 1), so confirm deploys
 * are working before Dec 1. If the starter does not load on a student
 * page after seeding, the fallback is plain TurboWarp File -> Load
 * with the same .sb3 files.
 *
 * The step strings below are taken from Ski_Tuesday_Run_Sheet.md
 * (Nov 27, 2026). G1-2 steps are teacher demo scripts, not kid-facing
 * steps. G3-4 steps 1-18 are the same demo (they watch it with the
 * class); steps 19-25 are the G3-4 extras.
 *
 * Run from the repo root:  node scripts/seed-w13-ski-to-the-lodge.mjs
 * Then refresh a G1-2 and a G3-4 student page and confirm the Ski to
 * the Lodge steps appear (18 demo actions for G1-2, 25 for G3-4) and
 * the starter loads.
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

// ── Shared demo actions 1-18: teacher demos to the WHOLE class ──────────────
// G1-2 stops here (18 actions, ceiling 19). G3-4 watches these, then stays
// for the 7 extras below. These are teacher demo scripts, not kid-facing
// steps — the teacher demos live on the big screen, kids copy each block.
const sharedSteps = [
`DEMO 1 — Open the starter ⛷️
Teacher shows: load the starter — the Skier, Tree, Rock, Star, Lodge, and the snowy backdrop are already there; your job is the CODE. The starter has zero blocks — building the code is the lesson.
DONE when: every kid sees the skier, the tree, the rock, the star, the lodge, and the snowy backdrop.`,

`DEMO 2 — Skier starts left, middle 🎿
Teacher shows: click Skier. Green flag → go to x -180, y 0. The skier waits at the left edge, in the middle, ready to ski.
DONE when: on every green flag the skier is back at the left edge, in the middle.`,

`DEMO 3 — Lives and Distance ❤️
Teacher shows: make variables called Lives and Distance, then set Lives to 3 and Distance to 0. Lives is how many hits you can take; Distance counts how far you have skied.
DONE when: the Lives monitor shows 3 and Distance shows 0 when you click the flag.`,

`DEMO 4 — Steer up and down ⬆️⬇️
Teacher shows: forever → if up arrow pressed → change y by 10; if down arrow pressed → change y by -10. The skier never moves left or right — only up and down.
DONE when: the skier steers up and down with the arrow keys and never moves left or right.`,

`DEMO 5 — Stay on the slope 🛑
Teacher shows: in the same forever: if y position > 150 → set y to 150; if y position < -150 → set y to -150. This keeps the skier on the slope. Do NOT use "if on edge, bounce" here — it does nothing for up and down movement.
DONE when: the skier stops at the top and bottom edges and never slides off.`,

`DEMO 6 — Distance ticks up 📏
Teacher shows: click Skier, new stack. Green flag → forever → wait 0.5 secs → change Distance by 1. Distance ticks up as you ski — about 50 seconds to reach 100.
DONE when: the Distance number climbs by 1 every half second.`,

`DEMO 7 — Win and lose 🏆
Teacher shows: in the same forever, after the change: if Distance > 99 → say "You made it!" for 2 secs → stop all. If Lives < 1 → say "Try again!" for 2 secs → stop all. Reaching 100 wins; running out of lives loses. The win is checked first — and the check is Distance > 99, not = 100.
DONE when: at Distance 100 the skier says "You made it!" and the game stops; at 0 lives it says "Try again!".`,

`DEMO 8 — The tree appears 🌲
Teacher shows: click Tree. Green flag → forever → show → go to x 240, y: (pick random -140 to 140). The tree appears at the right edge.
DONE when: trees keep appearing at the right edge, at different heights.`,

`DEMO 9 — The tree scrolls ➡️⬅️
Teacher shows: repeat until (x position) < -235 → change x by -5. The tree glides left across the stage — that is the scrolling. The skier never moves left or right; the mountain comes to the skier.
DONE when: the tree glides smoothly from right to left.`,
]

// ── Shared demo actions 10-18 (continued) ───────────────────────────────────
sharedSteps.push(
`DEMO 10 — A hit costs a life 💥
Teacher shows: inside the repeat: if touching [Skier] → change Lives by -1 → hide. A hit costs a life AND the tree vanishes — that is what makes one tree cost one life, never more.
DONE when: touching a tree costs exactly 1 life and the tree disappears.`,

`DEMO 11 — Then the next tree 🌲🌲
Teacher shows: after the repeat: hide → wait (pick random 1 to 2) secs. Then the next tree comes.
DONE when: trees keep coming, one after another, at random times.`,

`DEMO 12 — The rock 🪨
Teacher shows: click Rock. Same as the Tree, just slower: change x by -4, wait (pick random 2 to 3) secs. Copy the Tree's blocks and change the two numbers.
DONE when: rocks glide across slower than the trees.`,

`DEMO 13 — The star appears ⭐
Teacher shows: click Star. Green flag → forever → show → go to x 240, y: (pick random -140 to 140).
DONE when: stars keep appearing at the right edge.`,

`DEMO 14 — The star scrolls ✨
Teacher shows: repeat until (x position) < -235 → change x by -4.
DONE when: the star glides smoothly from right to left.`,

`DEMO 15 — A star gives a life back 💛
Teacher shows: inside the repeat: if touching [Skier] → if Lives < 3 → change Lives by 1 → hide. A star gives a life back — but never above 3. The cap is what keeps the game honest.
DONE when: touching a star adds 1 life (never above 3) and the star disappears.`,

`DEMO 16 — Then the next star ⭐⭐
Teacher shows: after the repeat: hide → wait (pick random 2 to 3) secs.
DONE when: stars keep coming at random times.`,

`DEMO 17 — The lodge starts hidden 🏠
Teacher shows: click Lodge. Green flag → hide. The lodge starts hidden.
DONE when: the lodge is invisible when the game starts.`,

`DEMO 18 — The lodge appears at the finish 🎉
Teacher shows: forever → if Distance > 99 → show. The lodge watches the Distance number and appears when you arrive — no broadcast needed.
DONE when: the lodge appears exactly when Distance reaches 100.`,
)

// ── G3-4 extras 19-25: G3-4 stays after the whole-class demo ───────────────
// G3-4 watches actions 1-18 with the class, then these 7. Cut order if time
// runs short: the Bot (24-25) first, then the Snowman (23), then the
// Score (19-20) — the speed-up stays.
const g34Extras = [
`DEMO 19 — Score 🔢
Teacher shows: make a variable called Score. Click Skier and add set Score to 0 after set Distance to 0.
DONE when: the Score monitor shows 0 when you click the flag.`,

`DEMO 20 — A star is worth a point too ⭐🔢
Teacher shows: click Star. In the collect if, after the Lives check, add change Score by 1 (before the hide). A star is worth a life AND a point — the point counts even at full lives, so the Score +1 sits OUTSIDE the Lives cap check.
DONE when: every star adds 1 to Score, even at 3 lives.`,

`DEMO 21 — Speed-up on the tree 🚀
Teacher shows: click Tree. In the glide repeat, swap change x by -5 for: if Distance > 50 → change x by -8, else → change x by -5. Halfway there, everything speeds up. The if goes INSIDE the glide repeat, replacing the plain change x — not after the loop.
DONE when: past Distance 50 the trees glide faster.`,

`DEMO 22 — Speed-up everywhere else 🚀🚀
Teacher shows: add the same speed-up if to the Rock (-7 / -4) and the Star (-7 / -4). Copy it — same if, different numbers.
DONE when: past Distance 50 the rocks and stars glide faster too.`,

`DEMO 23 — The snowman ⛄
Teacher shows: click Snowman. Same as the Tree, with the speed-up already in it: if Distance > 50 → change x by -9, else -6; wait (pick random 1 to 3) secs. A third obstacle.
DONE when: snowmen glide across with the speed-up.`,

`DEMO 24 — The Bot 🤖
Teacher shows: click Bot. Same as the Tree, but it is a skier in a green jacket: show → go to x 240, y: (pick random -140 to 140) → repeat until (x position) < -235 → change x by -6 → if touching [Skier] → change Lives by -1 → hide → after the repeat: hide → wait (pick random 2 to 5) secs. A bot skier that comes at random times — you never know when it is coming. The Bot does NOT get the speed-up; it stays at -6.
DONE when: the Bot crosses at random times and costs 1 life on a hit.`,

`DEMO 25 — The Bot wobbles 🌀
Teacher shows: in the Bot's repeat, add the wobble: change y by (pick random -10 to 10), then the same two y clamps as the Skier (action 5): if y position > 150 → set y to 150; if y position < -150 → set y to -150. The bot weaves up and down, so you cannot just sit still and wait for it to pass. Without the clamps the Bot drifts off the top or bottom within seconds.
DONE when: the Bot weaves up and down and stays on the slope.`,
]

// ── Band bundles: G1-2 gets the 18 shared actions; G3-4 gets 18 + 7 ─────────
const bands = {
  'g1-2': { steps: sharedSteps },
  'g3-4': { steps: [...sharedSteps, ...g34Extras] },
}

// ── Week structure (mirrors seed-w12-thanksgiving-feast.mjs; coding day carries real content) ────
function daysFor(gradeBand) {
  return [
    { day: 1, subject: 'build',           theme: 'Week 13 Build',           type: 'illustrated-steps', stepCount: gradeBand === 'g3-4' ? 8 : 6 },
    { day: 2, subject: 'coding',          theme: 'Ski to the Lodge!',       type: 'sandbox',           stepCount: gradeBand === 'g1-2' ? 18 : 25, coding: true },
    { day: 3, subject: 'public_speaking', theme: 'Week 13 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: 'Week 13 Science',         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',       type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: 'Week 13 Math',            type: 'activity',          stepCount: 5 },
  ]
}

function codingMetadata(gradeBand) {
  const { steps } = bands[gradeBand]
  return {
    language: 'scratch',
    challenge: 'Ski to the Lodge!',
    // Guided game, both bands: steer the skier, dodge, collect, reach 100.
    tagline: gradeBand === 'g1-2'
      ? 'Steer the skier, dodge the trees and rocks, grab the stars, and reach the lodge at Distance 100!'
      : 'Ski to the Lodge — dodge, collect, speed up past Distance 50, and outrun the Bot!',
    teacherOnly: false,
    starterUrl: gradeBand === 'g1-2'
      ? '/scratch-starters/Ski_Starter_G12.sb3'
      : '/scratch-starters/Ski_Starter_G34.sb3',
    noStarterFallback: true,
    steps,
    step_count: steps.length,
    // Guided game, one continuous run to Distance 100: no level-based
    // auto-unlock. levels and challenges are intentionally empty, and
    // there is NO achievements field — the app must not expect levels
    // for this week.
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
          ? 'Steer the skier down the mountain — dodge the trees and rocks, grab stars for extra lives, and reach the lodge at Distance 100!'
          : 'Steer the skier down the mountain — dodge, collect, speed up past Distance 50, and outrun the Bot to reach the lodge at Distance 100!')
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

async function ensureWeek13(gradeBand) {
  const [existing] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${gradeBand} AND week_number = 13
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
      console.log(`↷ ${gradeBand}: Week 13 already exists with a coding item — nothing created (there is no patch file for this week; to update its content, edit the coding item's metadata directly).`)
      return existing.id
    }
    const codingDay = daysFor(gradeBand).find(d => d.subject === 'coding')
    await insertDayWithItem(existing.id, gradeBand, codingDay)
    console.log(`✓ ${gradeBand}: Week 13 existed without coding — added the coding day + Ski to the Lodge item only.`)
    return existing.id
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES ('Week 13 — Ski to the Lodge', ${gradeBand}, 13, 'Ski to the Lodge', true)
    RETURNING id
  `
  for (const d of daysFor(gradeBand)) {
    await insertDayWithItem(week.id, gradeBand, d)
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }
  console.log(`✓ ${gradeBand}: created Week 13 curriculum.`)
  return week.id
}

const weekIds = {}
for (const gradeBand of ['g1-2', 'g3-4']) {
  weekIds[gradeBand] = await ensureWeek13(gradeBand)
}

// ── Assign Week 13 to every classroom that has Week 12 (+14 days) ──────────────
// Week 12 starts Nov 16, 2026. The week of Nov 23 was Thanksgiving (no
// session — the Nov 24 session never ran), so Week 13 starts Mon Nov 30,
// 2026 and its coding session is Tue Dec 1, 2026. That is +14 days, not +7.
const w12Assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 12
`

if (w12Assignments.length === 0) {
  console.log('\nℹ️  No Week 12 classroom assignments found — Week 13 was created but not assigned to any classroom. Assign it from the app.')
}

let assigned = 0
for (const row of w12Assignments) {
  const weekId = weekIds[row.grade_band]
  if (!weekId) continue

  const [already] = await sql`
    SELECT id FROM classroom_curriculum
    WHERE classroom_id = ${row.classroom_id} AND curriculum_id = ${weekId}
    LIMIT 1
  `
  if (already) continue

  const start = new Date(row.week_start_date)
  start.setDate(start.getDate() + 14)
  const weekStartDate = start.toISOString().slice(0, 10)

  await sql`
    INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
    VALUES (${row.classroom_id}, ${weekId}, ${weekStartDate})
    ON CONFLICT DO NOTHING
  `
  assigned++
  console.log(`  ✓ Assigned Week 13 (${row.grade_band}) starting ${weekStartDate}`)
}

console.log(`\n✅ Done — Week 13 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: refresh a G1-2 and a G3-4 student page and confirm the Ski to the Lodge steps appear (18 demo actions for G1-2, 25 for G3-4) and the starter loads.')

await sql.end()
