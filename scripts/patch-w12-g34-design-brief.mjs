/**
 * patch-w12-g34-design-brief.mjs
 * Week 12 "Thanksgiving Feast" — fix the G3-4 steps in the database.
 *
 * WHY THIS FILE EXISTS: the owners ran the FIRST Week 12 seed
 * (18,252 bytes, with the old 8 goal-chunks / must-have + stretch spec
 * for G3-4) BEFORE the corrected seed (16,741 bytes) was sent. The
 * corrected seed's safety rule says: if Week 12 already exists WITH a
 * coding item, do nothing — so it no-opped, and the app kept the OLD
 * G3-4 instructions (8 goal-chunks with a must-have checklist and a
 * stretch menu). The starter file is now fixed (backdrop-only, 960
 * bytes), but the instructions on the G3-4 student page are still the
 * old ones. This patch replaces ONLY those instructions.
 *
 * WHAT IT DOES — G3-4 Week 12 coding item ONLY:
 *   - meta.steps: the 4 open DESIGN chunks (identical to the corrected
 *     seed's g34Steps — "Your game idea", "Draw your own sprites",
 *     "Build it from your sketch", "Make it fun"). No must-haves, no
 *     stretch menu, no prescribed mechanics.
 *   - meta.step_count = 4
 *   - meta.tagline: 'Thanksgiving Feast — design your own game, with
 *     your own sprites!' (band-aware; the old shared "Catch the falling
 *     food…" tagline prescribed the catch mechanic, so it goes too)
 *   - description column: 'A Thanksgiving Feast game — design it
 *     yourself, with your own sprites, then play it!'
 *   - meta.levels = [], meta.challenges = [] (design week: nothing to
 *     auto-unlock), and any meta.achievements field is removed.
 *   - meta.starterUrl stays the G3-4 backdrop-only starter; teacherOnly
 *     stays false (the brief IS student-facing).
 *
 * WHAT IT DOES NOT DO:
 *   - Does NOT touch G1-2 (its 11 demo actions are correct and stay).
 *   - Does NOT create or delete any curriculum, day, or item.
 *   - Does NOT touch student projects or saved work.
 *
 * SAFE TO RE-RUN: if the G3-4 steps are already the 4 DESIGN chunks,
 * it prints "already correct" and changes nothing.
 *
 * If the Week 12 G3-4 coding item is NOT found, this script warns and
 * exits — that means Week 12 was never seeded, and the seed script is
 * needed instead of this patch.
 *
 * Run from the repo root:  node scripts/patch-w12-g34-design-brief.mjs
 * Then refresh a G3-4 student page and confirm the 4 DESIGN chunks
 * appear (and G1-2 still shows its 11 demo actions).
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

// ── G3-4 design brief: OPEN — only the theme (4 chunks, ceiling 25) ───────
// Identical to the corrected seed-w12-thanksgiving-feast.mjs g34Steps.
// G3-4 gets ONLY the theme (Thanksgiving Feast). They come up with their
// own sprites and design their own game. No must-haves, no stretch menu,
// no prescribed mechanics — no arrows, no clones, no catch, no set win.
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

const g34Tagline = 'Thanksgiving Feast — design your own game, with your own sprites!'
const g34Description = 'A Thanksgiving Feast game — design it yourself, with your own sprites, then play it!'

// ── Find the Week 12 G3-4 coding item (same JOIN pattern as the W11 patch) ──
const [item] = await sql`
  SELECT ci.id, ci.title, ci.description, ci.step_count, ci.metadata
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
  JOIN curriculum c          ON c.id  = cd.curriculum_id
  WHERE ci.subject    = 'coding'
    AND ci.grade_band = 'g3-4'
    AND c.week_number = 12
    AND c.grade_band  = 'g3-4'
  LIMIT 1
`

if (!item) {
  console.warn('⚠️  Not found: G3-4 Week 12 coding item — Week 12 was never seeded for G3-4; run seed-w12-thanksgiving-feast.mjs instead of this patch.')
  await sql.end()
  process.exit(0)
}

const meta = typeof item.metadata === 'string'
  ? JSON.parse(item.metadata)
  : (item.metadata ?? {})

// Idempotence: if the steps are already the 4 DESIGN chunks, change nothing.
const currentSteps = Array.isArray(meta.steps) ? meta.steps : []
const alreadyCorrect =
  currentSteps.length === 4 &&
  typeof currentSteps[0] === 'string' &&
  currentSteps[0].startsWith('DESIGN 1') &&
  meta.tagline === g34Tagline

if (alreadyCorrect) {
  console.log(`✓ G3-4 Week 12 "${item.title}" is already correct — 4 DESIGN chunks, band-aware tagline. Nothing changed.`)
  await sql.end()
  process.exit(0)
}

const beforeCount = currentSteps.length
const beforeTagline = meta.tagline ?? '(none)'

meta.steps = g34Steps
meta.step_count = g34Steps.length
meta.tagline = g34Tagline
meta.challenge = 'Thanksgiving Feast!'
meta.teacherOnly = false
// Design week: nothing to auto-unlock. Levels and challenges stay empty,
// and there is NO achievements field.
meta.levels = []
meta.challenges = []
if ('achievements' in meta) delete meta.achievements
// Starter stays the G3-4 backdrop-only starter.
meta.starterUrl = '/scratch-starters/Thanksgiving_Feast_Starter_G34.sb3'
meta.noStarterFallback = true

await sql`
  UPDATE content_items
  SET step_count  = ${g34Steps.length},
      description = ${g34Description},
      metadata    = ${JSON.stringify(meta)}
  WHERE id = ${item.id}
`

console.log(`✅ G3-4 Week 12 "${item.title}" patched:`)
console.log(`   steps: ${beforeCount} → ${g34Steps.length} (4 DESIGN chunks, no must-haves / no stretch menu)`)
console.log(`   tagline: "${beforeTagline}" → "${g34Tagline}"`)
console.log(`   levels: [] challenges: [] achievements: removed (design week — no auto-unlock)`)
console.log(`   G1-2 was NOT touched.`)

await sql.end()
console.log('\n✅ Done — refresh a G3-4 student page and confirm the 4 DESIGN chunks appear (and G1-2 still shows its 11 demo actions).')
