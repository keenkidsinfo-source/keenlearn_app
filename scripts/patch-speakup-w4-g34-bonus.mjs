/**
 * patch-speakup-w4-g34-bonus.mjs
 * Adds "Redo with Anchor" bonus activity to G3-4 W4 speaking session plan.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-speakup-w4-g34-bonus.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL)

const bonusSegment = {
  startMin: 60, endMin: 70,
  label: 'BONUS', emoji: '⚡', title: 'Redo with Anchor',
  steps: [
    {
      time: '60:00',
      action: 'If time allows: "Before we close — everyone redoes just their first 30 seconds. Same topic, same opening. But this time: full ritual. Anchor word silently → Brave Breath → feet planted → eye contact with three people → pause → then begin." Run back-to-back, no feedback between students. Keep it fast — 30 seconds each.',
    },
    {
      time: '68:00',
      action: '"Hands up if that felt different from the first time. What changed?" Take 3–4 answers. Tie it back: "The ritual isn\'t a trick — it\'s a physical cue that tells your brain to switch into speaker mode. That\'s exactly what professional speakers do before they walk on stage."',
    },
  ],
}

// Find G3-4 W4 speaking content item
const [item] = await sql`
  SELECT ci.id, ci.title, ci.metadata
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE ci.subject = 'public_speaking'
    AND ci.grade_band = 'g3-4'
    AND c.week_number = 4
  ORDER BY ci.created_at DESC LIMIT 1
`

if (!item) {
  console.error('❌ G3-4 W4 speaking content item not found')
  await sql.end(); process.exit(1)
}

console.log(`Found: "${item.title}" (id: ${item.id})`)

const meta = typeof item.metadata === 'string' ? JSON.parse(item.metadata) : item.metadata

// Check if bonus already exists
const alreadyHasBonus = (meta.sessionPlan ?? []).some(s => s.label === 'BONUS')
if (alreadyHasBonus) {
  console.log('⚠️  BONUS segment already exists — no change made.')
  await sql.end(); process.exit(0)
}

const updatedMeta = {
  ...meta,
  sessionPlan: [...(meta.sessionPlan ?? []), bonusSegment],
}

await sql`
  UPDATE content_items
  SET metadata = ${updatedMeta}
  WHERE id = ${item.id}
`

console.log('✅ G3-4 W4 speaking: "Redo with Anchor" bonus segment added to session plan.')
await sql.end()
