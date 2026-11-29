/**
 * fix-build-w9-steps.mjs
 * Fixes the build step to use 2 popsicle sticks (not 4).
 * Run: cd ~/Documents/keenlearn_app && node scripts/fix-build-w9-steps.mjs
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

const FIXED_BUILD_STEP = {
  emoji: '🛠️',
  title: 'Build the Candy Catapult',
  text: '1. Take 2 popsicle sticks — rubber-band or tape ONE end together.\n2. Tape the black foam block between the 2 sticks.\n3. Tape a small cup or bottle lid onto the TOP stick.\n4. Place one pom-pom in the cup.\n\nReady... aim... LAUNCH! 🚀\n\nTest a few times to get a feel for it!',
  tip: 'The foam block is what launches the pom-pom — make sure it\'s taped firmly between the sticks.',
}

for (const gradeBand of ['g1-2', 'g3-4']) {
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

  const meta = { ...row.metadata }
  if (meta.steps?.[0]) meta.steps[0] = FIXED_BUILD_STEP
  await sql`UPDATE content_items SET metadata = ${sql.json(meta)} WHERE id = ${row.id}`
  console.log(`✅ [${gradeBand}] Build step fixed — now uses 2 popsicle sticks`)
}

await sql.end()
