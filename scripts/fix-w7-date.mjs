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

const result = await sql`
  UPDATE classroom_curriculum
  SET week_start_date = '2026-10-12'
  WHERE week_start_date = '2026-10-11'
`
console.log(`Updated ${result.count} rows (Oct 11 → Oct 12)`)

// Verify
const rows = await sql`
  SELECT cc.week_start_date, c.week_number, c.grade_band
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  WHERE c.week_number = 7
  ORDER BY c.grade_band
`
for (const r of rows) console.log(`  W${r.week_number} ${r.grade_band} → ${r.week_start_date}`)

await sql.end()
