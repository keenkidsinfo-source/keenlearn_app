// Check the Candy Catapult (Mattos/Sinnott) item in full — prints its steps
// AND its complete live-chart resultFields, so you can see whether the old
// measurements are still there and what they are.
// Read-only: changes nothing.
// Run from the repo root:
//   node scripts/check-candy-catapult.mjs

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

const CANDY_ID = '9b833c26-65a6-4da4-9b06-01358e17cb39'

const rows = await sql`
  SELECT id, title, subject, grade_band, step_count, metadata
  FROM content_items
  WHERE id = ${CANDY_ID}
`
if (rows.length === 0) {
  console.log('• Candy Catapult item not found (id ' + CANDY_ID + '). It may have been deleted.')
  await sql.end()
  process.exit(1)
}

const r = rows[0]
const meta = r.metadata ?? {}
console.log(`\n=== Candy Catapult (Mattos/Sinnott) ===`)
console.log(`id:          ${r.id}`)
console.log(`title:       "${r.title}"`)
console.log(`subject:     ${r.subject} | grade_band: ${r.grade_band} | step_count: ${r.step_count}`)

const steps = Array.isArray(meta.steps) ? meta.steps : []
console.log(`\nSteps in metadata (${steps.length}):`)
steps.forEach((s, i) => console.log(`  ${i + 1}. ${s?.title ?? '(no title)'}`))
if (steps.length === 0) console.log('  (NO STEPS in metadata)')

const rf = meta.resultFields
console.log(`\nLive-chart resultFields:`)
if (!rf) {
  console.log('  (none — chart would use the DEFAULT fields)')
} else {
  console.log(`  unit: "${rf.unit}" | leaderboard: "${rf.leaderboard}" | showLeaderboard: ${rf.showLeaderboard}`)
  console.log(`  a: "${rf.a?.label}" (key: ${rf.a?.key})`)
  console.log(`  b: "${rf.b?.label}" (key: ${rf.b?.key})`)
  if (rf.c) {
    console.log(`  c: "${rf.c?.label}" (key: ${rf.c?.key})`)
  } else {
    console.log(`  c: (none — this chart has only 2 measurement columns)`)
  }
}

await sql.end()
console.log('\nDone. If the steps above are the 6 Candy Catapult steps and the resultFields match what you remember, the Candy Catapult was NOT overwritten.')
