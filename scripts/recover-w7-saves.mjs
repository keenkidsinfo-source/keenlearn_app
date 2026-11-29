/**
 * recover-w7-saves.mjs
 *
 * Attempts to recover W7 G3-4 student saves that were deleted by clear-blank-w7-saves.mjs.
 *
 * Strategy:
 *   1. List all files in Supabase Storage scratch-projects bucket
 *   2. Find UUIDs that have no matching coding_projects row (orphaned = the deleted saves)
 *   3. Download each orphaned file and show its size so you can identify non-starter files
 *   4. New rows in coding_projects exist for students who already got the starter auto-saved
 *      → we CAN re-link an orphaned file if the student's current W7 project is the starter
 *
 * Run: node scripts/recover-w7-saves.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'
import { createClient } from '@supabase/supabase-js'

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
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)

const BUCKET = 'scratch-projects'
const STARTER_SIZE_BYTES = 478003  // kart-smash-w7-starter.sb3 is 478 KB

// ── Step 1: List all files in storage ──────────────────────────────────────────
console.log('Listing all files in scratch-projects bucket...')
const allFiles = []
let offset = 0
while (true) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list('projects', { limit: 1000, offset })
  if (error) { console.error('Storage list error:', error); break }
  if (!data || data.length === 0) break
  allFiles.push(...data)
  if (data.length < 1000) break
  offset += data.length
}
console.log(`Found ${allFiles.length} total files in storage`)

// ── Step 2: Get all current coding_projects IDs ────────────────────────────────
const existing = await sql`SELECT id FROM coding_projects`
const existingIds = new Set(existing.map(r => r.id))

// ── Step 3: Find orphaned files ────────────────────────────────────────────────
const orphaned = allFiles.filter(f => {
  const id = f.name.replace('.sb3', '')
  return !existingIds.has(id)
})
console.log(`\nOrphaned files (in storage, not in DB): ${orphaned.length}`)

if (orphaned.length === 0) {
  console.log('Nothing to recover.')
  await sql.end()
  process.exit(0)
}

// ── Step 4: Get current W7 G3-4 students and their projects ───────────────────
const w7Students = await sql`
  SELECT cp.id as project_id, cp.student_id, cp.r2_key, cp.last_saved_at,
         u.name as student_name,
         pg_column_size(cp.project_data) as inline_size
  FROM coding_projects cp
  JOIN users u ON u.id = cp.student_id
  WHERE cp.curriculum_content_id IN (
    SELECT cc.id FROM curriculum_content cc
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.grade_band = 'g3-4' AND c.week_number = 7 AND cd.subject = 'coding'
  )
  ORDER BY u.name
`
console.log(`\nCurrent W7 G3-4 project saves in DB: ${w7Students.length}`)
for (const s of w7Students) {
  console.log(`  ${s.student_name} (${s.student_id}): project_id=${s.project_id}, saved=${s.last_saved_at}`)
}

// ── Step 5: Download and measure orphaned files ────────────────────────────────
console.log('\nDownloading orphaned files to check sizes...')
mkdirSync('recovery-output', { recursive: true })

const recoverable = []
for (const f of orphaned) {
  const path = `projects/${f.name}`
  const { data, error } = await supabase.storage.from(BUCKET).download(path)
  if (error || !data) {
    console.log(`  ⚠ Could not download ${f.name}: ${error?.message}`)
    continue
  }
  const buf = Buffer.from(await data.arrayBuffer())
  const sizeKb = Math.round(buf.length / 1024)
  const isStarterSize = Math.abs(buf.length - STARTER_SIZE_BYTES) < 5000  // within 5KB of starter
  const isBlank = buf.length < 50000  // very small = probably blank cat

  if (!isBlank && !isStarterSize) {
    // This is likely real student work
    const outPath = `recovery-output/${f.name}`
    writeFileSync(outPath, buf)
    recoverable.push({ name: f.name, sizeKb, path: outPath })
    console.log(`  ✅ REAL WORK: ${f.name} — ${sizeKb} KB → saved to ${outPath}`)
  } else {
    console.log(`  ⏭  Skipping ${f.name} — ${sizeKb} KB (${isBlank ? 'blank' : 'starter size'})`)
  }
}

console.log(`\n=== Recovery Summary ===`)
console.log(`${recoverable.length} files that look like real student work:`)
for (const r of recoverable) {
  console.log(`  ${r.name} — ${r.sizeKb} KB → ${r.path}`)
}

if (recoverable.length > 0) {
  console.log('\n⚠️  Manual step needed: these .sb3 files are in recovery-output/')
  console.log('   Open each in Scratch to identify which student it belongs to')
  console.log('   (look at sprite names, backdrop, variable names the student added)')
  console.log('   Then use the restore command below to relink it:')
  console.log('')
  for (const r of recoverable) {
    const projectId = r.name.replace('.sb3', '')
    console.log(`   # To restore ${r.name} for a student:`)
    console.log(`   # UPDATE coding_projects SET r2_key = 'projects/${r.name}' WHERE id = '<new_project_id_for_that_student>'`)
    console.log(`   # (replace <new_project_id_for_that_student> with the project_id from the list above)`)
  }
}

await sql.end()
