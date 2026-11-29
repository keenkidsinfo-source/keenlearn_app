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
  SELECT DISTINCT c.week_number, c.grade_band
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  WHERE cd.subject = 'public_speaking'
  ORDER BY c.week_number, c.grade_band
`

for (const r of rows) console.log(`W${r.week_number} ${r.grade_band}`)
await sql.end()
