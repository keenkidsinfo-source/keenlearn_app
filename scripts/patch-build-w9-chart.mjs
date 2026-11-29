/**
 * patch-build-w9-chart.mjs
 * Updates W9 build resultFields to show meaningful score breakdown for teacher.
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-build-w9-chart.mjs
 */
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

// G1-2: 3 launches, did they improve each round?
const FIELDS_G12 = {
  a: { label: 'Launch 1 score', key: 'launch1Score', description: 'pts: 👻=1  🎃=2  💀=3' },
  b: { label: 'Launch 2 score', key: 'launch2Score', description: 'pts after 1 change' },
  c: { label: 'Best score 🏆', key: 'bestScore', description: 'highest of all launches' },
  unit: 'points',
  leaderboard: 'more',
  showLeaderboard: true,
}

// G3-4: Game 1 (Haunted Cup Toss) + Game 2 (Bullseye) + Total
const FIELDS_G34 = {
  a: { label: 'Game 1 score', key: 'game1Score', description: 'Haunted Cup Toss — 3 launches (👻1 🎃2 💀3)' },
  b: { label: 'Game 2 score', key: 'game2Score', description: 'Candy Bullseye — 3 shots (💀3 🎃2 👻1)' },
  c: { label: 'Total score 🏆', key: 'totalScore', description: 'Game 1 + Game 2 combined' },
  unit: 'points',
  leaderboard: 'more',
  showLeaderboard: true,
}

for (const [gradeBand, fields] of [['g1-2', FIELDS_G12], ['g3-4', FIELDS_G34]]) {
  const [row] = await sql`
    SELECT ci.id, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.week_number = 9 AND c.grade_band = ${gradeBand} AND cd.subject = 'build'
    LIMIT 1
  `
  if (!row) { console.log(`❌ Not found: ${gradeBand}`); continue }

  const meta = { ...row.metadata, resultFields: fields }
  await sql`UPDATE content_items SET metadata = ${sql.json(meta)} WHERE id = ${row.id}`
  console.log(`✅ [${gradeBand}] Chart columns updated:`)
  console.log(`     A: ${fields.a.label}`)
  console.log(`     B: ${fields.b.label}`)
  console.log(`     C: ${fields.c.label}`)
}

console.log('\n✅ Done — refresh the teacher chart page.')
await sql.end()
