import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve('/sessions/gallant-zen-franklin/mnt/keenlearn_app/.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('=')
  if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// Check school schedule subjects
const schedule = await sql`SELECT school_id, day_of_week, subject FROM school_schedule ORDER BY school_id, day_of_week`
console.log('School schedule:', schedule.map(r => `day${r.day_of_week}=${r.subject}`).join(', '))

// Check W7 curriculum days
const w7days = await sql`
  SELECT c.grade_band, c.week_number, cd.subject, cd.day_of_week, cd.id
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  WHERE c.week_number = 7
  ORDER BY c.grade_band, cd.day_of_week
`
console.log('\nW7 curriculum days:')
w7days.forEach(r => console.log(` ${r.grade_band} | day${r.day_of_week} | ${r.subject} | ${r.id}`))

// Check classroom assignments
const assigned = await sql`
  SELECT cl.name, cl.grade_band, cur.week_number, cc.week_start_date
  FROM classroom_curriculum cc
  JOIN classrooms cl ON cl.id = cc.classroom_id
  JOIN curriculum cur ON cur.id = cc.curriculum_id
  WHERE cur.week_number = 7
`
console.log('\nW7 classroom assignments:')
assigned.forEach(r => console.log(` ${r.name} (${r.grade_band}) → W${r.week_number} starts ${r.week_start_date}`))

await sql.end()
