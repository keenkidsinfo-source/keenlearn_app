/**
 * patch-g34-tutorial-steps.mjs
 * Expands G3-4 tutorial from 2 → 5 concept cards for Jungle Jump
 *
 * Run: node scripts/patch-g34-tutorial-steps.mjs
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim(); if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim(); const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })
const G34_ID = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'

const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${G34_ID}`
const meta = row.metadata

meta.tutorialSteps = [
  {
    title: '📦 Meet yVelocity — your falling number',
    explanation: 'yVelocity is a variable you\'ll create in Step 1. Think of it as a speedometer for moving up and down. When yVelocity is 0, your character is standing still. When it\'s -6, they\'re falling. When it\'s 13, they\'re jumping up fast!',
    conceptVisual: 'variable',
    quiz: {
      question: 'You just jumped! yVelocity = 13. After falling back down and landing on the platform, yVelocity should be...',
      choices: ['Still 13 (jumping)', '0 (stopped on platform)', '-13 (going down fast)'],
      correct: 1,
    },
  },
  {
    title: '🌍 Gravity = yVelocity shrinks every frame',
    explanation: 'In your Step 2 forever loop, you\'ll write: "change yVelocity by -2". This runs every frame! So yVelocity goes: 0 → -2 → -4 → -6 → -8... and "change y by yVelocity" moves your character down faster and faster. That\'s real gravity!',
    quiz: {
      question: 'Which block creates gravity in your platformer?',
      choices: [
        'set yVelocity to 0',
        'change yVelocity by -2',
        'change y by -2',
      ],
      correct: 1,
    },
  },
  {
    title: '🚀 Jumping = set yVelocity to 13!',
    explanation: 'When space is pressed, you\'ll write: "set yVelocity to 13". Suddenly yVelocity goes positive — and "change y by yVelocity" moves your character UP. But gravity runs every frame too: 13 → 11 → 9 → 7 → ... → 0 → -2 → they fall back. One loop does it all!\n\n⚠️ IMPORTANT: Use the oval "key [space] pressed?" block inside your loop — NOT the hat block at the top!',
    quiz: {
      question: 'Which block correctly checks for spacebar INSIDE a forever loop?',
      choices: [
        'when [space ▼] pressed  (hat block at the top)',
        'key [space ▼] pressed?  (oval reporter inside loop)',
        'if [space] = true  (doesn\'t exist in Scratch)',
      ],
      correct: 1,
    },
  },
  {
    title: '🛑 Landing = undo the fall exactly',
    explanation: 'When you touch the Platform, your character may have already fallen 2 or 3 pixels INTO it. The trick: "change y by (0 - yVelocity)" reverses that exact amount. If yVelocity was -3, this adds +3 — pushing you right back up to the surface with no jitter. Then "set yVelocity to 0" stops falling.',
    conceptVisual: 'collision',
    quiz: {
      question: 'yVelocity = -4 and you just touched the platform. What does "change y by (0 - yVelocity)" do?',
      choices: [
        'Moves your character DOWN 4 more pixels',
        'Moves your character UP 4 pixels (back to surface)',
        'Sets yVelocity to zero',
      ],
      correct: 1,
    },
  },
  {
    title: '🔁 Block ORDER inside the loop matters!',
    explanation: 'Your forever loop must run in this order:\n1️⃣ change yVelocity by -2  ← gravity\n2️⃣ change y by (yVelocity)  ← move\n3️⃣ if touching Platform? → undo fall  ← land\n4️⃣ if key space? and yVelocity = 0 → jump  ← jump\n\nIf jump check (#4) comes BEFORE the platform check (#3), yVelocity is never reset to 0 on the same frame — so jump never fires! Get this order right and everything just works.',
    quiz: {
      question: 'What should come RIGHT AFTER "change y by (yVelocity)" in your forever loop?',
      choices: [
        'The jump check: if key [space] pressed?',
        'The platform collision: if touching [Platform]?',
        'The gravity: change yVelocity by -2',
      ],
      correct: 1,
    },
  },
]

await sql`UPDATE content_items SET metadata = ${sql.json(meta)} WHERE id = ${G34_ID}`

const [check] = await sql`SELECT metadata FROM content_items WHERE id = ${G34_ID}`
const ts = check.metadata.tutorialSteps
console.log(`✅ G3-4 tutorialSteps updated: ${ts.length} steps`)
ts.forEach((s, i) => console.log(`   [${i+1}] ${s.title}`))

await sql.end()
console.log('\n🎉 Done!')
