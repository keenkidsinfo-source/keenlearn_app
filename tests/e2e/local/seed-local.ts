/**
 * Local-only synthetic classroom for E2E and the publisher dry run.
 * Mirrors the production shape (scripts/seed.ts schedules, the W12/W13 seed
 * scripts, and the W14–W16 placeholder weeks from scripts/seed-w13-w16.mjs)
 * with synthetic schools, classrooms and students. No real child data.
 *
 * Refuses to run unless DATABASE_URL points at localhost.
 *   npx tsx tests/e2e/local/seed-local.ts
 * Writes the synthetic logins to $KK_LOCAL_LOGINS (default: ./test-results/local-logins.json, git-ignored).
 */
import postgres from 'postgres'
import JSZip from 'jszip'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { randomInt } from 'node:crypto'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const host = new URL(url).hostname
if (host !== 'localhost' && host !== '127.0.0.1') throw new Error(`seed-local refuses to touch ${host}`)

const sql = postgres(url, { ssl: false, max: 1, onnotice: () => {} })

const SCHOOLS = [
  { name: 'Local Mattos (synthetic)', slug: 'local-mattos', coding: 2, surname: 'Mattos' },
  { name: 'Local Sinnott (synthetic)', slug: 'local-sinnott', coding: 1, surname: 'Sinnott' },
  // Same weeks, all in the past: students only open weeks that have started,
  // so the play-through tests for Weeks 15–16 run here.
  { name: 'Local Archive (synthetic)', slug: 'local-archive', coding: 1, surname: 'Archive', past: true },
]
const PAST_START = (i: number) => new Date(Date.UTC(2026, 9, 5 + 7 * i)).toISOString().slice(0, 10) // Oct 5, 12, …
const WEEKS = [
  { n: 12, start: '2026-11-16' },
  { n: 13, start: '2026-11-30' },
  { n: 14, start: '2026-12-02' },
  { n: 15, start: '2026-12-09' },
  { n: 16, start: '2026-12-16' },
]
const pin = () => String(randomInt(1000, 10000))

async function sb3DataUrl(path: string, edit?: (p: any) => void): Promise<string> {
  const zip = await JSZip.loadAsync(readFileSync(resolve(path)))
  if (edit) {
    const project = JSON.parse(await zip.file('project.json')!.async('string'))
    edit(project)
    zip.file('project.json', JSON.stringify(project))
  }
  const b64 = await zip.generateAsync({ type: 'base64' })
  return `data:application/zip;base64,${b64}`
}

async function main() {
  await sql.begin(async tx => {
    await tx`TRUNCATE achievements, coding_projects, student_sessions, classroom_curriculum, curriculum_content,
             content_items, curriculum_days, curriculum, classroom_teachers, users, classrooms, school_schedule, schools CASCADE`
  })

  const logins: Record<string, { lastName: string; firstName: string; pin: string; band: string; school: string }> = {}
  const classroomIds: Record<string, string> = {}

  for (const s of SCHOOLS) {
    const [school] = await sql`INSERT INTO schools (name, slug) VALUES (${s.name}, ${s.slug}) RETURNING id`
    const schedule = s.coding === 2
      ? ['build', 'coding', 'public_speaking', 'science', 'free_build']
      : ['coding', 'build', 'public_speaking', 'science', 'free_build']
    for (let d = 1; d <= 5; d++) await sql`INSERT INTO school_schedule (school_id, day_of_week, subject) VALUES (${school.id}, ${d}, ${schedule[d - 1]})`
    for (const band of ['g1-2', 'g3-4']) {
      const code = `L${s.slug.slice(6, 9).toUpperCase()}${band === 'g1-2' ? '12' : '34'}`
      const [cr] = await sql`INSERT INTO classrooms (school_id, name, grade_level, grade_band, access_code)
        VALUES (${school.id}, ${`${s.name.split(' (')[0]} ${band.toUpperCase()}`}, ${band === 'g1-2' ? '1' : '3'}, ${band}, ${code}) RETURNING id`
      classroomIds[`${s.slug}:${band}`] = cr.id
      for (const first of ['Ada', 'Ben']) {
        const last = `Synth${s.surname}${band === 'g1-2' ? 'Junior' : 'Senior'}`
        const p = pin()
        await sql`INSERT INTO users (school_id, classroom_id, name, display_name, role, pin)
          VALUES (${school.id}, ${cr.id}, ${`${first} ${last}`}, ${first}, 'student', ${p})`
        logins[`${s.slug}:${band}:${first}`] = { lastName: last, firstName: first, pin: p, band, school: s.slug }
      }
    }
  }

  // Curriculum per band, six-day layout as in the weekly seed scripts.
  const skiMeta = (band: string) => ({
    language: 'scratch', challenge: 'Ski to the Lodge!', tagline: 'Steer the skier, dodge, reach the lodge.',
    teacherOnly: false, starterUrl: band === 'g1-2' ? '/scratch-starters/Ski_Starter_G12.sb3' : '/scratch-starters/Ski_Starter_G34.sb3',
    noStarterFallback: true, levels: [], challenges: [],
    steps: ['DEMO 1 — Open the starter ⛷️\nTeacher shows: load the starter.', 'DEMO 2 — Skier starts left 🎿\nGreen flag → go to x -180, y 0.',
      'DEMO 3 — Lives and Distance ❤️\nSet Lives to 3 and Distance to 0.'],
  })
  const codingIds: Record<string, string> = {}
  for (const band of ['g1-2', 'g3-4']) {
    for (const w of WEEKS) {
      const [c] = await sql`INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
        VALUES (${`Week ${w.n}`}, ${band}, ${w.n}, ${`Week ${w.n}`}, true) RETURNING id`
      const days: [number, string, string, unknown][] = [
        [1, 'build', `Week ${w.n} Build`, null],
        [2, 'coding', w.n === 13 ? 'Ski to the Lodge!' : w.n === 12 ? 'Thanksgiving Feast' : `Week ${w.n} Coding`,
          w.n === 13 ? skiMeta(band) : w.n === 12 ? { language: 'scratch', starterUrl: `/scratch-starters/Thanksgiving_Feast_Starter_${band === 'g1-2' ? 'G12' : 'G34'}.sb3`, noStarterFallback: true, steps: ['DEMO 1 — Open the kitchen'], levels: [], challenges: [] } : null],
        [3, 'public_speaking', `Week ${w.n} Public Speaking`, null],
        [4, 'science', `Week ${w.n} Science`, null],
        [5, 'free_build', 'Free Build Friday', null],
        [4, 'math', `Week ${w.n} Math`, null],
      ]
      for (const [dow, subject, theme, meta] of days) {
        const [d] = await sql`INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme) VALUES (${c.id}, ${dow}, ${subject}, ${theme}) RETURNING id`
        const [i] = await sql`INSERT INTO content_items (subject, type, title, description, grade_band, step_count, metadata)
          VALUES (${subject}, ${subject === 'coding' ? 'sandbox' : 'illustrated-steps'}, ${theme}, ${'A fun ' + subject + ' activity'}, ${band}, 3, ${meta ? sql.json(meta as never) : null}) RETURNING id`
        const [cc] = await sql`INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index) VALUES (${d.id}, ${i.id}, 1) RETURNING id`
        if (subject === 'coding') codingIds[`${band}:${w.n}`] = cc.id
      }
      for (const s of SCHOOLS) {
        // Production: Week 14 starts on each cohort's coding day (Mon Dec 7 / Tue Dec 8).
        const start = s.past ? PAST_START(WEEKS.indexOf(w)) : w.n === 14 ? (s.coding === 2 ? '2026-12-08' : '2026-12-07') : w.start
        await sql`INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date)
          VALUES (${classroomIds[`${s.slug}:${band}`]}, ${c.id}, ${start})`
      }
    }
  }

  // An older saved project: Ada (Mattos G3-4) saved Week 13 with one say block on the Skier.
  const [ada] = await sql`SELECT id FROM users WHERE name = 'Ada SynthMattosSenior'`
  const old = await sb3DataUrl('public/scratch-starters/Ski_Starter_G34.sb3', p => {
    const skier = p.targets.find((t: any) => t.name === 'Skier')
    skier.blocks = {
      oldhat: { opcode: 'event_whenflagclicked', next: 'oldsay', parent: null, inputs: {}, fields: {}, shadow: false, topLevel: true, x: 40, y: 40 },
      oldsay: { opcode: 'looks_say', next: null, parent: 'oldhat', inputs: { MESSAGE: [1, [10, 'Ready to ski!']] }, fields: {}, shadow: false, topLevel: false },
    }
  })
  await sql`INSERT INTO coding_projects (student_id, curriculum_content_id, title, language, project_data)
    VALUES (${ada.id}, ${codingIds['g3-4:13']}, 'Ski to the Lodge!', 'scratch', ${old})`

  const out = process.env.KK_LOCAL_LOGINS ?? resolve('test-results/local-logins.json')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(logins, null, 2))
  console.log(`Seeded ${Object.keys(logins).length} synthetic students; logins → ${out}`)
}

main().then(() => sql.end()).catch(async e => { console.error(e); await sql.end(); process.exit(1) })
