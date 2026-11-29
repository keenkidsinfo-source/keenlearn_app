/**
 * fix-w6-challenges.mjs
 * Finds ALL W6 coding content items (across both grades) and replaces
 * their challenges with the correct Kart Smash challenges.
 * Also prints every item found so you can see what's in the DB.
 *
 * Run: node scripts/fix-w6-challenges.mjs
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

// ── Correct challenges ────────────────────────────────────────────────────────
const challenges = [
  {
    id: 'c1-lives',
    title: '❤️ Challenge 1 — Lives',
    hint: 'Make the enemy dangerous! If it touches your kart, you lose a life. Reach 0 lives → Game Over.',
  },
  {
    id: 'c2-clones',
    title: '👾 Challenge 2 — Clone Enemies',
    hint: 'One enemy is too easy! Use clones to fill the arena with enemy karts.',
  },
  {
    id: 'c3-chaser',
    title: '😈 Challenge 3 — Chaser Enemy',
    hint: 'Add a SECOND enemy that hunts you down — it always points toward your kart and chases!',
  },
  {
    id: 'c4-turbo',
    title: '⚡ Challenge 4 — Turbo Boost',
    hint: 'Press DOWN ARROW for a speed burst — but turbo only lasts 1 second!',
  },
  {
    id: 'c5-twoplayer',
    title: '🎮 Challenge 5 — 2-Player Mode',
    hint: 'Two karts, one arena! WASD vs arrow keys — first to 5 hits wins!',
  },
]

// ── Find every W6 coding content item ────────────────────────────────────────
console.log('\n── All W6 coding content items in DB ──')
const items = await sql`
  SELECT ci.id, ci.title, ci.grade_band, ci.created_at,
         ci.metadata->'challenges' as current_challenges,
         c.week_number
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
  JOIN curriculum c          ON c.id  = cd.curriculum_id
  WHERE ci.subject    = 'coding'
    AND c.week_number = 6
  ORDER BY ci.grade_band, ci.created_at DESC
`

if (items.length === 0) {
  console.log('  ⚠️  No W6 coding items found — run seed-w6.mjs first.')
  await sql.end()
  process.exit(0)
}

for (const row of items) {
  const existing = row.current_challenges
  const titles = Array.isArray(existing)
    ? existing.map(c => c.title ?? c.id).join(', ')
    : '(none)'
  console.log(`  ${row.grade_band} | id=${row.id} | "${row.title}" | challenges: [${titles}]`)
}

// ── Patch ALL of them ─────────────────────────────────────────────────────────
console.log('\n── Patching challenges on all items ──')
for (const row of items) {
  // Merge: keep existing metadata, just replace challenges array
  await sql`
    UPDATE content_items
    SET metadata = metadata || jsonb_build_object('challenges', ${challenges}::jsonb)
    WHERE id = ${row.id}
  `
  console.log(`  ✅ ${row.grade_band} id=${row.id} → challenges replaced`)
}

await sql.end()
console.log('\n✅ Done — all W6 coding items now have correct Kart Smash challenges.')
