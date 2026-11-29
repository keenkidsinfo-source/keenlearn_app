// Targeted fix: update ONLY the Curtner-linked "Turkey Launch Catapult"
// item (8910fae2) by its exact ID — no marker/title matching, so it cannot
// miss and cannot touch the Mattos/Sinnott Candy Catapult. The Curtner
// build day links to 8910fae2, so that one MUST be fixed.
// Run from the repo root:
//   node scripts/fix-catapult-by-id.mjs
// Then refresh the build-steps screen in the app.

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

// ONLY the Curtner-linked item (from the diagnostic, the Curtner build day
// links to 8910fae2). Do NOT touch 546df72c (may be Mattos/Sinnott) and
// NEVER the Candy Catapult (9b833c26) — that is the Mattos/Sinnott catapult.
const TARGET_IDS = [
  '8910fae2-4d39-407f-8e95-707d4afd3c04',
]

// ── Correct content: Turkey Launch, 8 steps (same as patch script) ───────────
const steps = [
  {
    emoji: '✖️',
    title: 'Make the base',
    text: 'Lay 2 popsicle sticks flat, side by side. Lay 2 more sticks across them so they cross. Tie them together where they cross with a rubber band. This is the bottom — 4 sticks.',
    tip: 'Tie it tight where the sticks cross — a wobbly base makes a wobbly launch.',
  },
  {
    emoji: '✖️',
    title: 'Make the top the same way',
    text: 'Lay 2 popsicle sticks flat, side by side. Lay 2 more sticks across them so they cross. Tie them together where they cross with a rubber band. This is the top — 4 sticks, made just like the base.',
    tip: 'Same as the base — tie it tight where the sticks cross.',
  },
  {
    emoji: '🔺',
    title: 'Put the top on the base',
    text: 'Set the top criss-cross on the base criss-cross. The base is the fulcrum — the point the top pivots on.',
    tip: 'The top should rest on the middle of the base so it can tip up and down.',
  },
  {
    emoji: '🔗',
    title: 'Tie the top to the bottom',
    text: 'Wrap a rubber band around the top and the bottom on ONE side only, to tie them together. This is the hinge.',
    tip: 'Tie only ONE side. The other side must stay free so it can lift up and launch the turkey. This tie is what makes the turkey fly.',
  },
  {
    emoji: '🧢',
    title: 'Add the cup',
    text: 'Tape the bottle cap to the top of the free end of the top — the end that lifts up. The cap is the cup that holds your turkey.',
    tip: 'Tape it on well — it takes the hit on every launch.',
  },
  {
    emoji: '🔴',
    title: 'Load the turkey',
    text: 'Put the turkey tennis ball on the bottle cap.',
    tip: 'The ball sits on top of the cap. Check the felt feathers are stuck on tight so they do not fall off mid-flight.',
  },
  {
    emoji: '🚀',
    title: 'Launch the turkey!',
    text: 'Hold the base down with one hand. With your other hand, press the cup end down, then let go fast. The turkey flies!',
    tip: 'Aim for the paper cups — closest cup is 1 point, middle cup is 2 points, farthest cup is 3 points.',
  },
  {
    emoji: '🎯',
    title: 'Test and tweak',
    text: 'Launch the turkey 5 times. Add up your points — closest cup 1 point, middle cup 2 points, farthest cup 3 points. Then try pressing the cup end down a little more or a little less, and launch again.',
    tip: 'A small change makes a big difference. Find the press that scores the most points.',
  },
]

const materials = [
  '8 jumbo popsicle sticks (4 for the criss-cross base, 4 for the criss-cross top)',
  '3 rubber bands',
  '1 plastic bottle cap',
  '1 turkey tennis ball (tennis ball with felt feathers attached)',
  'tape (short strip)',
  '3 paper cups (to catch the turkey — closest 1 point, middle 2 points, farthest 3 points)',
]

const resultFields = {
  a: { label: 'Round 1 — total points', key: 'round1Points' },
  b: { label: 'After your fix — total points', key: 'afterFixPoints' },
  c: { label: 'Total score 🏆', key: 'totalScore' },
  unit: 'points',
  leaderboard: 'more',
  showLeaderboard: true,
}

const NEW_META = { steps, step_count: steps.length, materials, target: '3 paper cups (closest 1 point, middle 2 points, farthest 3 points)', session_mins: 120, tagline: 'Build a popsicle-stick catapult and launch a turkey — a tennis ball with felt feathers — into paper cups. Closest cup 1 point, middle cup 2 points, farthest cup 3 points!', resultFields }
const NEW_TITLE = 'Turkey Launch Catapult'
const NEW_DESC = 'Build a popsicle-stick catapult and launch a turkey tennis ball into a paper cup. 8 sticks, 3 rubber bands, bottle-cap cup, no Halloween.'

// ── Update both items by ID ──────────────────────────────────────────────────
for (const id of TARGET_IDS) {
  const rows = await sql`SELECT id, title FROM content_items WHERE id = ${id}`
  if (rows.length === 0) {
    console.log(`• ${id} — NOT FOUND, skipping.`)
    continue
  }
  await sql`
    UPDATE content_items
    SET title = ${NEW_TITLE},
        description = ${NEW_DESC},
        step_count = ${steps.length},
        duration_mins = 120,
        metadata = ${JSON.stringify(NEW_META)}
    WHERE id = ${id}
  `
  console.log(`✓ Fixed ${id} ("${rows[0].title}" → "${NEW_TITLE}", ${steps.length} steps)`)
}

// ── Read back and confirm the steps are really in the metadata ──────────────
console.log('\n=== Verify (read back) ===')
for (const id of TARGET_IDS) {
  const rows = await sql`SELECT id, title, step_count, metadata FROM content_items WHERE id = ${id}`
  if (rows.length === 0) continue
  const r = rows[0]
  // metadata may come back as an object or a JSON string — handle both
  let meta = r.metadata
  if (typeof meta === 'string') {
    try { meta = JSON.parse(meta) } catch { meta = {} }
  }
  const arr = Array.isArray(meta?.steps) ? meta.steps : []
  const titles = arr.map((s, i) => `${i + 1}. ${s?.title ?? '(no title)'}`).join(' | ')
  console.log(`- ${id} | "${r.title}" | step_count=${r.step_count} | steps in metadata: ${arr.length}`)
  console.log(`  ${titles || '(STILL NO STEPS — tell Archer!)'}`)
  const rf = meta?.resultFields
  if (rf) {
    console.log(`  resultFields: YES | unit="${rf.unit}" | a="${rf.a?.label}" | b="${rf.b?.label}" | c="${rf.c?.label}"`)
  } else {
    console.log(`  resultFields: no`)
  }
}

await sql.end()
console.log('\nDone. Refresh the build-steps screen in the app — Step 4 should read "Tie the top to the bottom".')
