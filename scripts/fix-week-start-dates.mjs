/**
 * fix-week-start-dates.mjs
 * Sets week_start_date on classroom_curriculum rows that have NULL dates.
 * Uses Monday of each week based on W1 starting 2026-09-01.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/fix-week-start-dates.mjs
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

// Week 1 starts Monday 2026-09-01
const W1_START = new Date('2026-09-01')

function weekStartDate(weekNumber) {
  const d = new Date(W1_START)
  d.setDate(d.getDate() + (weekNumber - 1) * 7)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// First, show what's in classroom_curriculum
const rows = await sql`
  SELECT cc.id, cc.classroom_id, cc.curriculum_id, cc.week_start_date,
         cur.week_number, cur.grade_band, cur.title,
         c.name AS classroom_name
  FROM classroom_curriculum cc
  JOIN curriculum cur ON cur.id = cc.curriculum_id
  JOIN classrooms c ON c.id = cc.classroom_id
  ORDER BY c.name, cur.week_number
`

console.log('\nCurrent classroom_curriculum state:')
for (const r of rows) {
  const status = r.week_start_date ? `✅ ${r.week_start_date}` : '❌ NULL'
  console.log(`  ${r.classroom_name} (${r.grade_band}) W${r.week_number}: ${status}`)
}

// Fix NULL dates
let fixed = 0
for (const r of rows) {
  if (!r.week_start_date && r.week_number) {
    const date = weekStartDate(r.week_number)
    await sql`
      UPDATE classroom_curriculum
      SET week_start_date = ${date}
      WHERE id = ${r.id}
    `
    console.log(`  → Fixed W${r.week_number} (${r.grade_band} / ${r.classroom_name}): set to ${date}`)
    fixed++
  }
}

if (fixed === 0) {
  console.log('\n✅ All rows already have week_start_date — no fix needed.')
} else {
  console.log(`\n✅ Fixed ${fixed} row(s). Students should now see the correct science content.`)
}

await sql.end()
