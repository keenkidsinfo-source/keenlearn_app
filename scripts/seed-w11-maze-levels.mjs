/**
 * seed-w11-maze-levels.mjs
 * Week 11 "Key Quest" — LEVEL-BASED maze lesson (owners' decision, Nov 5, 2026).
 *
 * WHY THIS FILE EXISTS: patch-w11-maze-levels.mjs reports "Not found" when
 * the Week 11 lesson was never seeded, so there is no Week 11 coding record
 * for the patch to update. This script creates the Week 11 structure,
 * following the proven seed-w10-banana-levels.mjs pattern exactly:
 *   - curriculum row per band ("Week 11 — Key Quest", week_number 11)
 *   - all 6 week days (build Mon, CODING Tue, public speaking Wed, science
 *     Thu, free build Fri, math Thu — same layout as Weeks 9-10, kept
 *     deliberately, including its two day-4 entries, science + math)
 *   - the coding day carries the REAL Key Quest levels content immediately
 *   - other days are placeholders the teachers fill from the app, exactly
 *     as Weeks 9-10's were
 *   - Week 11 is assigned to every classroom that has Week 10, one week
 *     after their Week 10 start (Week 10 starts 2026-11-02, so Week 11
 *     starts 2026-11-09 and the coding session is Tue Nov 10)
 *
 * SAFETY (same as seed-w10-banana-levels.mjs):
 *   - If Week 11 already exists WITH a coding item → does nothing for that
 *     band. (To update content on an existing Week 11 record, re-run
 *     patch-w11-maze-levels.mjs instead — that is the content-update path.)
 *   - If Week 11 exists WITHOUT a coding item → adds only the coding day
 *     + item.
 *   - Never deletes or overwrites existing curriculum, days, or items.
 *   - Classrooms already assigned Week 11 are skipped (plus ON CONFLICT
 *     DO NOTHING on the classroom/week unique constraint).
 *   - Safe to re-run: a second run finds Week 11 with coding and skips.
 *
 * The level step strings, challenges, level definitions, and badge lists
 * below are byte-identical to patch-w11-maze-levels.mjs (this file was
 * copied from it, then the apply section replaced). If the levels content
 * ever changes, update the content via the patch after seeding, since the
 * patch is the content-update path.
 *
 * Run from the repo root:  node scripts/seed-w11-maze-levels.mjs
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
`LEVEL 1 — Move! 🧭
Teacher shows: load the starter — the maze, player, key, door, and goal are already there; your job is the CODE. Click Player. Green flag → go to x -190, y 130 → show. Then forever → if right arrow → change x by 5; if left arrow → change x by -5; if up arrow → change y by 5; if down arrow → change y by -5.
Demo: tap the arrows, the player takes small steps. Why small steps? The walls are 16 thick and we move 5 at a time — we can never jump through a wall. Mouse control would teleport straight through the walls, so this game is arrows only.
DONE when: your player moves with the arrows in small steps and starts at the top-left entrance on every green flag. Level 2 opens by itself once this works!`,

`LEVEL 2 — Walls! 🧱
Teacher shows: inside the forever, AFTER the arrow ifs: if touching Maze → go to (-190, 130) → say "Ouch!" for 1 sec.
Demo: drive into a wall on purpose — bump, back to start. The rule is touching MAZE — the whole maze is one sprite, so one check covers every wall. Never check a color — the corridors are see-through, so color checks fail.
DONE when: driving into any wall sends you back to the start with "Ouch!". Level 3 opens by itself once this works!`,

`LEVEL 3 — Key! 🔑
Teacher shows: make a variable called hasKey (for all sprites). On Player's flag stack, add: set hasKey to 0. On Key: green flag → show; forever → if touching Player → set hasKey to 1 → hide.
Demo: touch the key, it vanishes — and hasKey (watch the monitor) flips 0 → 1. Score counts points. hasKey remembers a FACT: 0 means no key, 1 means got it. That is called STATE — the game remembers something that happened. Click the flag again and hasKey goes back to 0.
DONE when: touching the key hides it and hasKey becomes 1; clicking the flag resets it to 0. Level 4 opens by itself once this works!`,

`LEVEL 4 — Door! 🚪
Teacher shows: On Door: green flag → show; forever → if <touching Player AND hasKey = 1> → say "Open!" for 1 sec → hide. On Player, inside the forever AFTER the wall check: if <touching Door AND hasKey = 0> → go to (-190, 130) → say "You need the key!" for 1 sec.
Demo BOTH ways: bump the door without the key — back to start; with the key, the door says "Open!" and vanishes. Two things must be true at once — that is AND. Touching the door AND having the key.
Watch out: to reach the door, come down to the door's height FIRST (left of the door frame), then slide right through the doorway — descending straight above the door bumps the frame.
DONE when: the door without the key sends you back, and with the key it opens and lets you through. Level 5 opens by itself once this works!`,

`LEVEL 5 — Win! / Next Maze 🏆
Teacher shows: On Player, inside the forever AFTER the door check: if touching Goal → say "YOU WIN!" for 2 secs → switch backdrop to "Maze 2" → broadcast "next maze" and wait → stop all. On Key: when I receive "next maze" → show. On Door: when I receive "next maze" → show. On Maze: when I receive "next maze" → switch costume to "Maze 2".
Demo: win Maze 1 — the backdrop changes, a new maze appears, key and door are back. Click the flag to play Maze 2. The broadcast is a message — one block shouts "next maze" and every sprite that is listening does its job. And the costume switch must name Maze 2 exactly — "next costume" would wrap back to Maze 1.
DONE when: touching the goal says YOU WIN!, the backdrop switches to Maze 2, and the key and door come back. You finished the game — now play Maze 2, then ask the teacher for a bonus level!`,
]

// ── G3-4 core levels: goal + sparser hints (kids figure out the blocks) ──────
const g34Levels = [
`LEVEL 1 — Move! 🧭
GOAL: Drive the player with the arrow keys. Small steps only.
HINT: The player must move a few steps at a time when you press an arrow — and it has to keep checking the keys all the time. When the green flag is clicked, the player must start at the maze entrance every time. Look at where the player is sitting right now — those are the numbers to start from. Mouse control would teleport through the walls, so this game is arrows only.
DONE when: your player moves with the arrows in small steps and starts at the entrance on every green flag. Level 2 opens by itself once this works!`,

`LEVEL 2 — Walls! 🧱
GOAL: If you touch a wall, go back to the start.
HINT: One check must cover every wall at once — the maze is a single sprite, so what do you check for touching? When it happens, the player must go back to the very start and let you know it hurt.
DONE when: driving into any wall sends you back to the start with "Ouch!". Level 3 opens by itself once this works!`,

`LEVEL 3 — Key! 🔑
GOAL: Collect the key. The game must remember you have it.
HINT: You need a new counter that is not a score — it only ever holds 0 or 1. When the player touches the key, that counter must change and the key must disappear. The counter starts at 0 every time you click the green flag.
DONE when: touching the key hides it and the counter becomes 1; the flag resets it to 0. Level 4 opens by itself once this works!`,

`LEVEL 4 — Door! 🚪
GOAL: The door stays shut without the key — and opens with it.
HINT: The door needs to check two things at the same time: is the player touching it, and does the player have the key? Without the key, touching the door must send the player back to the start. With the key, the door must open and get out of the way. Tip: come down to the door's height first, left of the frame, then slide right through the doorway.
DONE when: the door without the key sends you back, and with the key it opens and lets you through. Level 5 opens by itself once this works!`,

`LEVEL 5 — Win! / Next Maze 🏆
GOAL: Reach the goal to win — then the next maze opens.
HINT: When you touch the goal, the game must celebrate, then change the whole scene to the second maze. One message must tell the key, the door, and the maze itself to get ready again — what block sends a message every sprite can hear? The maze must change to the second maze, not back to the first.
DONE when: touching the goal says YOU WIN!, the backdrop switches to Maze 2, and the key and door come back. You finished the game — now play Maze 2, then ask the teacher for a bonus level!`,
]

// ── Bonus levels as challenges ───────────────────────────────────────────────
const g12Challenges = [
  {
    id: 'b1-timer',
    title: '⏱️ Bonus 1 — Timer Race!',
    hint: 'Beat the maze before the clock runs out.',
    blocks: [
      'Make a variable called Timer.',
      'On Player, a SECOND flag stack: green flag → set Timer to 60 → repeat until Timer = 0 → wait 1 sec → change Timer by -1 → say "Time\'s up!" for 2 secs → stop all.',
      'Winning stops the clock — the win\'s stop-all kills the timer thread. That is correct, not a bug.',
    ],
  },
  {
    id: 'b2-maze',
    title: '🎨 Bonus 2 — Design Your Own Maze!',
    hint: 'Paint your own maze — then play it.',
    blocks: [
      'Duplicate the Maze costume and paint new walls on the copy.',
      'Fair-maze rules: walls thicker than one step (5), corridors wider than the player (40), and the goal room must have exactly one doorway with the door in it.',
      'The teacher plays your maze through to check it is solvable.',
    ],
  },
]

const g34Challenges = [
  {
    id: 'b1-guard',
    title: '🛡️ Bonus 1 — Guard!',
    hint: 'A guard patrols below the door — don\'t get caught slipping down to it.',
    blocks: [
      'Paint a Guard sprite.',
      'On Guard: green flag → show → go to (100, -90) → forever → glide 2 secs to (100, -130) → glide 2 secs to (100, -90).',
      'On Player, after the wall check: if touching Guard → go to (-190, 130) → say "Caught!" for 1 sec.',
      'The walk across the bottom is safe from the guard — it only threatens the slip down to the door. Wait for it to drop low, then go.',
      'Do NOT put the guard in the middle corridor — the maze becomes unwinnable there (playtested: the player gets caught in every timing phase).',
    ],
  },
  {
    id: 'b2-timer',
    title: '⏱️ Bonus 2 — Timer Race!',
    hint: 'Beat the maze before the clock runs out.',
    blocks: [
      'Make a variable called Timer.',
      'On Player, a SECOND flag stack: green flag → set Timer to 60 → repeat until Timer = 0 → wait 1 sec → change Timer by -1 → say "Time\'s up!" for 2 secs → stop all.',
      'Winning stops the clock — the win\'s stop-all kills the timer thread. That is correct, not a bug.',
    ],
  },
  {
    id: 'b3-maze',
    title: '🎨 Bonus 3 — Design Your Own Maze!',
    hint: 'Paint your own maze — then play it.',
    blocks: [
      'Duplicate the Maze costume and paint new walls on the copy.',
      'Fair-maze rules: walls thicker than one step (5), corridors wider than the player (40), and the goal room must have exactly one doorway with the door in it.',
      'The teacher plays your maze through to check it is solvable.',
    ],
  },
]

// ── Machine-readable level definitions (for the future auto-unlock feature) ──
const coreLevelDefs = [
  {
    id: 'l1-move', title: 'Move', badge: '🧭 Path Finder', badgeType: 'maze_pathfinder',
    check: { spriteOpcodes: { Player: ['sensing_keypressed', 'motion_changexby', 'motion_changeyby'] },
             opcodeValues: [{ opcode: 'motion_gotoxy', value: -190 }] },
  },
  {
    id: 'l2-walls', title: 'Walls', badge: '🧱 Wall Dodger', badgeType: 'maze_walldodger',
    check: { spriteOpcodes: { Player: ['sensing_touchingobject', 'motion_gotoxy'] } },
  },
  {
    id: 'l3-key', title: 'Key', badge: '🔑 Key Keeper', badgeType: 'maze_keykeeper',
    check: { sprites: ['Key'], variables: ['hasKey'],
             spriteOpcodes: { Key: ['sensing_touchingobject', 'data_setvariableto'] } },
  },
  {
    id: 'l4-door', title: 'Door', badge: '🚪 Door Opener', badgeType: 'maze_dooropener',
    check: { sprites: ['Door'], variables: ['hasKey'],
             spriteOpcodes: { Door: ['operator_and', 'sensing_touchingobject'] },
             opcodeValues: [{ opcode: 'operator_equals', value: 1 }] },
  },
  {
    id: 'l5-win', title: 'Win', badge: '🏆 Maze Master', badgeType: 'maze_master',
    check: { spriteOpcodes: {
        Player: ['sensing_touchingobject', 'looks_sayforsecs', 'looks_switchbackdropto', 'event_broadcastandwait'],
        Maze: ['event_whenbroadcastreceived', 'looks_switchcostumeto'] } },
  },
]

const g12BonusDefs = [
  {
    id: 'b1-timer', title: 'Timer Race', badge: '⏱️ Beat the Clock', badgeType: 'maze_clock',
    check: { variables: ['Timer'], opcodeValues: [{ opcode: 'data_changevariableby', value: -1 }] },
  },
  {
    id: 'b2-maze', title: 'Design Your Own Maze', badge: '🎨 Maze Maker', badgeType: 'maze_maker',
    check: { sprites: ['Maze'] },
  },
]

const g34BonusDefs = [
  {
    id: 'b1-guard', title: 'Guard', badge: '🛡️ Guard Dodger', badgeType: 'maze_guard',
    check: { sprites: ['Guard'], spriteOpcodes: { Guard: ['motion_glidesecstoxy', 'control_forever'] } },
  },
  {
    id: 'b2-timer', title: 'Timer Race', badge: '⏱️ Beat the Clock', badgeType: 'maze_clock',
    check: { variables: ['Timer'], opcodeValues: [{ opcode: 'data_changevariableby', value: -1 }] },
  },
  {
    id: 'b3-maze', title: 'Design Your Own Maze', badge: '🎨 Maze Maker', badgeType: 'maze_maker',
    check: { sprites: ['Maze'] },
  },
]

// ── Band bundles (same as the patch: steps, challenges, level defs) ─────────
const bands = {
  'g1-2': { steps: g12Levels, challenges: g12Challenges, levels: [...coreLevelDefs, ...g12BonusDefs] },
  'g3-4': { steps: g34Levels, challenges: g34Challenges, levels: [...coreLevelDefs, ...g34BonusDefs] },
}

// ── Week structure (mirrors seed-w10-banana-levels.mjs; coding day carries real content) ────
function daysFor(gradeBand) {
  return [
    { day: 1, subject: 'build',           theme: 'Week 11 Build',           type: 'illustrated-steps', stepCount: gradeBand === 'g3-4' ? 8 : 6 },
    { day: 2, subject: 'coding',          theme: 'Key Quest!',              type: 'sandbox',           stepCount: 5, coding: true },
    { day: 3, subject: 'public_speaking', theme: 'Week 11 Public Speaking', type: 'illustrated-steps', stepCount: 4 },
    { day: 4, subject: 'science',         theme: 'Week 11 Science',         type: 'illustrated-steps', stepCount: 4 },
    { day: 5, subject: 'free_build',      theme: 'Free Build Friday',       type: 'illustrated-steps', stepCount: 3 },
    { day: 4, subject: 'math',            theme: 'Week 11 Math',            type: 'activity',          stepCount: 5 },
  ]
}

function codingMetadata(gradeBand) {
  const { steps, challenges, levels } = bands[gradeBand]
  return {
    language: 'scratch',
    challenge: 'Key Quest!',
    tagline: 'Find the key, open the door, beat the maze — and remember what the game remembers!',
    teacherOnly: false,
    starterUrl: gradeBand === 'g1-2'
      ? '/scratch-starters/Maze_Key_Quest_Starter_G12.sb3'
      : '/scratch-starters/Maze_Key_Quest_Starter_G34.sb3',
    noStarterFallback: true,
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
      ${d.coding ? 'Find the key, open the door, and beat the maze — the game remembers what you collect!' : 'A fun ' + d.subject + ' activity'},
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

async function ensureWeek11(gradeBand) {
  const [existing] = await sql`
    SELECT id FROM curriculum
    WHERE grade_band = ${gradeBand} AND week_number = 11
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
      console.log(`↷ ${gradeBand}: Week 11 already exists with a coding item — nothing created (to update its content, run patch-w11-maze-levels.mjs).`)
      return existing.id
    }
    const codingDay = daysFor(gradeBand).find(d => d.subject === 'coding')
    await insertDayWithItem(existing.id, gradeBand, codingDay)
    console.log(`✓ ${gradeBand}: Week 11 existed without coding — added the coding day + Key Quest item only.`)
    return existing.id
  }

  const [week] = await sql`
    INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
    VALUES ('Week 11 — Key Quest', ${gradeBand}, 11, 'Key Quest', true)
    RETURNING id
  `
  for (const d of daysFor(gradeBand)) {
    await insertDayWithItem(week.id, gradeBand, d)
    console.log(`  ✓ ${d.subject}: ${d.theme}`)
  }
  console.log(`✓ ${gradeBand}: created Week 11 curriculum.`)
  return week.id
}

const weekIds = {}
for (const gradeBand of ['g1-2', 'g3-4']) {
  weekIds[gradeBand] = await ensureWeek11(gradeBand)
}

// ── Assign Week 11 to every classroom that has Week 10 (+7 days) ──────────────
const w10Assignments = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 10
`

if (w10Assignments.length === 0) {
  console.log('\nℹ️  No Week 10 classroom assignments found — Week 11 was created but not assigned to any classroom. Assign it from the app.')
}

let assigned = 0
for (const row of w10Assignments) {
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
  console.log(`  ✓ Assigned Week 11 (${row.grade_band}) starting ${weekStartDate}`)
}

console.log(`\n✅ Done — Week 11 ready (${assigned} new classroom assignment(s)).`)
console.log('   Next: refresh a G1-2 and a G3-4 student page and confirm the 5 Key Quest levels appear, plus the bonus levels in the challenges section.')

await sql.end()
