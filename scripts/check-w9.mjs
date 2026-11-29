import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim(); if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}
const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// W9 curriculum
const currs = await sql`SELECT id, grade_band, title FROM curriculum WHERE week_number = 9 ORDER BY grade_band`
console.log('W9 curricula:', currs)

for (const c of currs) {
  const days = await sql`SELECT id, subject FROM curriculum_days WHERE curriculum_id = ${c.id} ORDER BY subject`
  console.log(`  ${c.grade_band} days:`, days.map(d => d.subject))
  for (const d of days) {
    const items = await sql`
      SELECT ci.id, ci.title, ci.subject, LEFT(ci.metadata::text, 60) AS m
      FROM curriculum_content cc
      JOIN content_items ci ON ci.id = cc.content_item_id
      WHERE cc.curriculum_day_id = ${d.id}
    `
    if (items.length) console.log(`    [${d.subject}]`, items.map(i => `"${i.title}"`))
  }
}

// Check classroom_curriculum for W9
const cc = await sql`
  SELECT c.name, c.grade_band, cc.week_start_date, cur.week_number
  FROM classroom_curriculum cc
  JOIN classrooms c ON c.id = cc.classroom_id
  JOIN curriculum cur ON cur.id = cc.curriculum_id
  WHERE cur.week_number = 9
  ORDER BY c.name
`
console.log('\nW9 classroom assignments:', cc)
await sql.end()
