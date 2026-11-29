/**
 * patch-coding-w8.mjs
 * Seeds W8 "Jungle Jump" coding content for both grade bands.
 * Adds: tutorialSteps, steps, challenges, starterUrl to metadata.
 * Safe to re-run — spreads existing metadata so nothing else is wiped.
 *
 * Run: node scripts/patch-coding-w8.mjs
 *
 * Preview tutorial (no students affected):
 *   After deploying, open the W8 coding day URL with ?tutorial=1
 *   The script prints these URLs at the end.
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

// ── G1-2 content ────────────────────────────────────────────────────────────

const g12TutorialSteps = [
  {
    title: '🍂 Things fall DOWN in Scratch!',
    explanation: 'You already know gravity pulls things down! But Scratch doesn\'t have gravity built in — we have to add it ourselves with just 2 blocks.',
    tryThis: 'Click "Events" → drag out "when 🚩 clicked". Click "Control" → drag "forever" under it. Click "Motion" → drag "change y by 10" inside the forever. Change 10 to -5. Press 🚩 — the cat falls!',
    showMiniEditor: true,
    conceptVisual: 'gravity',
  },
  {
    title: '🚀 Press SPACE to Jump!',
    explanation: 'To jump, we move the cat UP really fast when you press SPACE. Try adding a jump block!',
    tryThis: 'Click "Events" → drag "when [space] key pressed". Click "Motion" → drag "change y by 10" under it. Change 10 to 80. Press SPACE — the cat jumps up!',
    showMiniEditor: true,
    conceptVisual: null,
  },
  {
    title: '🌿 Landing on Platforms',
    explanation: 'When your character touches the green platform, they should stop falling. We check this every frame — if touching green, stop!',
    tryThis: null,
    showMiniEditor: false,
    conceptVisual: 'collision',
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
  },
  {
    title: '🛑 Smooth landing with collision detection',
    explanation: 'Every frame, we check: is the character touching the platform AND falling (yVelocity < 0)? If yes, we snap them to the top of the platform and set yVelocity to 0. This stops the fall cleanly without passing through the floor.',
    tryThis: 'Try adding: when 🚩 clicked → set [yVelocity] to 0 → forever → change yVelocity by -1 → change y by yVelocity. Watch the cat accelerate downward — that\'s real gravity simulation!',
    showMiniEditor: true,
    conceptVisual: 'collision',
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

// ── Fetch content items ──────────────────────────────────────────────────────

const [g12Item] = await sql`
  SELECT ci.id, ci.title, ci.metadata,
         cd.id as day_id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g1-2' AND c.week_number = 8 AND cd.subject = 'coding'
  LIMIT 1
`

const [g34Item] = await sql`
  SELECT ci.id, ci.title, ci.metadata,
         cd.id as day_id
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g3-4' AND c.week_number = 8 AND cd.subject = 'coding'
  LIMIT 1
`

if (!g12Item) {
  console.error('❌ G1-2 W8 coding content item not found — make sure W8 curriculum rows exist first')
  process.exit(1)
}
if (!g34Item) {
  console.error('❌ G3-4 W8 coding content item not found — make sure W8 curriculum rows exist first')
  process.exit(1)
}

// ── Update G1-2 ─────────────────────────────────────────────────────────────

const g12Meta = {
  language: 'scratch',
  starterUrl: '/scratch-starters/jungle-jump-starter.sb3',
  tutorialSteps: g12TutorialSteps,
  steps: g12Steps,
  challenges: g12Challenges,
}
await sql`UPDATE content_items SET metadata = metadata || ${JSON.stringify(g12Meta)}::jsonb WHERE id = ${g12Item.id}`
console.log(`✅ G1-2 W8 updated — "${g12Item.title}"`)
console.log(`   ${g12TutorialSteps.length} tutorial steps, ${g12Steps.length} steps, ${g12Challenges.length} challenges`)
console.log(`   Day ID: ${g12Item.day_id}`)
console.log(`   Preview tutorial: /coding/day/${g12Item.day_id}?tutorial=1\n`)

// ── Update G3-4 ─────────────────────────────────────────────────────────────

const g34Meta = {
  language: 'scratch',
  starterUrl: '/scratch-starters/jungle-jump-starter.sb3',
  tutorialSteps: g34TutorialSteps,
  steps: g34Steps,
  challenges: g34Challenges,
}
await sql`UPDATE content_items SET metadata = metadata || ${JSON.stringify(g34Meta)}::jsonb WHERE id = ${g34Item.id}`
console.log(`✅ G3-4 W8 updated — "${g34Item.title}"`)
console.log(`   ${g34TutorialSteps.length} tutorial steps, ${g34Steps.length} steps, ${g34Challenges.length} challenges`)
console.log(`   Day ID: ${g34Item.day_id}`)
console.log(`   Preview tutorial: /coding/day/${g34Item.day_id}?tutorial=1\n`)

console.log('🎮 Done! Both grade bands seeded for W8 Jungle Jump.')
console.log('📌 Students see the tutorial automatically on first visit.')
console.log('📌 Add ?tutorial=1 to the URL to preview it again any time.')

await sql.end()
