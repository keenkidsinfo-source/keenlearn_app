/**
 * patch-w9-g12-challenges.mjs — REVISED Oct 27, 2026 (supersedes the append
 * version sent minutes earlier; use THIS file, discard that one).
 *
 * G1-2 Week 9 "Soccer Striker" gets EXACTLY TWO challenges — nothing else:
 *   Challenge 1 — Add Scoring! (the trimmed-out Steps 20–22: Score variable,
 *         goal detection, ball-only reset, first-to-3 win check)
 *   Challenge 2 — Add a Goalie! (the G3-4 goalie steps, retuned: 2.5-sec
 *         glides to y ±80, size 70%, ball-only save)
 *
 * Owners' decision, Oct 27, 2026: the seeded 4 challenges (Speed Boots,
 * Two-Player Match, Slippery Ball, Golden Goal) are REMOVED for G1-2 —
 * kids will not have time to finish all of them on top of the core list.
 * This script REPLACES metadata.challenges for G1-2 with the 2 above,
 * whatever is there now (4 originals, or 6 if the append version ran first).
 *
 * G3-4 is NOT touched. Steps, step_count, teacherOnly, tagline and language
 * are NOT touched — only metadata.challenges. Safe to re-run: a second run
 * finds the same 2 already in place and changes nothing.
 * Run in any order relative to patch-w9-g12-kickonly.mjs — the two scripts
 * touch different fields of the same row and do not clobber each other.
 *
 * Run from the repo root:  node scripts/patch-w9-g12-challenges.mjs
 * Then check the teacher dashboard: G1-2 Week 9 should list exactly 2 challenges.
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

// Challenge shape matches the Week 9 seed: { id, title, hint, blocks[] }.
// These are the ONLY two challenges G1-2 keeps.
const onlyChallenges = [
  {
    id: 'c1-scoring',
    title: '🎉 Challenge 1 — Add Scoring!',
    hint: 'You can kick the ball into the goal — now make it COUNT! Add a Score that goes up by 1 every goal. First to 3 wins!',
    blocks: [
      'VARIABLES → "Make a Variable" → "Score" → OK.',
      'Click Ball → on the green-flag stack add: VARIABLES ▸ "set Score to 0"',
      'In Ball\'s forever loop, add a SECOND "if < > then" below the dribble if:',
      '  Hexagon: SENSING ▸ "touching [Goal]?"',
      '  Inside: VARIABLES ▸ "change Score by 1" → LOOKS ▸ "say [GOAL! ⚽] for 1 secs"',
      '  Still inside the same goal if: MOTION ▸ "go to x: 0  y: 0"  (Ball jumps back to center — Player stays put!)',
      '  Then add the win check inside the goal if: CONTROL ▸ "if <(Score) = [3]> then"',
      '  Inside it: LOOKS ▸ "say [GOAL! YOU WIN! 🏆] for 2 secs" → CONTROL ▸ "stop [all]"',
      '✅ Score twice — Score shows 2 and the ball jumps back to center both times! First to 3 wins!',
    ],
  },
  {
    id: 'c2-goalie',
    title: '🧤 Challenge 2 — Add a Goalie!',
    hint: 'The goal is too easy now? Add a keeper who patrols in front of it and SAVES your shots!',
    blocks: [
      'Add a Goalie sprite → put it in front of the goal: go to x: 195  y: 0.',
      'LOOKS ▸ "set size to 70 %" — a smaller goalie leaves gaps to shoot through!',
      'Click Goalie: EVENTS ▸ "when 🚩 clicked" → CONTROL ▸ "forever"',
      '  Inside: MOTION ▸ "glide 2.5 secs to x: 195  y: 80"',
      '          MOTION ▸ "glide 2.5 secs to x: 195  y: -80"',
      '  (The wide, slow patrol leaves the middle open part of each trip — shoot when the goalie is far from your lane!)',
      'Click Ball → in the forever loop add a THIRD "if < > then":',
      '  Hexagon: SENSING ▸ "touching [Goalie]?"',
      '  Inside: LOOKS ▸ "say [Saved! 🧤] for 1 secs" → MOTION ▸ "go to x: 0  y: 0"',
      '  (Same ball reset as a goal — but NO point! The Player stays put either way.)',
    ],
  },
]

const [item] = await sql`
  SELECT ci.id, ci.title, ci.metadata
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
  JOIN curriculum c          ON c.id  = cd.curriculum_id
  WHERE ci.subject    = 'coding'
    AND ci.grade_band = 'g1-2'
    AND c.week_number = 9
    AND c.grade_band  = 'g1-2'
  LIMIT 1
`

if (!item) {
  console.warn('⚠️  Not found: g1-2 W9 coding')
} else {
  const meta = typeof item.metadata === 'string'
    ? JSON.parse(item.metadata)
    : (item.metadata ?? {})

  const before = Array.isArray(meta.challenges) ? meta.challenges : []
  const removed = before
    .filter(c => !onlyChallenges.some(nc => nc.id === c?.id))
    .map(c => c?.title ?? c?.id)

  // REPLACE — G1-2 keeps exactly these two, whatever was there before.
  meta.challenges = onlyChallenges

  await sql`
    UPDATE content_items
    SET metadata = ${JSON.stringify(meta)}
    WHERE id = ${item.id}
  `

  console.log(`✅ g1-2 W9 "${item.title}" — challenges: ${before.length} → ${meta.challenges.length}`)
  if (removed.length) console.log(`   Removed: ${removed.join(' | ')}`)
  console.log(`   Now: ${meta.challenges.map(c => c.title).join(' | ')}`)
  console.log('   Steps untouched:', meta.step_count, '| teacherOnly untouched:', meta.teacherOnly)
}

await sql.end()
console.log('\n✅ Done — check the teacher dashboard: G1-2 Week 9 should now list exactly 2 challenges.')
