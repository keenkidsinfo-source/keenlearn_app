/**
 * fix-w5-assignments.mjs
 *
 * Classrooms 98efa1cf (g1-2) and 447ebdb1 (g3-4) have SpeakUp Week 5 (w105)
 * assigned for 2026-09-28 instead of the regular Week 5 curriculum.
 * SpeakUp curricula only have public_speaking, so coding/build/science tiles
 * break when students navigate to next week.
 *
 * This script swaps their Sep 28 assignment to the regular w5 curriculum.
 *
 * Run: node scripts/fix-w5-assignments.mjs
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

const sql = postgres(process.env.DATABASE_URL)

const W5_G12_ID = 'b37574e7-c55e-4d50-a516-b38dd54cee90'
const W5_G34_ID = '8ced0bd0-10c4-42dd-a1b4-5de27eb31c6f'
const CLASSROOM_G12 = '98efa1cf-1c04-4f91-81cf-56a756c89838'
const CLASSROOM_G34 = '447ebdb1-dcd0-4c87-92d2-fa6fb9b47f77'
const WEEK_DATE = '2026-09-28'

// Show current state
const before = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.week_number, c.title
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE cc.classroom_id IN (${CLASSROOM_G12}, ${CLASSROOM_G34})
    AND cc.week_start_date = ${WEEK_DATE}
`
console.log('Before:')
for (const r of before) console.log(`  ${r.classroom_id} → w${r.week_number}: ${r.title}`)

// Fix: update both classrooms to point to the regular w5 curriculum
const r1 = await sql`
  UPDATE classroom_curriculum
  SET curriculum_id = ${W5_G12_ID}
  WHERE classroom_id = ${CLASSROOM_G12} AND week_start_date = ${WEEK_DATE}
  RETURNING classroom_id
`
console.log(`\nUpdated g1-2 classroom: ${r1.length} row(s)`)

const r2 = await sql`
  UPDATE classroom_curriculum
  SET curriculum_id = ${W5_G34_ID}
  WHERE classroom_id = ${CLASSROOM_G34} AND week_start_date = ${WEEK_DATE}
  RETURNING classroom_id
`
console.log(`Updated g3-4 classroom: ${r2.length} row(s)`)

// Verify
const after = await sql`
  SELECT cc.classroom_id, cc.week_start_date, c.week_number, c.title
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE cc.classroom_id IN (${CLASSROOM_G12}, ${CLASSROOM_G34})
    AND cc.week_start_date = ${WEEK_DATE}
`
console.log('\nAfter:')
for (const r of after) console.log(`  ${r.classroom_id} → w${r.week_number}: ${r.title}`)

await sql.end()
console.log('\n✅ Done — coding tile should now work for next week')
