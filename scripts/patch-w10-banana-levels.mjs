/**
 * patch-w10-banana-levels.mjs
 * Week 10 "Banana Catch" — LEVEL-BASED lesson (owners' decision, Oct 31, 2026).
 *
 * Replaces the earlier micro-steps plan (patch-w10-banana.mjs was never
 * downloaded and no copy exists anywhere — this file is built fresh from
 * Banana_Catch_Levels_Design.md, which carries the playtested mechanics:
 * core VM playtest 13/13 G1-2, 14/14 G3-4, plus the Oct 30 Golden Banana
 * greater-than fix: win check is if (Score) > 9 / > 19, NEVER equals).
 *
 * What it writes, per grade band, on the existing Week 10 coding record:
 *   - meta.steps: the 5 CORE LEVELS, one level per step. Tuesday's lesson
 *     runs on these in the CURRENT app (teacher unlocks the next level
 *     after playing a kid's game and seeing the level work).
 *       G1-2 steps = teacher-demo scripts (teacher shows, kids copy).
 *       G3-4 steps = goal + hints (kids figure out the blocks themselves).
 *   - meta.step_count = 5, meta.teacherOnly = false (steps ARE student-facing).
 *   - meta.challenges: the BONUS LEVELS (G1-2: 2, G3-4: 3) in the existing
 *     {id, title, hint, blocks[]} challenge shape. This REPLACES any
 *     challenges currently on the Week 10 record — bonus levels ARE the
 *     challenges for Week 10.
 *   - meta.levels: machine-readable level definitions for the FUTURE
 *     auto-unlock feature (no app change needed to the content when it
 *     lands). Check schema, per level:
 *       sprites: sprite names that must exist
 *       variables: variable names that must exist (Score lives on stage)
 *       spriteOpcodes: { SpriteName: [opcodes that sprite must have] }
 *         ('*' = any sprite)
 *       opcodeValues: [{ opcode, value }] — a block with that exact input
 *       minSpritesWithPrefix: { prefix, count } — e.g. duplicated Banana
 *   - meta.achievements: badge list for the future achievements feature
 *     ({badgeType, emoji, label, levelId}).
 *   Tagline and language are left untouched.
 *
 * If a band's Week 10 coding record is NOT found, this script warns and
 * moves on — that means the Week 10 lesson was never seeded, and a seed
 * script is needed instead of this patch. It does NOT create records.
 *
 * Safe to re-run: every run replaces steps/challenges/levels/achievements
 * wholesale with the same values.
 *
 * Run from the repo root:  node scripts/patch-w10-banana-levels.mjs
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
Teacher shows: delete the Cat. Pick a jungle backdrop from the library (if there's no jungle one, paint blue sky on top and green ground at the bottom instead). Add Monkey and Banana from the sprite library. Make a variable called Score.
Your turn: copy what the teacher shows.
DONE when: you see a jungle scene, Monkey, Banana, and Score at 0. Show the teacher, and they unlock Level 2!`,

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

// ── G3-4 core levels: goal + sparser hints (kids figure out the blocks) ──────
const g34Levels = [
`LEVEL 1 — Set the Scene! 🎨
GOAL: Build the jungle — jungle backdrop, Monkey, Banana, and a Score counter.
HINT: Pick the backdrop from the library. Only paint one if you can't find a jungle backdrop. You need to make a Score counter.
DONE when: jungle scene, Monkey, Banana, and Score at 0 are all on screen. Show the teacher to unlock Level 2!`,

`LEVEL 2 — Monkey Moves! 🐵
GOAL: Drive the monkey with the arrow keys — and keep it on stage.
HINT: The monkey must move in small steps when you press the arrows, and it must stay on the screen. It has to keep checking the keys all the time — what block keeps things running again and again? When the green flag is clicked, everything should start fresh.
DONE when: your monkey moves with the arrows and stays on stage at both edges. Show the teacher to unlock Level 3!`,

`LEVEL 3 — Banana Falls! 🌧️
GOAL: Banana drops from a random top spot, falls, and restarts at the top when it hits the bottom.
HINT: Each banana starts at the top in a new random spot, then falls 12 steps at a time. When it reaches the bottom, it should start again at the top — with no point. If a missed banana never comes back, check how you are testing how low it is.
DONE when: bananas fall from random tops and a miss restarts at the top with no point. Show the teacher to unlock Level 4!`,

`LEVEL 4 — Catch = Point! 🎯
GOAL: When the banana touches the monkey: +1 point, new banana at the top.
HINT: When a catch happens, two things must happen: the score goes up by 1, and a new banana starts at the top. Think about where you check for a touch — if you check in the wrong place, catches will not score.
DONE when: each catch scores exactly 1, no double-counting. Show the teacher to unlock Level 5!`,

`LEVEL 5 — Win! 🏆
GOAL: First to 20 wins — immediately on the winning catch — then everything stops.
HINT: The win must happen right when you catch the 20th banana — not later. When you win, the game says YOU WIN! and everything stops.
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
    hint: 'A golden banana worth 5 points. But watch out: if you have 17 points and catch one, you jump to 22 — past 20! How do you make sure you still win?',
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

// ── Apply per grade band ──────────────────────────────────────────────────────
const bands = {
  'g1-2': { steps: g12Levels, challenges: g12Challenges, levels: [...coreLevelDefs('g1-2'), ...g12BonusDefs] },
  'g3-4': { steps: g34Levels, challenges: g34Challenges, levels: [...coreLevelDefs('g3-4'), ...g34BonusDefs] },
}

for (const gradeBand of ['g1-2', 'g3-4']) {
  const { steps, challenges, levels } = bands[gradeBand]
  const [item] = await sql`
    SELECT ci.id, ci.title, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
    JOIN curriculum c          ON c.id  = cd.curriculum_id
    WHERE ci.subject    = 'coding'
      AND ci.grade_band = ${gradeBand}
      AND c.week_number = 10
      AND c.grade_band  = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W10 coding — the Week 10 lesson was never seeded; a seed script is needed instead of this patch.`)
    continue
  }

  const meta = typeof item.metadata === 'string'
    ? JSON.parse(item.metadata)
    : (item.metadata ?? {})

  const before = meta.teacherOnly
  const beforeChallenges = meta.challenges?.length ?? 0
  meta.steps = steps
  meta.step_count = steps.length
  // Explicit visibility choice: levels ARE student-facing for Week 10.
  meta.teacherOnly = false
  // Bonus levels REPLACE any challenges currently on the Week 10 record.
  meta.challenges = challenges
  // Machine-readable definitions for the future auto-unlock + achievements.
  meta.levels = levels
  meta.achievements = levels.map(({ badgeType, badge, id }) => ({
    badgeType, emoji: badge.split(' ')[0], label: badge.replace(/^[^ ]+ /, ''), levelId: id,
  }))

  await sql`
    UPDATE content_items
    SET step_count = ${steps.length},
        metadata   = ${JSON.stringify(meta)}
    WHERE id = ${item.id}
  `

  console.log(`✅ ${gradeBand} W10 "${item.title}" — ${steps.length} levels, teacherOnly: ${before} → false, challenges: ${beforeChallenges} → ${challenges.length}, level defs: ${levels.length}`)
}

await sql.end()
console.log('\n✅ Done — refresh a G1-2 and a G3-4 student page and confirm the 5 levels appear, plus the bonus levels in the challenges section.')
