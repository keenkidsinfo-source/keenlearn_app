import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim()
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const today = new Date()
const pad = n => String(n).padStart(2, '0')
const todayStr = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`
console.log('Today:', todayStr)

// Show all classroom_curriculum rows with their week number + start date
const rows = await sql`
  SELECT cc.id, cc.classroom_id, cl.name as classroom_name,
         c.week_number, c.grade_band,
         cc.week_start_date
  FROM classroom_curriculum cc
  JOIN curriculum c ON c.id = cc.curriculum_id
  JOIN classrooms cl ON cl.id = cc.classroom_id
  ORDER BY c.grade_band, c.week_number
`
console.log('\nAll classroom_curriculum rows:')
console.table(rows.map(r => ({
  classroom: r.classroom_name,
  grade: r.grade_band,
  week: r.week_number,
  start_date: r.week_start_date,
  active: r.week_start_date <= todayStr ? '✅' : '❌ future'
})))

// Show what week each classroom resolves to right now
const classrooms = [...new Set(rows.map(r => r.classroom_id))]
for (const cid of classrooms) {
  const [active] = await sql`
    SELECT c.week_number, c.grade_band, cc.week_start_date
    FROM classroom_curriculum cc
    JOIN curriculum c ON c.id = cc.curriculum_id
    WHERE cc.classroom_id = ${cid}
      AND cc.week_start_date <= ${todayStr}
    ORDER BY cc.week_start_date DESC
    LIMIT 1
  `
  const cname = rows.find(r => r.classroom_id === cid)?.classroom_name
  console.log(`\n${cname}: resolves to W${active?.week_number ?? '?'} (${active?.grade_band}) — start: ${active?.week_start_date}`)

  // Check if coding day exists for this week
  if (active) {
    const days = await sql`
      SELECT cd.subject, cd.id
      FROM curriculum_days cd
      JOIN curriculum c ON c.id = cd.curriculum_id
      WHERE c.grade_band = ${active.grade_band}
        AND c.week_number = ${active.week_number}
      ORDER BY cd.subject
    `
    console.log('  Subjects:', days.map(d => d.subject).join(', ') || '(none)')
  }
}

await sql.end()
