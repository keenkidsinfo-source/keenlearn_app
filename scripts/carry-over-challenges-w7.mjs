/**
 * carry-over-challenges-w7.mjs
 *
 * Copies unlockedChallenges from each student's W6 coding session → W7 coding session.
 * Safe to run multiple times (only fills in W7 sessions that are empty/missing).
 *
 * G3-4 only — W7 has c1-c5 (same IDs as W6) plus c6-remix (new).
 * G1-2 has no challenges in W7, so they are skipped.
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

// Find the G3-4 W6 and W7 coding content items
const w6rows = await sql`
  SELECT ci.id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 6 AND cd.subject = 'coding'
  LIMIT 1
`
const w6item = w6rows[0]

const w7rows = await sql`
  SELECT ci.id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 7 AND cd.subject = 'coding'
  LIMIT 1
`
const w7item = w7rows[0]

if (!w6item) { console.error('❌ W6 G3-4 coding content item not found'); process.exit(1) }
if (!w7item) { console.error('❌ W7 G3-4 coding content item not found'); process.exit(1) }

console.log(`W6 content item: ${w6item.id}`)
console.log(`W7 content item: ${w7item.id}`)

// Load all W6 sessions
const w6sessions = await sql`
  SELECT student_id, session_data
  FROM student_sessions
  WHERE content_item_id = ${w6item.id}
`

console.log(`\nFound ${w6sessions.length} W6 sessions`)

let carried = 0
let skipped = 0

for (const sess of w6sessions) {
  const data = sess.session_data || {}
  const unlocked = data.unlockedChallenges || []
  if (unlocked.length === 0) {
    skipped++
    continue
  }

  // Check if W7 session already has unlocked challenges
  const existingRows = await sql`
    SELECT session_data FROM student_sessions
    WHERE student_id = ${sess.student_id} AND content_item_id = ${w7item.id}
  `
  const existing = existingRows[0]
  const existingUnlocked = (existing && existing.session_data && existing.session_data.unlockedChallenges) || []
  if (existingUnlocked.length > 0) {
    console.log(`  ⏭  Student ${sess.student_id}: W7 already has ${existingUnlocked.length} unlocked — skipping`)
    skipped++
    continue
  }

  // Upsert W7 session with carried-over unlocked challenges
  const newData = { ...(existing && existing.session_data ? existing.session_data : {}), unlockedChallenges: unlocked }
  if (existing) {
    await sql`
      UPDATE student_sessions
      SET session_data = ${sql.json(newData)}
      WHERE student_id = ${sess.student_id} AND content_item_id = ${w7item.id}
    `
  } else {
    await sql`
      INSERT INTO student_sessions (student_id, content_item_id, last_step_index, progress_pct, completed, session_data)
      VALUES (${sess.student_id}, ${w7item.id}, 0, 0, false, ${sql.json(newData)})
    `
  }
  console.log(`  ✅ Student ${sess.student_id}: carried over [${unlocked.join(', ')}]`)
  carried++
}

console.log(`\nDone — ${carried} students carried over, ${skipped} skipped (no W6 unlocks or W7 already set)`)
await sql.end()
