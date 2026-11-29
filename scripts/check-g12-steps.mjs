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
const G12_ID = '1f94536a-7b33-4f73-8f73-c105291987ff'
const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${G12_ID}`
const steps = row.metadata.steps ?? []
steps.forEach((s, i) => {
  console.log(`\n=== G1-2 Step ${i+1} ===`)
  console.log(s)
})
await sql.end()
