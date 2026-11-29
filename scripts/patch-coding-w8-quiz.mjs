/**
 * patch-coding-w8-quiz.mjs
 * Adds quiz questions to the W8 "Jungle Jump" tutorial steps for both grade bands.
 * Safe to re-run — spreads existing metadata so nothing else is wiped.
 *
 * Run: node scripts/patch-coding-w8-quiz.mjs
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

// ── G1-2 tutorial steps WITH quiz ───────────────────────────────────────────

const g12TutorialSteps = [
  {
    title: '🍂 Things fall DOWN in Scratch!',
    explanation: 'You already know gravity pulls things down! But Scratch doesn\'t have gravity built in — we have to add it ourselves with just 2 blocks.',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'gravity',
    quiz: {
      question: 'Which block makes your sprite fall down?',
      choices: [
        'change y by -5',
        'move 10 steps',
        'set x to 0',
      ],
      correct: 0,
    },
  },
  {
    title: '🚀 Press SPACE to Jump!',
    explanation: 'To jump, we move the cat UP really fast when you press SPACE. Try adding a jump block!',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: null,
    quiz: {
      question: 'To make your sprite jump UP, which block do you use?',
      choices: [
        'change y by 80',
        'change x by 80',
        'stop all',
      ],
      correct: 0,
    },
  },
  {
    title: '🌿 Landing on Platforms',
    explanation: 'When your character touches the green platform, they should stop falling. We check this every frame — if touching green, stop!',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'collision',
    quiz: {
      question: 'What should happen when your sprite touches the platform?',
      choices: [
        'Stop falling (change y by 5)',
        'Stop all scripts',
        'Go to x:0 y:0',
      ],
      correct: 0,
    },
  },
]

// ── G3-4 tutorial steps WITH quiz ───────────────────────────────────────────

const g34TutorialSteps = [
  {
    title: '📦 Meet yVelocity — your falling speed',
    explanation: 'Instead of just moving the character down by a fixed amount, we store the falling SPEED in a variable called yVelocity. Each frame, yVelocity gets a little bigger (gravity pulls harder), and we move the character by that amount. This makes jumping feel smooth and real.',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'variable',
    quiz: {
      question: 'What does the yVelocity variable store?',
      choices: [
        'The sprite\'s falling speed',
        'The sprite\'s x position',
        'The sprite\'s costume number',
      ],
      correct: 0,
    },
  },
  {
    title: '🛑 Smooth landing with collision detection',
    explanation: 'Every frame, we check: is the character touching the platform AND falling (yVelocity < 0)? If yes, we snap them to the top of the platform and set yVelocity to 0. This stops the fall cleanly without passing through the floor.',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'collision',
    quiz: {
      question: 'When your sprite touches the platform and yVelocity < 0, what should you do?',
      choices: [
        'Set yVelocity to 0',
        'Stop all scripts',
        'Go to x:0 y:0',
      ],
      correct: 0,
    },
  },
]

// ── Fetch content items ──────────────────────────────────────────────────────

const [g12Item] = await sql`
  SELECT ci.id, ci.title, ci.metadata, cd.id as day_id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g1-2' AND c.week_number = 8 AND cd.subject = 'coding'
  LIMIT 1
`

const [g34Item] = await sql`
  SELECT ci.id, ci.title, ci.metadata, cd.id as day_id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 8 AND cd.subject = 'coding'
  LIMIT 1
`

if (!g12Item) { console.error('❌ G1-2 W8 coding content item not found'); process.exit(1) }
if (!g34Item) { console.error('❌ G3-4 W8 coding content item not found'); process.exit(1) }

// ── Update G1-2 ──────────────────────────────────────────────────────────────

await sql`
  UPDATE content_items
  SET metadata = metadata || ${JSON.stringify({ tutorialSteps: g12TutorialSteps })}::jsonb
  WHERE id = ${g12Item.id}
`
console.log(`✅ G1-2 W8 tutorial steps updated with quiz — "${g12Item.title}"`)
console.log(`   ${g12TutorialSteps.length} steps, each with a quiz question`)
console.log(`   Preview: /coding/day/${g12Item.day_id}?tutorial=1\n`)

// ── Update G3-4 ──────────────────────────────────────────────────────────────

await sql`
  UPDATE content_items
  SET metadata = metadata || ${JSON.stringify({ tutorialSteps: g34TutorialSteps })}::jsonb
  WHERE id = ${g34Item.id}
`
console.log(`✅ G3-4 W8 tutorial steps updated with quiz — "${g34Item.title}"`)
console.log(`   ${g34TutorialSteps.length} steps, each with a quiz question`)
console.log(`   Preview: /coding/day/${g34Item.day_id}?tutorial=1\n`)

console.log('🎮 Done! Students now must answer a question before moving to the next step.')
await sql.end()
