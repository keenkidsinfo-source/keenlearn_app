/**
 * patch-coding-w8-v2.mjs
 * Fixes W8 coding metadata for both grade bands by targeting the EXACT day IDs
 * from the deployed curriculum (not just grade_band + week_number which may match
 * multiple curricula and pick the wrong one).
 *
 * G1-2 day ID: ff3a4c27-b72f-4a1c-bcc9-fe50971ab541
 * G3-4 day ID: dae41f97-cda5-4be4-a838-2bf3151bbec3
 *
 * Uses a full metadata REPLACE (not ||) to bypass any legacy numeric-key metadata.
 *
 * Run: node scripts/patch-coding-w8-v2.mjs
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

// ── Exact day IDs from the deployed curriculum ───────────────────────────────
const G12_DAY_ID = 'ff3a4c27-b72f-4a1c-bcc9-fe50971ab541'
const G34_DAY_ID = 'dae41f97-cda5-4be4-a838-2bf3151bbec3'

// ── G1-2 content ────────────────────────────────────────────────────────────

const g12TutorialSteps = [
  {
    title: '🍂 Things fall DOWN in Scratch!',
    explanation: 'You already know gravity pulls things down! But Scratch doesn\'t have gravity built in — we have to add it ourselves with just 2 blocks.',
    tryThis: 'Click "Events" → drag out "when 🚩 clicked". Click "Control" → drag "forever" under it. Click "Motion" → drag "change y by 10" inside the forever. Change 10 to -5. Press 🚩 — the cat falls!',
    showMiniEditor: true,
    conceptVisual: 'gravity',
    quiz: {
      question: 'What does "change y by -5" do to your character?',
      choices: ['Makes them move left', 'Makes them fall down', 'Makes them jump up'],
      correct: 1,
    },
  },
  {
    title: '🚀 Press SPACE to Jump!',
    explanation: 'To jump, we move the cat UP really fast when you press SPACE. Try adding a jump block!',
    tryThis: 'Click "Events" → drag "when [space] key pressed". Click "Motion" → drag "change y by 10" under it. Change 10 to 80. Press SPACE — the cat jumps up!',
    showMiniEditor: true,
    conceptVisual: null,
    quiz: {
      question: 'To make your character jump UP, you change y by a:',
      choices: ['Negative number (like -80)', 'Positive number (like 80)', 'Zero'],
      correct: 1,
    },
  },
  {
    title: '🌿 Landing on Platforms',
    explanation: 'When your character touches the green platform, they should stop falling. We check this every frame — if touching green, stop!',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'collision',
    quiz: {
      question: 'What colour should your platform be so the "touching colour" block works?',
      choices: ['Red', 'Blue', 'Green'],
      correct: 2,
    },
  },
]

const g12Steps = [
  '🎮 Step 1 — Pick your character!\nClick the cat icon (bottom right) → Choose a Sprite. Pick any animal or character you like! Then click the Stage icon → Choose a Backdrop. Pick "Jungle" or "Forest".',
  '⬅️➡️ Step 2 — Move left and right\nClick your character sprite. Add:\n• when 🚩 clicked → forever → if [right arrow] key pressed → change x by 5\n• when 🚩 clicked → forever → if [left arrow] key pressed → change x by -5\nPress 🚩 and try the arrow keys!',
  '🌍 Step 3 — Add gravity\nStill on your character. Add a NEW stack:\n• when 🚩 clicked → forever → change y by -5\nPress 🚩 — your character falls! (Don\'t worry, we\'ll add platforms next.)',
  '🟩 Step 4 — Draw platforms\nClick the Paint icon (new sprite) → Use the Rectangle tool → pick GREEN → draw 3 or 4 platforms. Click the ✓ to finish. Name this sprite "Platform".',
  '🛑 Step 5 — Land on platforms\nBack on your character sprite, inside the forever loop from Step 3, add:\n• if <touching color [green]?> then → change y by 5\nNow your character lands on the green platforms!',
  '⭐ Step 6 — Collect stars!\nAdd a new sprite → choose "Star". Add to Star:\n• when 🚩 clicked → forever → if <touching [your character]?> then → hide → change [Score] by 1\nVariables → Make a Variable → name it "Score". Press 🚩 — collect the star!',
]

const g12Challenges = [
  {
    id: 'c1-color',
    title: '🎨 Challenge 1 — Colour Your Character',
    hint: 'Make your character your favourite colour!',
    tips: [
      'Click your character sprite',
      'Click the Costumes tab (top left)',
      'Click the Fill tool (paint bucket)',
      'Pick your favourite colour',
      'Click on your character to repaint them',
      '✅ Press 🚩 — your colourful character appears!',
    ],
  },
  {
    id: 'c2-backdrop',
    title: '🌅 Challenge 2 — New Jungle',
    hint: 'Swap the backdrop to a totally different jungle or world!',
    tips: [
      'Click the Stage (bottom right, behind the sprites)',
      'Click the Backdrops tab',
      'Click "Choose a Backdrop" (bottom left)',
      'Pick any backdrop — try "Jungle", "Space", or "Underwater"',
      '✅ Press 🚩 — brand new world!',
    ],
  },
  {
    id: 'c3-sound',
    title: '💥 Challenge 3 — Jump Sound',
    hint: 'Add a boing or whoosh when you press SPACE to jump!',
    tips: [
      'Click your character sprite',
      'Click the Sounds tab (top)',
      'Click the speaker icon (bottom left) → search "boing" or "pop"',
      'Click a sound to preview → click to add it',
      'Go back to Code tab',
      'Find "when [space] key pressed" → add SOUND ▸ "play sound [boing] until done" at the top',
      '✅ Press SPACE — boing! 🎵',
    ],
  },
  {
    id: 'c4-score-display',
    title: '🏆 Challenge 4 — Big Score',
    hint: 'Make more stars appear so you can get a high score!',
    tips: [
      'Right-click your Star sprite → Duplicate (make 3 or 4 copies)',
      'Drag each copy to a different platform',
      'Each one already has the same code — it will work automatically!',
      '✅ Press 🚩 — collect them all for a high score!',
    ],
  },
]

// ── G3-4 content ────────────────────────────────────────────────────────────

const g34TutorialSteps = [
  {
    title: '📦 Meet yVelocity — your falling speed',
    explanation: 'Instead of just moving the character down by a fixed amount, we store the falling SPEED in a variable called yVelocity. Each frame, yVelocity gets a little bigger (gravity pulls harder), and we move the character by that amount. This makes jumping feel smooth and real.',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'variable',
    quiz: {
      question: 'What happens to yVelocity each frame as your character falls?',
      choices: ['It stays the same', 'It gets smaller (more negative)', 'It resets to zero'],
      correct: 1,
    },
  },
  {
    title: '🛑 Smooth landing with collision detection',
    explanation: 'Every frame, we check: is the character touching the platform AND falling (yVelocity < 0)? If yes, we snap them to the top of the platform and set yVelocity to 0. This stops the fall cleanly without passing through the floor.',
    tryThis: 'Try adding: when 🚩 clicked → set [yVelocity] to 0 → forever → change yVelocity by -1 → change y by yVelocity. Watch the cat accelerate downward — that\'s real gravity simulation!',
    showMiniEditor: true,
    conceptVisual: 'collision',
    quiz: {
      question: 'Why do we check "yVelocity < 0" before stopping on a platform?',
      choices: ['To allow jumping through the platform from below', 'To make the character faster', 'To reset the score'],
      correct: 0,
    },
  },
]

const g34Steps = [
  '🎮 Step 1 — Setup\nPick a character sprite. Pick a jungle backdrop. Make a Variable called "yVelocity". Set it to 0 when 🚩 clicked.',
  '🌍 Step 2 — Gravity with yVelocity\nAdd to your character:\n• when 🚩 clicked → forever:\n  → change [yVelocity] by -1\n  → change y by yVelocity\nPress 🚩 — character falls and accelerates. That\'s real gravity!',
  '⬅️➡️ Step 3 — Move + Jump\nAdd new stacks:\n• when [left arrow] pressed → change x by -8\n• when [right arrow] pressed → change x by 8\n• when [space] pressed → if <yVelocity = 0> then → set [yVelocity] to 12\n(Can only jump from the ground — no flying!)',
  '🟩 Step 4 — Draw platforms\nNew sprite → Paint → Rectangle tool → green → draw 3 platforms at different heights. Name it "Platform". Your character falls straight through for now — next step fixes it.',
  '🛑 Step 5 — Platform collision\nInside the forever loop (after changing y), add:\n• if <touching [Platform]?> and <yVelocity < 0> then:\n  → set [yVelocity] to 0\n  → change y by 3  (nudge up to sit on top)\nNow landing works — jump between platforms!',
  '👾 Step 6 — Enemy + Lives\nMake a Variable "Lives" → set to 3 when 🚩 clicked.\nNew sprite → pick an enemy (bat, ghost, etc).\nAdd to enemy:\n• when 🚩 clicked → forever → move 3 steps → if on edge, bounce\nAdd to your character:\n• forever → if <touching [enemy]?> then → change [Lives] by -1 → go to x:0 y:50 → wait 1 sec\n• forever → if <Lives = 0> then → say "Game Over!" → stop all',
]

const g34Challenges = [
  {
    id: 'c1-double-jump',
    title: '🦅 Challenge 1 — Double Jump',
    hint: 'Let the player jump once in the air too!',
    tips: [
      'Make a Variable called "jumpsLeft" → set to 2 when 🚩 clicked',
      'Change "when [space] pressed" to:\n  if <jumpsLeft > 0> then\n    set [yVelocity] to 12\n    change [jumpsLeft] by -1',
      'In the platform collision block, also add: set [jumpsLeft] to 2 (resets on landing)',
      '✅ Press SPACE twice in the air — double jump!',
    ],
  },
  {
    id: 'c2-moving-platform',
    title: '🚂 Challenge 2 — Moving Platform',
    hint: 'Make one platform slide back and forth!',
    tips: [
      'Right-click Platform → Duplicate (so you have Platform2)',
      'Add to Platform2: when 🚩 clicked → forever → move 2 steps → if on edge, bounce',
      'Your character should land on it as it moves — the collision code handles it!',
      '✅ Try jumping onto the moving platform!',
    ],
  },
  {
    id: 'c3-coins',
    title: '⭐ Challenge 3 — Coins',
    hint: 'Add coins to collect for a score!',
    tips: [
      'New sprite → choose "Star" or draw a coin circle',
      'Make a Variable "Score" → set to 0 when 🚩 clicked',
      'Add to coin: when 🚩 clicked → forever → if <touching [your character]?> then → hide → change [Score] by 10',
      'Duplicate the coin and place them on platforms',
      '✅ Press 🚩 — collect coins for points!',
    ],
  },
  {
    id: 'c4-level-up',
    title: '🔥 Challenge 4 — Speed Up!',
    hint: 'Make the game get harder as your score increases!',
    tips: [
      'Add to your enemy sprite, inside the forever loop:',
      'Replace "move 3 steps" with "move (3 + Score/20) steps"',
      'This makes the enemy speed up as your score grows',
      '✅ The higher your score, the faster the enemy!',
    ],
  },
]

// ── Fetch content items by exact day ID ─────────────────────────────────────

console.log('🔍 Fetching content items by exact day ID...\n')

const [g12Row] = await sql`
  SELECT ci.id AS content_item_id, ci.title, ci.metadata,
         cc.id AS curriculum_content_id,
         cd.id AS day_id, c.grade_band, c.week_number
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE cd.id = ${G12_DAY_ID}
  ORDER BY cc.order_index
  LIMIT 1
`

const [g34Row] = await sql`
  SELECT ci.id AS content_item_id, ci.title, ci.metadata,
         cc.id AS curriculum_content_id,
         cd.id AS day_id, c.grade_band, c.week_number
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE cd.id = ${G34_DAY_ID}
  ORDER BY cc.order_index
  LIMIT 1
`

if (!g12Row) {
  console.error(`❌ No content item found for G1-2 day ${G12_DAY_ID}`)
  process.exit(1)
}
if (!g34Row) {
  console.error(`❌ No content item found for G3-4 day ${G34_DAY_ID}`)
  process.exit(1)
}

console.log(`📋 G1-2: "${g12Row.title}" (${g12Row.grade_band} W${g12Row.week_number})`)
console.log(`   content_item_id: ${g12Row.content_item_id}`)
console.log(`   existing meta keys: ${JSON.stringify(Object.keys(g12Row.metadata ?? {}))}`)
console.log()
console.log(`📋 G3-4: "${g34Row.title}" (${g34Row.grade_band} W${g34Row.week_number})`)
console.log(`   content_item_id: ${g34Row.content_item_id}`)
console.log(`   existing meta keys: ${JSON.stringify(Object.keys(g34Row.metadata ?? {}))}`)
console.log()

// ── Update G1-2 — full replacement of metadata ───────────────────────────────
// Using a complete object (not ||) to guarantee the result regardless of what
// the existing metadata looks like.

const g12Meta = {
  language: 'scratch',
  starterUrl: '/scratch-starters/jungle-jump-starter.sb3',
  tutorialSteps: g12TutorialSteps,
  steps: g12Steps,
  challenges: g12Challenges,
}

await sql`
  UPDATE content_items
  SET metadata = ${sql.json(g12Meta)}
  WHERE id = ${g12Row.content_item_id}
`

// Verify
const [g12Check] = await sql`SELECT metadata FROM content_items WHERE id = ${g12Row.content_item_id}`
console.log(`✅ G1-2 updated — "${g12Row.title}"`)
console.log(`   ${g12TutorialSteps.length} tutorial steps, ${g12Steps.length} steps, ${g12Challenges.length} challenges`)
console.log(`   new meta keys: ${JSON.stringify(Object.keys(g12Check.metadata ?? {}))}`)
console.log(`   tutorialSteps count: ${g12Check.metadata?.tutorialSteps?.length ?? 'MISSING!'}`)
console.log(`   Preview: /coding/day/${G12_DAY_ID}?tutorial=1\n`)

// ── Update G3-4 — full replacement of metadata ───────────────────────────────

const g34Meta = {
  language: 'scratch',
  starterUrl: '/scratch-starters/jungle-jump-starter.sb3',
  tutorialSteps: g34TutorialSteps,
  steps: g34Steps,
  challenges: g34Challenges,
}

await sql`
  UPDATE content_items
  SET metadata = ${sql.json(g34Meta)}
  WHERE id = ${g34Row.content_item_id}
`

// Verify
const [g34Check] = await sql`SELECT metadata FROM content_items WHERE id = ${g34Row.content_item_id}`
console.log(`✅ G3-4 updated — "${g34Row.title}"`)
console.log(`   ${g34TutorialSteps.length} tutorial steps, ${g34Steps.length} steps, ${g34Challenges.length} challenges`)
console.log(`   new meta keys: ${JSON.stringify(Object.keys(g34Check.metadata ?? {}))}`)
console.log(`   tutorialSteps count: ${g34Check.metadata?.tutorialSteps?.length ?? 'MISSING!'}`)
console.log(`   Preview: /coding/day/${G34_DAY_ID}?tutorial=1\n`)

console.log('🎮 Done! Both grade bands patched with exact day-ID targeting.')
console.log('📌 Students see tutorial automatically on first visit.')
console.log('📌 Add ?tutorial=1 to preview it as teacher.')

await sql.end()
