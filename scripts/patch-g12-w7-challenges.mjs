/**
 * patch-g12-w7-challenges.mjs
 * Adds fun challenges to G1-2 W7 coding — teacher unlocks them one at a time.
 * DB-only, takes effect on next page refresh.
 *
 * Run: node scripts/patch-g12-w7-challenges.mjs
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

const g12Challenges = [
  {
    id: 'c1-color',
    title: '🎨 Challenge 1 — Paint Your Kart',
    hint: 'Make your kart YOUR color! Change it in the Costumes tab.',
    blocks: [
      'Click your Kart sprite (bottom-left)',
      'Click the Costumes tab (top-left)',
      'Click the Fill tool (bucket icon)',
      'Pick your favourite color from the palette',
      'Click on the kart body to repaint it',
      '✅ Press 🚩 — your custom colored kart appears!',
    ],
  },
  {
    id: 'c2-backdrop',
    title: '🌆 Challenge 2 — New Arena',
    hint: 'Swap the backdrop to give your game a totally different feel!',
    blocks: [
      'Click the Stage (bottom-right corner, behind the sprites)',
      'Click the Backdrops tab',
      'Click "Choose a Backdrop" (bottom-left icon)',
      'Pick any backdrop you like — try "Space", "Baseball 1", or "Neon Tunnel"',
      '✅ Press 🚩 — your game has a brand new arena!',
    ],
  },
  {
    id: 'c3-sound',
    title: '💥 Challenge 3 — Fire Sound',
    hint: 'Add a BOOM or ZAP when you press Space to fire!',
    blocks: [
      'Click your Ball sprite',
      'Click the Sounds tab (top)',
      'Click the speaker icon (bottom-left) → search "zap" or "laser"',
      'Click a sound to preview it → click to add it',
      'Go back to Code tab',
      'Find "when [space] key pressed" → add SOUND ▸ "play sound [zap] until done" at the top',
      '✅ Press Space — BOOM! 💥',
    ],
  },
  {
    id: 'c4-lives',
    title: '❤️ Challenge 4 — Lives',
    hint: 'Make the enemy dangerous! If it touches your kart, you lose a life.',
    blocks: [
      'VARIABLES → "Make a Variable" → type "Lives" → OK',
      'Click Kart → "when 🚩 clicked" → add: set Lives to 3',
      'Click Enemy → inside the forever loop, add:',
      '  if <touching [Kart]?> then',
      '    change Lives by -1',
      '    go to x: (pick random) y: (pick random)',
      'Click Kart → NEW stack: "when 🚩 clicked" → forever → if <Lives = 0> → say "Game Over! 💥" 2 secs → stop all',
      '✅ Watch your lives go down each time the enemy hits you!',
    ],
  },
]

const [g12Item] = await sql`
  SELECT ci.id, ci.metadata
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g1-2' AND c.week_number = 7 AND cd.subject = 'coding'
  LIMIT 1
`

if (!g12Item) {
  console.error('❌ G1-2 W7 coding content item not found')
  process.exit(1)
}

const meta = { ...(g12Item.metadata ?? {}), challenges: g12Challenges }
await sql`UPDATE content_items SET metadata = ${meta} WHERE id = ${g12Item.id}`

console.log(`✅ G1-2 W7: ${g12Challenges.length} challenges added — students refresh to see them`)
console.log('   Unlock from teacher dashboard → student row → Challenges')
await sql.end()
