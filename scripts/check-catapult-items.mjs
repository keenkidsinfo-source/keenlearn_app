// Diagnostic: list every catapult content item in the DB + which one the
// Curtner build day actually shows. Run from the repo root:
//   node scripts/check-catapult-items.mjs
// Read-only: it changes nothing. Paste the whole output back to Archer.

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

console.log('=== 1. All content items that mention catapult / turkey / popsicle ===')
const items = await sql`
  SELECT id, subject, type, title, grade_band, step_count, metadata
  FROM content_items
  WHERE title ILIKE '%catapult%' OR title ILIKE '%turkey%' OR metadata::text ILIKE '%popsicle%'
  ORDER BY title
`
console.log(`Found ${items.length} item(s).`)
for (const r of items) {
  const meta = r.metadata || {}
  const stepsArr = Array.isArray(meta.steps) ? meta.steps : []
  const titles = stepsArr.map((s, i) => `${i + 1}. ${s?.title ?? '(no title)'}`).join(' | ')
  const hasResultFields = meta.resultFields ? 'YES' : 'no'
  console.log(`\n- id: ${r.id}`)
  console.log(`  title: "${r.title}" | type=${r.type} subject=${r.subject} band=${r.grade_band} step_count=${r.step_count}`)
  console.log(`  steps (${stepsArr.length}): ${titles || '(no steps in metadata)'}`)
  console.log(`  resultFields: ${hasResultFields}`)
}

console.log('\n=== 2. Which content item is the Curtner build day linked to? ===')
const days = await sql`
  SELECT cd.id AS day_id, cd.subject AS day_subject, cd.day_of_week,
         c.id AS curriculum_id, c.title AS curriculum_title, c.week_number,
         ci.id AS item_id, ci.title AS item_title, ci.step_count AS item_steps
  FROM curriculum_days cd
  JOIN curriculum c ON c.id = cd.curriculum_id
  LEFT JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  LEFT JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.title ILIKE '%curtner%'
  ORDER BY cd.day_of_week
`
console.log(`Found ${days.length} Curtner day(s).`)
for (const d of days) {
  console.log(`- day ${d.day_id} | curriculum "${d.curriculum_title}" (week ${d.week_number}) | subject=${d.day_subject} dayOfWeek=${d.day_of_week}`)
  console.log(`  linked item: ${d.item_id ? `${d.item_id} | "${d.item_title}" (${d.item_steps} steps)` : '(NONE — no content item linked!)'}`)
}

await sql.end()
console.log('\nDone. Paste this whole output back to Archer.')
