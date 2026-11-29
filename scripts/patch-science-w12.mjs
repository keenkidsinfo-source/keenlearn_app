/**
 * patch-science-w12.mjs
 * Updates Week 12 science content item titles — Rotation and Gears — for both G1-2 and G3-4.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w12.mjs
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

for (const gradeBand of ['g1-2', 'g3-4']) {
  const [item] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE cd.subject = 'science'
      AND c.week_number = 12
      AND c.grade_band = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W12 science — skipping`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title = 'Rotation and Gears'
    WHERE id = ${item.id}
  `
  console.log(`✅ ${gradeBand} W12: "Rotation and Gears" (was: "${item.title}")`)
}

await sql.end()
console.log('\nDone! Rotation and Gears is live for W12 science.')
