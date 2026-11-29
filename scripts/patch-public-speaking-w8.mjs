/**
 * patch-public-speaking-w8.mjs
 * Seeds W8 public speaking metadata for G1-2 and G3-4
 *
 * G1-2: "A Whole Speech!" — first full speech with picture scaffold cards (teacher-led)
 * G3-4: "Full Formal Speech" — Hook + Your Point + 3x PIE + Conclusion (3-4 min)
 *
 * Run: node scripts/patch-public-speaking-w8.mjs
 */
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

const G12_ID = '816424a3-dd0e-4f8f-a61a-6cf14076dfd7'
const G34_ID = '1f421488-c202-4943-99d1-02b55d1be3a9'

// ── G1-2: A Whole Speech! ────────────────────────────────────────────────────
const g12Meta = {
  weekWord: 'Conclude',
  weekWordDef: 'to bring something to an end with a strong final statement',
  timeLimit: 90,  // 1.5 min practice timer
  tip: 'End every speech with a BIG finish — your last words are what people remember most!',
  tipIcon: '🏁',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 8 — A Whole Speech!' WHERE id = ${G12_ID}`
console.log('✅ G1-2 public speaking metadata updated')

// ── G3-4: Full Formal Speech ─────────────────────────────────────────────────
const g34Meta = {
  weekWord: 'Credibility',
  weekWordDef: 'the quality of being trusted and believed by your audience',
  prompt: 'Deliver your first full formal speech! Use the structure: Hook → Your Point → 3 PIE body paragraphs → Conclusion. Trust your preparation — you\'ve got this.',
  timeLimit: 210,  // 3.5 min
  structure: [
    'Hook — grab attention with a bold question, surprising fact, or short story',
    'Your Point — state your central argument in one clear sentence',
    'Body — make 3 separate points, each with Point + Illustration + Explanation (PIE)',
    'Conclusion — restate your point and end with a memorable closing line',
  ],
  tip: 'Use only a brief outline — no full script. Your preparation will carry you. Pausing feels longer to you than to your audience!',
  tipIcon: '📋',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 8 — Full Formal Speech' WHERE id = ${G34_ID}`
console.log('✅ G3-4 public speaking metadata updated')

// ── Verify ───────────────────────────────────────────────────────────────────
for (const [label, id] of [['G1-2', G12_ID], ['G3-4', G34_ID]]) {
  const [row] = await sql`SELECT title, metadata FROM content_items WHERE id = ${id}`
  console.log(`\n${label}: ${row.title}`)
  console.log(`  weekWord: ${row.metadata.weekWord}`)
  console.log(`  timeLimit: ${row.metadata.timeLimit}s`)
  if (row.metadata.prompt) console.log(`  prompt: ${row.metadata.prompt.substring(0, 80)}...`)
  if (row.metadata.structure) console.log(`  structure: ${row.metadata.structure.length} steps`)
}

await sql.end()
console.log('\n🎤 Done!')
