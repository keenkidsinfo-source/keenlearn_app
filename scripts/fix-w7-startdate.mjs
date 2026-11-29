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

const updated = await sql`
  UPDATE classroom_curriculum cc
  SET week_start_date = '2026-10-12'
  FROM curriculum c
  WHERE cc.curriculum_id = c.id
    AND c.week_number = 7
  RETURNING cc.id, c.grade_band, cc.week_start_date
`
console.table(updated)
console.log('✅ W7 start date reset to Oct 12 — students should see it now.')
await sql.end()
