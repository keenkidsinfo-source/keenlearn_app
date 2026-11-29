/**
 * reset-tutorial-seen-w8.mjs
 * Clears the tutorialSeen flag from student sessions for W8 coding content,
 * so students who previously dismissed/skipped the tutorial see it again.
 *
 * Run: node scripts/reset-tutorial-seen-w8.mjs
 */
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

// The two W8 coding content item IDs (from debug endpoint)
const G12_CONTENT_ITEM_ID = '1f94536a-7b33-4f73-8f73-c105291987ff'
const G34_CONTENT_ITEM_ID = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'

for (const [label, id] of [['G1-2', G12_CONTENT_ITEM_ID], ['G3-4', G34_CONTENT_ITEM_ID]]) {
  // Find sessions that have tutorialSeen = true
  const sessions = await sql`
    SELECT id, student_id, session_data
    FROM student_sessions
    WHERE content_item_id = ${id}
      AND session_data->>'tutorialSeen' = 'true'
  `

  if (sessions.length === 0) {
    console.log(`${label}: no sessions with tutorialSeen=true found`)
    continue
  }

  console.log(`${label}: resetting tutorialSeen for ${sessions.length} session(s)...`)

  for (const s of sessions) {
    // Remove tutorialSeen from the session_data jsonb
    await sql`
      UPDATE student_sessions
      SET session_data = session_data - 'tutorialSeen'
      WHERE id = ${s.id}
    `
    console.log(`  ✅ Reset session ${s.id} (student ${s.student_id})`)
  }
}

console.log('\n✅ Done. Affected students will now see the tutorial on their next visit.')
await sql.end()
