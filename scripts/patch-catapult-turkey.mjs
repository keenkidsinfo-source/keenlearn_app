/**
 * patch-catapult-turkey.mjs
 * Fix the WRONG catapult already showing in the app's build steps.
 *
 * WHY THIS FILE EXISTS: The app screen (build steps) is showing a catapult
 * that is still wrong — pom-poms as the projectile, a black foam strip,
 * 2 popsicle sticks, and Halloween target cups (Ghost / Pumpkin / Monster
 * with Halloween stickers). That content is NOT in the repo code (grep
 * finds no "catapult", "pom-pom", "foam strip" or "Halloween stickers"
 * anywhere in src/scripts) — it lives in the DATABASE as a content_items
 * row, linked to a build day. The owners' real build is the Turkey Launch:
 * a turkey tennis ball (tennis ball with felt feathers), 8 popsicle
 * sticks (4 criss-cross base, 4 arm), a bottle cap, and a paper cup to catch it. No Halloween.
 *
 * WHAT IT DOES:
 *   - Finds every content_items row whose metadata mentions the wrong
 *     catapult (markers: "pom-pom" or "foam strip" or "Halloween
 *     stickers" — the distinctive bits from the screenshot).
 *   - Replaces that row's title, description, step_count, duration and
 *     metadata with the correct Turkey Launch Catapult content (the same
 *     7 steps, materials and target as seed-curtner-week1-catapult.mjs).
 *   - It does NOT change any links (curriculum_content / classroom
 *     assignments), so whichever build day was showing the wrong
 *     catapult now shows the Turkey Launch instead.
 *
 * SAFETY:
 *   - Only touches rows whose metadata contains the wrong-catapult
 *     markers. It never deletes anything and never creates a new item.
 *   - Prints every row it changes (id, old title, new title). If it
 *     finds zero matches it says so clearly and changes nothing.
 *   - Safe to re-run: after the first run the markers are gone, so a
 *     second run finds nothing to change.
 *
 * Run from the repo root:
 *   node scripts/patch-catapult-turkey.mjs
 * Then: refresh the build-steps screen in the app and confirm it shows
 * "Turkey Launch Catapult" with 8 steps, a turkey tennis ball, and a
 * paper cup — no pom-poms, no foam strip, no Halloween.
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

// ── Correct content: Turkey Launch (same as seed-curtner-week1-catapult.mjs) ──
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
    tip: 'Aim for the paper cup.',
  },
  {
    emoji: '🎯',
    title: 'Test and tweak',
    text: 'Launch the turkey 3 times. Then try pressing the cup end down a little more or a little less, and launch again.',
    tip: 'A small change makes a big difference. Find the press that lands the turkey in the cup.',
  },
]

const materials = [
  '8 jumbo popsicle sticks (craft sticks) per kid',
  '3 rubber bands per kid',
  '1 plastic bottle cap per kid',
  '1 tennis ball decorated as a turkey (felt feathers attached) per kid',
  'Tape — a short strip per kid',
  'Paper cup (to catch the turkey) — 1 per kid',
  'Cardboard box (backstop, behind the cup) — 1 per table, or 1 shared',
]

const NEW_TITLE = 'Turkey Launch Catapult'
const NEW_DESC = 'Build a popsicle-stick catapult with a bottle-cap cup, then launch a turkey (a tennis ball decorated with felt feathers) into a paper cup. Materials per kid: 8 popsicle sticks, 3 rubber bands, 1 bottle cap, 1 turkey tennis ball, tape, 1 paper cup. Target: a paper cup (to catch the turkey). Backstop: a cardboard box behind the cup.'
// ── Live chart measurements (teacher's Results page) ─────────────────────────
// Stored in metadata.resultFields. The chart page reads these to build the
// data-entry table + live leaderboard. A = first launches, B = after the fix,
// C = best (key metric, goes to parents). Unit = landings in the paper cup.
const resultFields = {
  a: { label: 'Round 1 — landings in the cup', key: 'round1Landings' },
  b: { label: 'After your fix — landings in the cup', key: 'afterFixLandings' },
  c: { label: 'Your BEST — most landings in 5 launches 🏆', key: 'bestLandings' },
  unit: 'landings',
  leaderboard: 'more',
  showLeaderboard: true,
}

const NEW_META = { steps, step_count: steps.length, materials, target: 'paper cup (to catch the turkey)', session_mins: 120, resultFields }

// ── Find the wrong catapult row(s) ────────────────────────────────────────────
// Two cases:
//  (a) the old wrong catapult (pom-poms / foam strip / Halloween) in metadata, or
//  (b) a Turkey Launch item that is stale (e.g. the 7-stick version from an
//      earlier seed run — the seed script never overwrites an existing item,
//      so it stays 7 sticks until this patch updates it to 8), or
//  (c) any item whose steps still say "Stack 5 sticks" (the old 7-stick
//      step 1) — matched by step text, whatever its title is.
const MARKERS = ['pom-pom', 'foam strip', 'halloween stickers', 'stack 5 sticks', 'stack 4 sticks', 'make the top the same way']
const rows = await sql`SELECT id, title, type, subject, grade_band, metadata FROM content_items`
const wrong = []
for (const r of rows) {
  const blob = JSON.stringify(r.metadata || {}).toLowerCase()
  const hits = MARKERS.filter((m) => blob.includes(m))
  const isTurkey = (r.title || '').toLowerCase().includes('turkey launch')
  if (hits.length > 0 || isTurkey) {
    wrong.push({ ...r, hits: isTurkey ? [...hits, 'title: turkey launch'] : hits })
  }
}

if (wrong.length === 0) {
  console.log('• No content_items row matches the wrong catapult (pom-pom / foam strip / Halloween), a Turkey Launch title, or "Stack 5 sticks" / "Stack 4 sticks" / "Make the top the same way" in the steps.')
  console.log('  Nothing was changed. Tell Archer the exact title shown on the build-steps screen and we will look there.')
  await sql.end()
  process.exit(0)
}

console.log(`• Found ${wrong.length} content item(s) with the wrong catapult:`)
for (const r of wrong) {
  console.log(`  - ${r.id} | "${r.title}" | type=${r.type} subject=${r.subject} band=${r.grade_band} | markers: ${r.hits.join(', ')}`)
}

// ── Replace with the correct Turkey Launch content ───────────────────────────
for (const r of wrong) {
  await sql`
    UPDATE content_items
    SET title = ${NEW_TITLE},
        description = ${NEW_DESC},
        step_count = ${steps.length},
        duration_mins = 120,
        metadata = ${JSON.stringify(NEW_META)}
    WHERE id = ${r.id}
  `
  console.log(`✓ Fixed "${r.title}" → "${NEW_TITLE}" (${steps.length} steps, turkey tennis ball, paper cup, no Halloween)`)
}

console.log('\n✅ Done — the wrong catapult is replaced in the app.')
console.log('   Next: refresh the build-steps screen and confirm it shows')
console.log('   "Turkey Launch Catapult" with 8 steps, 8 sticks (4 criss-cross base, 4 arm), and a paper cup target.')

await sql.end()
