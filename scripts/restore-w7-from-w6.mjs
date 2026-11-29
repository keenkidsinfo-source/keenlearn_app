/**
 * restore-w7-from-w6.mjs
 *
 * For every G3-4 student who has a W6 coding save but NO W7 coding save,
 * creates a W7 coding_projects row pointing at their W6 file in storage.
 *
 * Run: node scripts/restore-w7-from-w6.mjs
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'
import { randomUUID } from 'crypto'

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

// Find W6 and W7 curriculum_content IDs for G3-4 coding
const [w6cc] = await sql`
  SELECT cc.id FROM curriculum_content cc
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 6 AND cd.subject = 'coding'
  LIMIT 1
`
const [w7cc] = await sql`
  SELECT cc.id FROM curriculum_content cc
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 7 AND cd.subject = 'coding'
  LIMIT 1
`

if (!w6cc || !w7cc) {
  console.error('❌ Could not find W6 or W7 G3-4 coding content')
  process.exit(1)
}

console.log(`W6 curriculum_content_id: ${w6cc.id}`)
console.log(`W7 curriculum_content_id: ${w7cc.id}`)

// Get all G3-4 students with a W6 save
const w6saves = await sql`
  SELECT cp.id, cp.student_id, cp.r2_key, cp.project_data,
         pg_column_size(cp.project_data) as inline_size
  FROM coding_projects cp
  WHERE cp.curriculum_content_id = ${w6cc.id}
`
console.log(`\nFound ${w6saves.length} students with W6 saves`)

// Get students who already have a W7 save
const w7saves = await sql`
  SELECT student_id FROM coding_projects WHERE curriculum_content_id = ${w7cc.id}
`
const hasW7 = new Set(w7saves.map(r => r.student_id))

let restored = 0
let skipped = 0

for (const w6 of w6saves) {
  if (hasW7.has(w6.student_id)) {
    console.log(`  ⏭  Student ${w6.student_id}: already has W7 save — skipping`)
    skipped++
    continue
  }

  // Create a W7 row that reuses the W6 storage file
  const newId = randomUUID()
  await sql`
    INSERT INTO coding_projects (id, student_id, curriculum_content_id, language, r2_key, project_data, last_saved_at)
    VALUES (
      ${newId},
      ${w6.student_id},
      ${w7cc.id},
      'scratch',
      ${w6.r2_key ?? null},
      ${w6.project_data ?? null},
      NOW()
    )
  `
  console.log(`  ✅ Student ${w6.student_id}: W7 save created from W6 (r2=${w6.r2_key ?? 'inline'})`)
  restored++
}

console.log(`\nDone — ${restored} students restored, ${skipped} already had W7 saves`)
await sql.end()
