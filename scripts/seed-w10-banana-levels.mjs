/**
 * seed-w10-banana-levels.mjs
 * Week 10 "Banana Catch" — LEVEL-BASED lesson (owners' decision, Oct 31, 2026).
 *
 * WHY THIS FILE EXISTS: patch-w10-banana-levels.mjs reported "Not found" for
 * both bands on Oct 31, 2026 — the Week 10 lesson was never seeded, so there
 * is no Week 10 coding record for the patch to update. This script creates
 * the Week 10 structure, following the proven seed-w9.mjs pattern exactly:
 *   - curriculum row per band ("Week 10 — Banana Catch", week_number 10)
 *   - all 6 week days (build Mon, CODING Tue, public speaking Wed, science
 *     Thu, free build Fri, math Thu — same layout as Week 9, kept
 *     deliberately, including its two day-4 entries, science + math)
 *   - the coding day carries the REAL Banana levels content immediately
 *     (unlike Week 9, which needed a second script — the levels are ready
 *     now, so one script does it all)
 *   - other days are placeholders the teachers fill from the app, exactly
 *     as Week 9's were
 *   - Week 10 is assigned to every classroom that has Week 9, one week
 *     after their Week 9 start (same +7-day rule as seed-w9.mjs)
 *
 * SAFETY (same as seed-w9.mjs):
 *   - If Week 10 already exists WITH a coding item → does nothing for that
 *     band. (To update content on an existing Week 10 record, re-run
 *     patch-w10-banana-levels.mjs instead — that is the content-update path.)
 *   - If Week 10 exists WITHOUT a coding item → adds only the coding day
 *     + item.
 *   - Never deletes or overwrites existing curriculum, days, or items.
 *   - Classrooms already assigned Week 10 are skipped (plus ON CONFLICT
 *     DO NOTHING on the classroom/week unique constraint).
 *   - Safe to re-run: a second run finds Week 10 with coding and skips.
 *
 * The level step strings, challenges, level definitions, and badge lists
 * below are byte-identical to patch-w10-banana-levels.mjs (this file was
 * copied from it, then the apply section replaced). If the levels content
 * ever changes, update the content via the patch after seeding, since the
 * patch is the content-update path.
 *
 * Run from the repo root:  node scripts/seed-w10-banana-levels.mjs
 * Then refresh a G1-2 and a G3-4 student page and confirm the 5 levels
 * appear, plus the bonus levels in the challenges section.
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

// ── G1-2 core levels: teacher-demo scripts ──────────────────────────────────
const g12Levels = [
`LEVEL 1 — Set the Scene! 🎨
Teacher shows: delete the Cat. Paint the backdrop — blue sky on top, green ground at the bottom. Add Monkey and Banana from the sprite library. Make a variable called Score.
Your turn: copy what the teacher shows.
DONE when: you see sky, ground, Monkey, Banana, and Score at 0. Show the teacher, and they unlock Level 2!`,

`LEVEL 2 — Monkey Moves! 🐵
Teacher shows: click Monkey. Green flag → go to x 0, y -130 (not -140, so the monkey sits fully on stage!) → set Score to 0 → forever → set x to (mouse x).
Your turn: copy it, then wiggle the mouse. The monkey follows you and never leaves the stage.
DONE when: your monkey follows the mouse and stays on stage at both edges. Show the teacher to unlock Level 3!`,

`LEVEL 3 — Banana Falls! 🌧️
Teacher shows: click Banana. Green flag → forever → go to a random top spot (x: pick random -200 to 200, y: 180) → repeat until Motion's (y position) < -170 → change y by -8.
Watch out: the repeat-until check is Motion's y position, NOT Sensing!
Your turn: copy it, then green flag and watch. Let one banana miss — it should restart at the top with no point.
DONE when: bananas fall from random tops and a miss restarts at the top. Show the teacher to unlock Level 4!`,

`LEVEL 4 — Catch = Point! 🎯
Teacher shows: inside the fall loop, if touching Monkey → change Score by 1 → go to a random top spot.
Your turn: copy it, then catch a banana. Score goes 0 → 1 and the banana teleports to the top.
DONE when: each catch scores exactly 1 and the banana teleports. Show the teacher to unlock Level 5!`,

`LEVEL 5 — Win! 🏆
Teacher shows: inside the catch check, if (Score) > 9 → say YOU WIN! for 2 secs → stop all.
Remember: GREATER-THAN, not equals! A golden banana worth 5 can jump past exactly 10, so an equals check would miss the win.
Your turn: copy it, then play to 10. First to 10 wins!
DONE when: the winning catch says YOU WIN! and everything stops. You finished the game — now play, then ask the teacher for a bonus level!`,
]

// ── G3-4 core levels: goal + hints (kids figure out the blocks) ─────────────
const g34Levels = [
`LEVEL 1 — Set the Scene! 🎨
GOAL: Build the jungle — painted backdrop, Monkey, Banana, and a Score counter.
HINTS: the backdrop is painted, not picked. Sprites come from the library. Score is a variable you make.
DONE when: sky, ground, Monkey, Banana, and Score at 0 are all on screen. Show the teacher to unlock Level 2!`,

`LEVEL 2 — Monkey Moves! 🐵
GOAL: Drive the monkey with the arrow keys — and keep it on stage.
HINTS: green flag → go to (0, -130), set Score to 0, forever. Look for the arrow-key sensing blocks, change x by 10 and -10, and the edge-bounce block. Start at -130, not -140, so the monkey sits fully on stage.
DONE when: your monkey moves with the arrows and stays on stage at both edges. Show the teacher to unlock Level 3!`,

`LEVEL 3 — Banana Falls! 🌧️
GOAL: Banana drops from a random top spot, falls, and restarts at the top when it hits the bottom.
HINTS: forever loop, random top position (x: pick random -200 to 200, y: 180), repeat-until with Motion's y position < -170, change y by -12.
TRAP: the y-position check is a Motion block. The Sensing list will not give you the falling test you want.
DONE when: bananas fall from random tops and a miss restarts at the top with no point. Show the teacher to unlock Level 4!`,

`LEVEL 4 — Catch = Point! 🎯
GOAL: When the banana touches the monkey: +1 point, new banana at the top.
HINTS: the touching check goes INSIDE the fall loop, and the teleport goes INSIDE the touching check — not after it.
DONE when: each catch scores exactly 1, no double-counting. Show the teacher to unlock Level 5!`,

`LEVEL 5 — Win! 🏆
GOAL: First to 20 wins — immediately on the winning catch — then everything stops.
HINTS: the win check sits INSIDE the catch check, not after the fall loop. It must be GREATER-THAN 19, not equals 20 — a golden banana worth 5 can jump past exactly 20.
DONE when: the winning catch says YOU WIN! and all motion stops. You finished the game — now play, then ask the teacher for a bonus level!`,
]

// ── Bonus levels as challenges ───────────────────────────────────────────────
const g12Challenges = [
  {
    id: 'b1-golden',
    title: '✨ Bonus 1 — Golden Banana!',
    hint: 'A golden banana worth 5 points.',
    blocks: [
      'Copy the Banana stack onto a golden sprite.',
      'Change +1 to +5.',
      'Its win check must ALSO use greater-than: if (Score) > 9, not = 10.',
    ],
  },
  {
    id: 'b2-double',
    title: '👯 Bonus 2 — Double Bananas!',
    hint: 'Two bananas falling at once.',
    blocks: [
      'Duplicate the Banana sprite so two fall together.',
      'Each catch still scores 1.',
    ],
  },
]

const g34Challenges = [
  {
    id: 'b1-coconut',
    title: '🥥 Bonus 1 — Coconut Hazard!',
    hint: 'A coconut that costs a life — three lives, then game over.',
    blocks: [
      'Paint a brown circle, name it Coconut. It falls like a banana.',
      'Touch = Lives -1, say Ouch! for 1 sec, go to a random top.',
      'If Lives = 0: say GAME OVER for 2 secs, stop all.',
      'You need a Lives variable: make Lives, set Lives to 3 on the green flag. An unset Lives starts at 0 and never equals 0 after going negative.',
    ],
  },
  {
    id: 'b2-golden',
    title: '✨ Bonus 2 — Golden Banana!',
    hint: 'A golden banana worth 5 points.',
    blocks: [
      'Copy the Banana stack onto a golden sprite.',
      'Change +1 to +5.',
      'Its win check must ALSO use greater-than: if (Score) > 19, not = 20.',
    ],
  },
  {
    id: 'b3-faster',
    title: '⚡ Bonus 3 — Faster Falls!',
    hint: 'Same game, faster bananas.',
    blocks: [
      'Change the banana fall from -12 to -16.',
      'Nothing else changes.',
    ],
  },
]

// ── Machine-readable level definitions (for the future auto-unlock feature) ──
const coreLevelDefs = (band) => [
  {
    id: 'l1-scene', title: 'Set the Scene', badge: '🎨 Scene Setter', badgeType: 'banana_scene',
    check: { sprites: ['Monkey', 'Banana'], variables: ['Score'] },
  },
  {
    id: 'l2-moves', title: 'Monkey Moves', badge: '🐵 Monkey Mover', badgeType: 'banana_mover',
    check: band === 'g1-2'
      ? { spriteOpcodes: { Monkey: ['sensing_mousex', 'motion_setx'] } }
      : { spriteOpcodes: { Monkey: ['sensing_keypressed', 'motion_changexby', 'motion_ifonedgebounce'] } },
  },
  {
    id: 'l3-falls', title: 'Banana Falls', badge: '🌧️ Banana Rain', badgeType: 'banana_rain',
    check: { spriteOpcodes: { Banana: ['control_forever', 'control_repeat_until', 'motion_changeyby'] } },
  },
  {
    id: 'l4-catch', title: 'Catch = Point', badge: '🎯 First Catch', badgeType: 'banana_first_catch',
    check: { spriteOpcodes: { Banana: ['sensing_touchingobject', 'data_changevariableby', 'motion_gotoxy'] } },
  },
  {
    id: 'l5-win', title: 'Win', badge: '🏆 Banana Champion', badgeType: 'banana_champion',
    check: { spriteOpcodes: { Banana: ['operator_gt', 'looks_sayforsecs', 'control_stop'] } },
  },
]

const g12BonusDefs = [
  {
    id: 'b1-golden', title: 'Golden Banana', badge: '✨ Golden Touch', badgeType: 'banana_golden',
    check: { spriteOpcodes: { '*': ['operator_gt'] }, opcodeValues: [{ opcode: 'data_changevariableby', value: 5 }] },
  },
  {
    id: 'b2-double', title: 'Double Bananas', badge: '👯 Double Trouble', badgeType: 'banana_double',
    check: { minSpritesWithPrefix: { prefix: 'Banana', count: 2 } },
  },
]

const g34BonusDefs = [
  {
    id: 'b1-coconut', title: 'Coconut Hazard', badge: '🥥 Hazard Hero', badgeType: 'banana_coconut',
    check: { sprites: ['Coconut'], variables: ['Lives'], opcodeValues: [{ opcode: 'data_changevariableby', value: -1 }] },
  },
  {
    id: 'b2-golden', title: 'Golden Banana', badge: '✨ Golden Touch', badgeType: 'banana_golden',
    check: { spriteOpcodes: { '*': ['operator_gt'] }, opcodeValues: [{ opcode: 'data_changevariableby', value: 5 }] },
  },
  {
    id: 'b3-faster', title: 'Faster Falls', badge: '⚡ Speed Demon', badgeType: 'banana_speed',
    check: { opcodeValues: [{ opcode: 'motion_changeyby', value: -16 }] },
  },
]

// ── Band bundles (same as the patch: steps, challenges, level defs) ─────────
const bands = {
  'g1-2': { steps: g12Levels, challenges: g12Challenges, levels: [...coreLevelDefs('g1-2'), ...g12BonusDefs] },
  'g3-4': { steps: g34Levels, challenges: g34Challenges, levels: [...coreLevelDefs('g3-4'), ...g34BonusDefs] },
}

// ── Week structure (mirrors seed-w9.mjs; coding day carries real content) ────
function daysFor(gradeBand) {
  return [
    { day: 1, subject: 'build',           theme: 'Week 10 Build',           type: 'illustrated-steps', stepCount: gradeBand === 'g3-4' ? 8 : 6 },
    { day: 2, subject: 'coding',          theme: 'Banana Catch!',           type: 'sandbox',           stepCount: 5, coding: true },
    { day: 3, subject: 'public_speaking', theme: 'Week 10 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: 'Week 10 Science',         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',       type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: 'Week 10 Math',            type: 'activity',          stepCount: 5 },
  ]
}

function codingMetadata(gradeBand) {
  const { steps, challenges, levels } = bands[gradeBand]
  return {
    language: 'scratch',
    challenge: 'Banana Catch!',
    tagline: 'Catch bananas, dodge nothing, beat the target — build your own catching game!',
    teacherOnly: false,
    steps,
    step_count: steps.length,
    challenges,
    levels,
    achievements: levels.map(({ badgeType, badge, id }) => ({
      badgeType, emoji: badge.split(' ')[0], label: badge.replace(/^[^ ]+ /, ''), levelId: id,
    })),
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
      ${d.coding ? 'Catch bananas with your monkey and be the first to the target!' : 'A fun ' + d.subject + ' activity'},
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

async function ensureWeek10(gradeBand) {
  const [existing] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${gradeBand} AND week_number = 10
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
      console.log(`↷ ${gradeBand}: Week 10 already exists with a coding item — nothing created (to update its content, run patch-w10-banana-levels.mjs).`)
      return existing.id
    }
    const codingDay = daysFor(gradeBand).find(d => d.subject === 'coding')
    await insertDayWithItem(existing.id, gradeBand, codingDay)
    console.log(`✓ ${gradeBand}: Week 10 existed without coding — added the coding day + Banana Catch item only.`)
    return existing.id
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES ('Week 10 — Banana Catch', ${gradeBand}, 10, 'Banana Catch', true)
    RETURNING id
  `
  for (const d of daysFor(gradeBand)) {
    await insertDayWithItem(week.id, gradeBand, d)
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }
  console.log(`✓ ${gradeBand}: created Week 10 curriculum.`)
  return week.id
}

const weekIds = {}
for (const gradeBand of ['g1-2', 'g3-4']) {
  weekIds[gradeBand] = await ensureWeek10(gradeBand)
}

// ── Assign Week 10 to every classroom that has Week 9 (+7 days) ──────────────
const w9Assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 9
`

if (w9Assignments.length === 0) {
  console.log('\nℹ️  No Week 9 classroom assignments found — Week 10 was created but not assigned to any classroom. Assign it from the app.')
}

let assigned = 0
for (const row of w9Assignments) {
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
  console.log(`  ✓ Assigned Week 10 (${row.grade_band}) starting ${weekStartDate}`)
}

console.log(`\n✅ Done — Week 10 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: refresh a G1-2 and a G3-4 student page and confirm the 5 Banana Catch levels appear, plus the bonus levels in the challenges section.')

await sql.end()
