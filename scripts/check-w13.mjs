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
  SELECT c.id as curriculum_id, c.grade_band, cd.subject, ci.id as content_item_id, ci.title
  FROM curriculum c
  LEFT JOIN curriculum_days cd ON cd.curriculum_id = c.id
  LEFT JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  LEFT JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.week_number = 13
  ORDER BY c.grade_band, cd.subject
`

for (const r of rows) {
  console.log(`${r.grade_band} | ${r.subject} | ${r.content_item_id} | ${r.title}`)
}

await sql.end()
