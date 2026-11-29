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
  SELECT
    c.grade_band,
    c.week_number,
    cd.id as day_id,
    cd.subject,
    cd.theme,
    ci.id as content_item_id,
    ci.title,
    ci.metadata
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.week_number = 8
    AND cd.subject = 'public_speaking'
  ORDER BY c.grade_band, cc.order_index
`

for (const row of rows) {
  console.log(`\n=== ${row.grade_band} | ${row.subject} | ${row.theme ?? 'no theme'} ===`)
  console.log(`  content_item_id: ${row.content_item_id}`)
  console.log(`  title: ${row.title}`)
  console.log(`  day_id: ${row.day_id}`)
  const meta = row.metadata ?? {}
  console.log(`  metadata keys: ${Object.keys(meta).join(', ') || 'none'}`)
  if (meta.prompt) console.log(`  prompt: ${String(meta.prompt).substring(0, 150)}`)
  if (meta.slides) console.log(`  slides: ${meta.slides?.length ?? 0} slides`)
  if (meta.topics) console.log(`  topics: ${JSON.stringify(meta.topics).substring(0, 150)}`)
}

await sql.end()
