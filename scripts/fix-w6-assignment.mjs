/**
 * fix-w6-assignment.mjs
 * Forces each classroom's week-6 classroom_curriculum row to point to
 * the full Week 6 curriculum (all subjects), overwriting any stale
 * speaking-only or partial assignment left over from earlier seeds.
 *
 * Run: node scripts/fix-w6-assignment.mjs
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

async function run() {
  // Find the correct W6 curricula (one per grade band)
  const curricula = await sql`
    SELECT id, grade_band, week_number
    FROM curriculum
    WHERE week_number = 6
    ORDER BY grade_band
  `

  if (curricula.length === 0) {
    console.error('❌ No week-6 curriculum found — run seed-w6.mjs first')
    process.exit(1)
  }

  for (const cur of curricula) {
    // Verify it has all the expected subjects
    const days = await sql`
      SELECT DISTINCT subject FROM curriculum_days WHERE curriculum_id = ${cur.id}
    `
    console.log(`W6 ${cur.grade_band} (${cur.id}): subjects = ${days.map(d => d.subject).join(', ')}`)
  }

  // For each classroom, upsert the correct W6 assignment
  const classrooms = await sql`
    SELECT id, name, grade_band FROM classrooms
  `

  const pad = n => String(n).padStart(2, '0')

  for (const cls of classrooms) {
    const cur = curricula.find(c => c.grade_band === cls.grade_band)
      ?? curricula.find(c => c.grade_band === 'g1-2')  // fallback
    if (!cur) continue

    // Derive week 6 start from week 5
    const [w5row] = await sql`
      SELECT cc.week_start_date
      FROM classroom_curriculum cc
      JOIN curriculum c ON c.id = cc.curriculum_id
      WHERE cc.classroom_id = ${cls.id}
        AND c.week_number = 5
        AND c.grade_band = ${cls.grade_band}
      ORDER BY cc.week_start_date DESC
      LIMIT 1
    `

    let week6Start
    if (w5row?.week_start_date) {
      const d = new Date(w5row.week_start_date)
      d.setDate(d.getDate() + 7)
      week6Start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    } else {
      week6Start = '2026-10-05'
    }

    // Also check for any existing W6 assignment and delete it first
    await sql`
      DELETE FROM classroom_curriculum
      WHERE classroom_id = ${cls.id}
        AND curriculum_id IN (
          SELECT id FROM curriculum WHERE week_number = 6
        )
    `

    await sql`
      INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
      VALUES (${cls.id}, ${cur.id}, ${week6Start})
    `

    console.log(`✅ ${cls.name} (${cls.grade_band}) → W6 ${cur.id} starts ${week6Start}`)
  }

  await sql.end()
  console.log('\nDone! Reload the teacher dashboard to see Week 6.')
}

run().catch(e => { console.error(e); process.exit(1) })
