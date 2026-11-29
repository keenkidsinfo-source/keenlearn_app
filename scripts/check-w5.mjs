import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve('/sessions/gallant-zen-franklin/mnt/keenlearn_app', '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('=')
  if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["'"]|["'"]$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL)

// Check W5 curriculum days
const days = await sql`
  SELECT c.grade_band, c.week_number, cd.day_of_week, cd.subject, cd.id as day_id,
         cc.week_start_date
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  JOIN classroom_curriculum cc ON cc.curriculum_id = c.id
  WHERE c.week_number = 5
  ORDER BY c.grade_band, cd.day_of_week
  LIMIT 20
`
console.log('W5 curriculum days:')
console.table(days)

// Check specific coding day
const coding = await sql`
  SELECT cd.id, cd.subject, cd.day_of_week, c.grade_band, cc.week_start_date, cc.classroom_id
  FROM curriculum_days cd
  JOIN curriculum c ON c.id = cd.curriculum_id
  JOIN classroom_curriculum cc ON cc.curriculum_id = c.id
  WHERE c.week_number = 5 AND cd.subject = 'coding'
`
console.log('\nW5 coding days:')
console.table(coding)

await sql.end()
