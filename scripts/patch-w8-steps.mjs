/**
 * patch-w8-steps.mjs
 * Updates W8 coding step instructions:
 *   G1-2 Step 3 — clearer gravity explanation (no yVelocity)
 *   G3-4 Step 2 — combines yVelocity init into same stack as forever loop
 *
 * Run: node scripts/patch-w8-steps.mjs
 */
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

const G12_ID = '1f94536a-7b33-4f73-8f73-c105291987ff'
const G34_ID = 'cda0500c-f8a1-48c7-99a2-aa99ca4e0c8d'

// ── G1-2: fetch current metadata, update Step 3 ──────────────────────────────
{
  const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${G12_ID}`
  const meta = row.metadata

  meta.steps[0] = `🎮 Step 1 — Setup
• Pick a character sprite (monkey, cat, anything!)
• Pick a jungle backdrop`

  meta.steps[1] = `⬅️➡️ Step 2 — Move left and right
Click your character sprite. Add:
• when 🚩 clicked → go to x: -150 y: -100 → forever:
    if <key [right arrow] pressed?> then → change x by 5
    if <key [left arrow] pressed?> then → change x by -5

Press 🚩 — arrow keys move the character!`

  meta.steps[2] = `🦘 Step 3 — Jump!
Still on your character sprite. Add a NEW separate stack:
• when [space ▼] pressed
    → repeat (16): change y by 10
    → repeat (16): change y by -10

The first repeat rises 160px smoothly. The second repeat falls back down.
Press SPACE — character jumps up and comes back down!`

  meta.steps[3] = `⭐ Step 4 — Random stars!
Variables → Make a Variable → call it "Score".
New sprite → choose Star.

On the Star sprite add:
• when 🚩 clicked → set [Score] to 0
→ forever:
    go to x: (pick random (-150) to (150)) y: (pick random (-80) to (40))
    show
    wait until <touching [your character]?>
    hide
    change [Score] by 1
    wait (0.5) secs

⚠️ "wait until" is in the Control (orange) blocks.
⚠️ Click the dropdown in "touching [  ]?" and pick your character sprite.

Press 🚩 — a star appears randomly. Jump to collect it and it pops up somewhere new! Chase the star around the screen!`

  meta.steps[4] = `🟩 Step 5 — Draw platforms (decoration only!)
Click the BACKDROP → Paint → Rectangle tool → draw 3 platforms like stairs going up.

These are visual only — they make the game look like a platformer! Kids walk and jump around the screen chasing the randomly appearing star.

🎉 That's the full game! Walk with arrow keys, jump with SPACE, collect as many stars as you can!`

  meta.steps[5] = `🎉 Done early? Try these:
• Change "repeat 16" to repeat 20 — bigger jump!
• Change "change y by 10" to 15 — faster jump!
• Change the random y range: pick random (-80) to (80) — stars appear higher up!
• Add a timer: Variables → "Time" → set to 30 when 🚩 clicked → repeat (30): wait 1 secs, change Time by -1 → say "Time's up!" → stop all`

  meta.steps[5] = `⭐ Step 6 — Put the star on the TOP platform!
First: Variables → Make a Variable → name it "Score".

Add a new sprite → choose "Star". Place it on the HIGHEST platform.
Add to the Star sprite:
• when 🚩 clicked → set [Score] to 0 → show → go to x: 0 y: 120 → forever → if <touching [your character's name]?> then → hide → change [Score] by 1

⚠️ For "touching [your character's name]?" — click the dropdown and pick your character's sprite from the list.

Press 🚩 — jump up all the platforms to reach the star at the top. Collect it and watch Score go up!`

  meta.challenges = [
    {
      id: 'g12-c1-timer',
      title: '⏱️ Challenge 1 — Beat the Clock!',
      hint: 'Add a 30-second timer — collect as many stars as you can before time runs out!',
      blocks: [
        'set [Time] to (30)  ← on green flag',
        'repeat (30)',
        '  wait (1) secs',
        '  change [Time] by (-1)',
        'say "Time\'s up! 🕐" for (2) secs → stop all',
      ],
      tips: [
        'Make a Variable called "Time"',
        'Add a NEW stack on your character: when 🚩 clicked → set Time to 30 → repeat 30: wait 1 secs → change Time by -1 → say "Time\'s up! 🕐" for 2 secs → stop all',
        '✅ Now try to beat your high score before the clock hits 0!',
      ],
    },
    {
      id: 'g12-c2-colours',
      title: '🌈 Challenge 2 — Rainbow Star!',
      hint: 'Change your character\'s colour every time they collect a star!',
      blocks: [
        'change [color v] effect by (25)  ← add inside star code after hiding',
      ],
      tips: [
        'Click your Star sprite',
        'Inside the star forever loop, after "change Score by 1", add: change [color] effect by 25 — but put it on YOUR CHARACTER sprite, not the star!',
        'Hint: drag the "change color effect" block from Looks onto your CHARACTER sprite and drop it inside the star\'s "if touching" block',
        '✅ Collect stars and watch your character cycle through all the colours of the rainbow!',
      ],
    },
    {
      id: 'g12-c3-double-stars',
      title: '🌟 Challenge 3 — Two Stars at Once!',
      hint: 'Make TWO stars appear at the same time — double the chaos!',
      blocks: [
        'Right-click Star sprite → Duplicate',
      ],
      tips: [
        'Right-click your Star sprite in the sprite panel → Duplicate',
        'The duplicate already has all the code — it will appear at a DIFFERENT random spot!',
        'Now two stars appear at once — try to collect both before they move!',
        '✅ Want THREE stars? Duplicate again!',
      ],
    },
    {
      id: 'g12-c4-speed',
      title: '💨 Challenge 4 — Speed Runner!',
      hint: 'Make your character run faster and faster over time!',
      blocks: [
        'set [RunSpeed] to (5)  ← on green flag',
        'change x by (RunSpeed)  ← replaces change x by 5',
        'change [RunSpeed] by (0.005)  ← inside forever loop',
      ],
      tips: [
        'Make a Variable called "RunSpeed" → set to 5 when 🚩 clicked',
        'In your character forever loop, replace "change x by 5" with "change x by RunSpeed" (same for -5 → change x by (0 - RunSpeed))',
        'Also add inside the forever loop: change RunSpeed by 0.005',
        '✅ The longer you play the faster you run — try not to overshoot the star!',
      ],
    },
  ]

  await sql`UPDATE content_items SET metadata = ${sql.json(meta)} WHERE id = ${G12_ID}`

  const [check] = await sql`SELECT metadata->>'steps' as steps FROM content_items WHERE id = ${G12_ID}`
  console.log('✅ G1-2 Step 3 updated')
  console.log('   Preview:', JSON.parse(check.steps)[2].substring(0, 100))
}

// ── G3-4: fetch current metadata, update Step 1 + Step 2 ─────────────────────
{
  const [row] = await sql`SELECT metadata FROM content_items WHERE id = ${G34_ID}`
  const meta = row.metadata

  // Step 1 — just pick sprite + backdrop + make the variable (no "set to 0" yet)
  meta.steps[0] = `🎮 Step 1 — Setup
Pick a character sprite. Pick a jungle backdrop.
Make a Variable → call it "yVelocity".`

  // Step 2 — full gravity stack, start at bottom-left platform
  meta.steps[1] = `🌍 Step 2 — Gravity with yVelocity
Add to your character:
• when 🚩 clicked:
  → go to x: -150 y: -60
  → set [yVelocity] to 0
  → forever:
      → change [yVelocity] by -2
      → change y by (yVelocity)

Press 🚩 — your character falls! That's gravity. We'll add platforms in Step 4 to catch them.
(Starting at y: -60 so the sprite falls naturally onto the first platform rather than spawning inside it.)`

  // Step 3 — movement + jump (use key reporter inside loop, not hat block)
  meta.steps[2] = `⬅️➡️ Step 3 — Move + Jump
Inside your forever loop, add these checks:
• if <key [left arrow] pressed?> then → change x by -8
• if <key [right arrow] pressed?> then → change x by 8
• if <key [space] pressed?> and <yVelocity = 0> then → set [yVelocity] to 13
• if <y position > 165> then → set [yVelocity] to 0 → set y to 165

⚠️ Use the oval "key pressed?" reporter block inside the loop — NOT the "when [space] pressed" hat block at the top. The hat block misses keypresses. The reporter checks every frame!

yVelocity 13 + gravity -2 = snappy jump that goes up fast and comes down fast. If it still feels floaty, try yVelocity 15.`

  // Step 4 — platform drawing with visual placement guidance + naming warning
  meta.steps[3] = `🟩 Step 4 — Draw platforms
New sprite → Paint → Rectangle tool → pick a colour → draw 3 platforms.

⚠️ Name this sprite exactly: Platform
(capital P, no spaces) — the collision code only works with this exact name!

📐 Place them like stair steps so every platform is reachable:
• Platform 1 → bottom of the screen, on the LEFT (your starting point!)
• Platform 2 → middle of the screen, on the RIGHT
• Platform 3 → near the top of the screen, in the CENTRE (trophy goes here!)

Each one should be about one jump-height above the previous — if you can see the gap clearly, it's about right. Too far apart and the monkey can't reach!

Your character will fall straight through for now — Step 5 fixes that!`

  // Step 5 — platform collision: undo-the-fall approach (no vibration)
  meta.steps[4] = `🛑 Step 5 — Land on platforms
Inside your forever loop (after "change y by (yVelocity)"), add:
• if <touching [Platform]?> and <yVelocity < 0> then:
  → change y by ( (0) - (yVelocity) )
  → set [yVelocity] to 0

The "(0) - (yVelocity)" block undoes the fall exactly — if yVelocity was -2, this moves the sprite UP 2 pixels, right back to the surface. No jitter, no vibration!

⚠️ To build "(0) - (yVelocity)": grab the green subtract block from Operators, type 0 in the first slot, drag the yVelocity variable into the second slot.`

  // Step 6 — just the trophy win condition (enemy+lives moved to challenge)
  meta.steps[5] = `⭐ Step 6 — Add the Trophy & Win!
Add a Star sprite on the TOP platform — this is your trophy!
• In the sprite panel, rename it to: Trophy
• when 🚩 clicked → go to x: 0 y: 120

On your character, inside the forever loop add:
• if <touching [Trophy]?> then → say "YOU WIN! 🏆" for 2 secs → stop all

Press 🚩 and climb from the bottom platform all the way to the top to grab the star. YOU WIN! 🏆

Done early? Ask your teacher to unlock the Enemy Challenge!`

  // Restore original 4 challenges + add enemy-lives
  meta.challenges = [
    {
      id: 'c1-double-jump',
      title: '🦅 Challenge 1 — Double Jump',
      hint: 'Let the player jump once in the air too!',
      blocks: [
        'set [jumpsLeft] to (2)  ← on green flag',
        'if <[jumpsLeft] > (0)> then  ← replaces yVelocity=0 check',
        'change [jumpsLeft] by (-1)  ← deduct one jump',
        'set [jumpsLeft] to (2)  ← add inside collision block (resets on landing)',
      ],
      tips: [
        'Make a Variable called "jumpsLeft" → set to 2 when 🚩 clicked',
        'REPLACE the jump condition: instead of "if <key space?> and <yVelocity=0>", use "if <key space?> and <jumpsLeft > 0>"',
        'Inside the jump block add: change jumpsLeft by -1 (uses up one jump)',
        'Inside the platform collision block, also add: set jumpsLeft to 2 (resets when you land)',
        '✅ Press SPACE twice in the air — double jump!',
      ],
    },
    {
      id: 'c2-moving-platform',
      title: '🚂 Challenge 2 — Moving Platform',
      hint: 'Make one platform slide back and forth!',
      blocks: [
        'when 🚩 clicked',
        'forever',
        '  move (2) steps',
        '  if on edge, bounce',
      ],
      tips: [
        'Right-click your Platform sprite in the sprite panel → Duplicate',
        'On the DUPLICATE only — add a new stack: when 🚩 clicked → forever → move 2 steps → if on edge, bounce',
        'Move the duplicate platform to the middle of the screen',
        'Your character will land on it as it slides — the collision code already handles moving platforms!',
        '✅ Try jumping onto the sliding platform!',
      ],
    },
    {
      id: 'c3-coins',
      title: '⭐ Challenge 3 — Coins',
      hint: 'Add coins to collect for a score!',
      blocks: [
        'when 🚩 clicked → set [Score] to (0) → show',
        'forever',
        '  if <touching [YourCharacter]?> then',
        '    hide',
        '    change [Score] by (10)',
      ],
      tips: [
        'Make a Variable "Score" → set to 0 when 🚩 clicked',
        'Add a new sprite → choose "Star" or draw a small circle for a coin',
        'On the coin sprite: when 🚩 clicked → set Score to 0 → show → forever → if <touching [your character]?> then → hide → change Score by 10',
        '⚠️ The "show" block makes the coin reappear when you press 🚩 to restart',
        'Duplicate the coin and drag copies onto different platforms',
        '✅ Collect all the coins and watch the score go up!',
      ],
    },
    {
      id: 'c4-speed-up',
      title: '🔥 Challenge 4 — Speed Up!',
      hint: 'Make your character run faster and faster over time!',
      blocks: [
        'set [MoveSpeed] to (5)  ← on green flag',
        'change x by (MoveSpeed)  ← replaces "change x by 8"',
        'change [MoveSpeed] by (0.01)  ← inside forever loop (grows each frame)',
      ],
      tips: [
        'Make a Variable "MoveSpeed" → set to 5 when 🚩 clicked',
        'In your character forever loop, REPLACE "change x by 8" with "change x by (MoveSpeed)" (do the same for -8 on the left)',
        'Also inside the forever loop, add: change MoveSpeed by 0.01 (this runs every frame, making it grow slowly)',
        '⚠️ The longer you play, the harder it is to control — try to reach the trophy before you go too fast!',
        '✅ Tip: if it gets too fast too quickly, change 0.01 to 0.005',
      ],
    },
    {
      id: 'enemy-lives',
      title: '👾 Challenge 5 — Enemy + Lives',
      hint: 'Add a ghost that bounces around — get hit 3 times and game over!',
      blocks: [
        'point in direction (pick random (1) to (360))  ← on enemy, before forever loop',
        'move (3) steps → if on edge, bounce  ← enemy forever loop',
        'if <touching [Enemy]?> then → change [Lives] by (-1) → go to x:(-150) y:(-60) → set [yVelocity] to (0) → wait (2) secs',
        'if <[Lives] = (0)> then → say "Game Over! 😢" for (2) secs → stop all',
      ],
      tips: [
        'Add a Bat or Ghost sprite → name it exactly: Enemy',
        'On the Enemy: when 🚩 clicked → point in direction (pick random 1 to 360) → forever → move 3 steps → if on edge, bounce',
        'Make a Variable "Lives" → set to 3 when 🚩 clicked',
        'On your character inside the forever loop: if <touching [Enemy]?> then → change Lives by -1 → go to x: -150 y: -60 → set yVelocity to 0 → wait 2 secs',
        'Also in the loop: if <Lives = 0> then → say "Game Over! 😢" for 2 secs → stop all',
        '⚠️ The wait 2 secs after being hit stops you losing multiple lives at once — don\'t remove it!',
      ],
    },
  ]

  await sql`UPDATE content_items SET metadata = ${sql.json(meta)} WHERE id = ${G34_ID}`

  const [check] = await sql`SELECT metadata->>'steps' as steps FROM content_items WHERE id = ${G34_ID}`
  const steps = JSON.parse(check.steps)
  console.log('✅ G3-4 Steps 1–6 updated')
  steps.forEach((s, i) => console.log(`   Step ${i+1}: ${s.substring(0, 70)}`))
}

await sql.end()
console.log('\n🎉 Done!')
