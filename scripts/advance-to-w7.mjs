/**
 * advance-to-w7.mjs
 * Sets classroom_curriculum week_start_date for W7 to today so students see W7 content.
 * Run: cd ~/Documents/keenlearn_app && node scripts/advance-to-w7.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// Show current state
const current = await sql`
  SELECT cc.id, c.week_number, c.grade_band, cc.week_start_date
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number IN (6, 7)
  ORDER BY c.grade_band, c.week_number
`
console.log('Current W6/W7 rows:')
console.table(current)

// Set W7 week_start_date to today
const today = new Date().toISOString().slice(0, 10)

const updated = await sql`
  UPDATE classroom_curriculum cc
  SET week_start_date = ${today}
  FROM curriculum c
  WHERE cc.curriculum_id = c.id
    AND c.week_number = 7
  RETURNING cc.id, c.grade_band, cc.week_start_date
`

if (updated.length === 0) {
  console.log('\n⚠️  No W7 rows found in classroom_curriculum — the curriculum may not be assigned yet.')
  console.log('Check that W7 curriculum rows exist and are assigned to your classroom.')
} else {
  console.log(`\n✅ Updated ${updated.length} row(s) — students will now see W7:`)
  console.table(updated)
}

await sql.end()
