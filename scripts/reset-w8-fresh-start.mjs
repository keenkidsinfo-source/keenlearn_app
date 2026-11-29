/**
 * reset-w8-fresh-start.mjs
 * Full fresh-start reset for W8 coding:
 *   1. Deletes all saved W8 coding projects (old kart/W7 projects saved under W8)
 *   2. Removes starterUrl (no .sb3 file exists) + sets noStarterFallback: true
 *   3. Clears tutorialSeen from all sessions
 *
 * Run: node scripts/reset-w8-fresh-start.mjs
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

const G12_CONTENT_ITEM_ID = '1f94536a-7b33-4f73-8f73-c105291987ff'
const G34_CONTENT_ITEM_ID = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'
const G12_DAY_ID = 'ff3a4c27-b72f-4a1c-bcc9-fe50971ab541'
const G34_DAY_ID = 'dae41f97-cda5-4be4-a838-2bf3151bbec3'

// ── 1. Delete ALL coding projects for W8 days ────────────────────────────────
// Join through the day ID so we catch all curriculum_content rows for the day.

console.log('🗑️  Step 1 — Deleting saved W8 coding projects...\n')

for (const [label, dayId] of [['G1-2', G12_DAY_ID], ['G3-4', G34_DAY_ID]]) {
  const deleted = await sql`
    DELETE FROM coding_projects
    WHERE curriculum_content_id IN (
      SELECT id FROM curriculum_content WHERE curriculum_day_id = ${dayId}
    )
    RETURNING id, student_id, curriculum_content_id
  `
  if (deleted.length === 0) {
    console.log(`  ${label}: no saved projects found`)
  } else {
    console.log(`  ✅ ${label}: deleted ${deleted.length} project(s)`)
    for (const p of deleted) {
      console.log(`     - project ${p.id} (student ${p.student_id}, cc ${p.curriculum_content_id})`)
    }
  }
}

// ── 2. Fix metadata: remove starterUrl (file doesn't exist), noStarterFallback ─
// Without a starterUrl, TurboWarp opens a blank canvas — clean start.

console.log('\n🔧 Step 2 — Fixing W8 metadata (removing missing starterUrl)...\n')

for (const [label, id] of [['G1-2', G12_CONTENT_ITEM_ID], ['G3-4', G34_CONTENT_ITEM_ID]]) {
  // Remove starterUrl key, set noStarterFallback: true
  await sql`
    UPDATE content_items
    SET metadata = (metadata - 'starterUrl') || ${sql.json({ noStarterFallback: true })}
    WHERE id = ${id}
  `
  const [check] = await sql`
    SELECT
      metadata->>'noStarterFallback' as no_fallback,
      metadata->>'starterUrl' as starter_url,
      jsonb_array_length(metadata->'tutorialSteps') as tutorial_steps
    FROM content_items WHERE id = ${id}
  `
  console.log(`  ✅ ${label}: noStarterFallback=${check.no_fallback}, starterUrl=${check.starter_url ?? 'null'}, tutorialSteps=${check.tutorial_steps}`)
}

// ── 3. Clear tutorialSeen from all student sessions ──────────────────────────

console.log('\n🔧 Step 3 — Clearing tutorialSeen from student sessions...\n')

for (const [label, id] of [['G1-2', G12_CONTENT_ITEM_ID], ['G3-4', G34_CONTENT_ITEM_ID]]) {
  const result = await sql`
    UPDATE student_sessions
    SET session_data = session_data - 'tutorialSeen'
    WHERE content_item_id = ${id}
      AND session_data ? 'tutorialSeen'
    RETURNING id
  `
  console.log(`  ${result.length > 0 ? '✅' : '  '} ${label}: cleared tutorialSeen from ${result.length} session(s)`)
}

console.log(`\n🎮 Done! Next time students open W8 coding:`)
console.log(`   1. Tutorial pops up (concept cards + quiz)`)
console.log(`   2. Blank Scratch canvas (no old project loaded)`)
console.log(`   3. They build Jungle Jump from Step 1 of 6`)

await sql.end()
