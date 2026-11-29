import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim(); if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim(); const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const rows = await sql`
  SELECT cl.id as classroom_id, cl.name, cc.week_start_date, c.week_number, c.grade_band
  FROM classrooms cl
  JOIN classroom_curriculum cc ON cc.classroom_id = cl.id
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number >= 11
  ORDER BY cl.id, c.week_number
`

for (const r of rows) {
  console.log(`${r.name} (${r.grade_band}) — W${r.week_number}: ${r.week_start_date}`)
}

await sql.end()
