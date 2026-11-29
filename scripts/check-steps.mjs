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
const G12 = '1f94536a-7b33-4f73-8f73-c105291987ff'
const G34 = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'

for (const [label, id] of [['G1-2', G12], ['G3-4', G34]]) {
  const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${id}`
  const meta = row.metadata
  console.log(`\n=== ${label} steps (${meta.steps?.length ?? 0} total) ===`)
  if (Array.isArray(meta.steps)) {
    meta.steps.forEach((s, i) => console.log(`\nStep ${i+1}:\n${s}`))
  }
  console.log(`\n--- ${label} g12StopAfter: ${meta.g12StopAfter ?? 'none'} ---`)
}
await sql.end()
