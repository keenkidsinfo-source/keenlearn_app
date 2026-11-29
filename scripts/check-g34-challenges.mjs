import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim(); if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim(); const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })
const G34_ID = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'
const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${G34_ID}`
const challenges = row.metadata.challenges ?? []
console.log(`${challenges.length} challenge(s) found:\n`)
challenges.forEach((c, i) => console.log(`[${i+1}] id: ${c.id}\n    title: ${c.title}\n    tips: ${c.tips?.length ?? 0}\n`))
await sql.end()
