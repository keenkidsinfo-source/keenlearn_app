/**
 * patch-coding-w6-tips.mjs
 * Adds `tips` arrays to each W6 Kart Smash! challenge in the DB.
 * Safe to re-run — just updates the metadata JSON for both G1-2 and G3-4.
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

const tips = {
  'c1-lives': [
    'Make the "Lives" variable first — go to VARIABLES and click "Make a Variable"',
    'Set Lives to 3 on the Kart\'s green flag script (not the Enemy\'s)',
    '"change Lives by -1" goes on the Enemy sprite, inside its forever loop',
    'Test it: let the enemy touch your kart — Lives should count down',
    'The Game Over check goes on the Kart: if Lives = 0 → say "Game Over!" → stop all',
  ],
  'c2-clones': [
    'First DELETE all the old Enemy code — start completely fresh!',
    '"Create clone of myself" makes a copy — do it 3 times on green flag to spawn 3 enemies',
    'Use "hide" on green flag then "show" inside the "when I start as a clone" stack',
    'Each clone needs its own starting position — use "go to random position"',
    'Put the "touching Kart?" check inside the clone\'s forever loop, not the main stack',
  ],
  'c3-chaser': [
    'Add a BRAND NEW sprite (search Bat or Ghost) — don\'t touch the existing Enemy',
    'Rename it "Chaser" so it\'s easy to find',
    '"point toward [Kart]" + "move 2 steps" in a forever loop = it hunts you!',
    'Start it in a corner so it\'s not on top of you: go to x: -150 y: 150',
    'If it\'s too fast, change "move 2 steps" to "move 1 step"',
  ],
  'c4-turbo': [
    'Click the Kart sprite and go inside its forever loop',
    'Add a new "if" block after the other arrow key blocks',
    '"move 15 steps" for turbo — way more than the normal 5!',
    'Add "wait 0.1 secs" so you don\'t teleport across the screen',
    'Bonus: add "say ⚡ Turbo! for 0.5 secs" so you know when it fires',
  ],
  'c5-twoplayer': [
    'Duplicate your Kart sprite, rename it "Kart2", and paint it a different color',
    'Player 2 uses W (up) A (left) D (right) — instead of arrow keys',
    'Make a "Score2" variable for Player 2\'s points',
    'Add a second Ball sprite ("Ball2") that fires from Kart2 when [f] is pressed',
    'Win condition: if Score = 5 → say "Player 1 Wins! 🏆" → stop all (same for Kart2)',
  ],
}

for (const gradeBand of ['g1-2', 'g3-4']) {
  const [item] = await sql`
    SELECT ci.id, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
    JOIN curriculum c          ON c.id  = cd.curriculum_id
    WHERE ci.subject    = 'coding'
      AND ci.grade_band = ${gradeBand}
      AND c.week_number = 6
      AND c.grade_band  = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W6 coding — run patch-coding-w6.mjs first`)
    continue
  }

  const meta = item.metadata
  const updatedChallenges = (meta.challenges ?? []).map(c => ({
    ...c,
    tips: tips[c.id] ?? [],
  }))

  await sql`
    UPDATE content_items
    SET metadata = ${JSON.stringify({ ...meta, challenges: updatedChallenges })}
    WHERE id = ${item.id}
  `

  console.log(`✅ ${gradeBand} W6: added tips to ${updatedChallenges.length} challenges`)
}

await sql.end()
console.log('\n✅ Done — tips added to all W6 Kart Smash! challenges.')
