/**
 * patch-coding-w7.mjs — fills in coding step content for Week 7.
 *
 * G1-2: Steps 4 & 5 of Kart Smash + a bonus sound step.
 *   Kids open their W6 project (saved in Scratch) and continue from step 3.
 *   Teacher projects; class follows along.
 *
 * G3-4: Remix Challenge detail for fast finishers.
 *   Challenge c1-c5 content lives on the W6 content_item.
 *   This patches the W7 content_item which has the Remix (c6) challenge.
 *
 * Run AFTER seed-w7.mjs:
 *   node scripts/patch-coding-w7.mjs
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

// ── G1-2: full 6-step sequence (Steps 1-3 recap from W6 + Steps 4-5 + Bonus new this week)
// Teacher sees the complete game-build flow for continuity; steps 1-3 are labelled (W6 recap).

const g12Steps = [
  {
    emoji: '🏎️',
    title: 'Step 1 — Set up your kart + arena (W6 recap)',
    text: '① Right-click the Cat sprite → Delete\n② Click the backdrop icon → Choose a Backdrop → pick "Colorful City" or "Wall 1"\n③ Click the sprite icon → Choose a Sprite → search "Convertible" → click it\n   Rename it "Kart" (right-click → Rename)\n④ Click Kart → drag to code area:\n   EVENTS ▸ "when 🚩 clicked"\n   LOOKS  ▸ "set size to 40 %"\n   MOTION ▸ "go to x: 0  y: 0"\n   MOTION ▸ "point in direction 90"\n\n✅ Green flag → kart appears in the centre facing right!',
    tip: 'W6 recap — most kids have this done. Quick-check: green flag → kart in centre.',
  },
  {
    emoji: '🕹️',
    title: 'Step 2 — Steer and drive (W6 recap)',
    text: '① Click Kart → find "when 🚩 clicked" stack → snap at the bottom: CONTROL ▸ "forever"\n② INSIDE the forever, add THREE "if < > then" blocks:\n   • key [left arrow] pressed? → turn ↺ 10 degrees\n   • key [right arrow] pressed? → turn ↻ 10 degrees\n   • key [up arrow] pressed? → move 5 steps\n③ Still inside forever, snap at the bottom: MOTION ▸ "if on edge, bounce"\n\n✅ Left/right arrows TURN the kart, up arrow DRIVES it!',
    tip: 'W6 recap — test by pressing arrow keys. Kart should steer and stay on screen.',
  },
  {
    emoji: '🚙',
    title: 'Step 3 — Bouncing enemy kart (W6 recap)',
    text: '① Click the sprite icon → Choose a Sprite → search "Convertible" again → rename it "Enemy"\n② Go to Costumes tab → change the colour (paint bucket tool)\n③ Click Enemy → drag to code area:\n   EVENTS  ▸ "when 🚩 clicked"\n   LOOKS   ▸ "set size to 40 %"\n   MOTION  ▸ "go to x: (pick random -150 to 150)  y: (pick random -100 to 100)"\n   MOTION  ▸ "point in direction (pick random 1 to 360)"\n   CONTROL ▸ "forever" → INSIDE: move 3 steps → if on edge, bounce\n\n✅ Green flag → enemy bounces around the arena!',
    tip: 'W6 recap — if the enemy is missing, they may need to re-add it. Load the starter if so.',
  },
  {
    emoji: '💣',
    title: 'Step 4 — Fire a Cannonball!',
    text: 'Open your saved Kart Smash project. We left off after adding the enemy kart. Now we make our kart shoot!\n\n1. Click your PLAYER kart sprite.\n2. Add a new sprite: choose the Ball sprite (or draw a small circle) — name it "Cannonball".\n3. In the Cannonball sprite, add this code:\n   • when green flag clicked → hide\n   • when I receive [fire] → go to player kart position → show → repeat until touching edge: move 15 steps → hide\n4. Back on the PLAYER kart sprite, add: when [space] key pressed → broadcast [fire]\n5. Press Space to test — your cannonball should fly forward!',
    tip: 'If the cannonball goes the wrong direction, change "move 15 steps" to "move -15 steps" or rotate the cannonball sprite.',
  },
  {
    emoji: '🎯',
    title: 'Step 5 — Hit Detection & Score',
    text: 'Now we make the cannonball actually DO something when it hits the enemy!\n\n1. Make a variable: click Variables → Make a Variable → call it "Score".\n2. In the CANNONBALL sprite, find your repeat loop. Add INSIDE the loop:\n   • if touching [Enemy Kart]? then → change Score by 1 → say [HIT! +1] for 0.5 seconds → broadcast [reset enemy] → hide\n3. In the ENEMY KART sprite, add:\n   • when I receive [reset enemy] → go to random position\n4. Test it! Shoot the enemy kart and watch your score go up.',
    tip: 'Make sure the enemy kart sprite is named exactly "Enemy Kart" — Scratch is picky about names!',
  },
  {
    emoji: '🔊',
    title: 'Bonus — Add a Sound!',
    text: 'Your game works — now make it feel amazing with sound!\n\n1. Click the CANNONBALL sprite.\n2. Click the Sounds tab at the top.\n3. Click the speaker icon at the bottom-left → search for "pop" or "zap" → pick one you like.\n4. Go back to Code tab. In the hit detection block (if touching Enemy Kart), add: play sound [pop] before the "say HIT!" block.\n5. Try also adding a sound to the PLAYER KART when you press Space to fire — search for "laser" or "whoosh".\n\nYour Kart Smash game is DONE! 🎉\n\n---\n🎨 MAKE IT YOURS — Try one of these on your own!\n\n• Change your kart colour → click your kart sprite → Costumes tab → use the Fill (bucket) tool to repaint it\n• Swap the backdrop → click the Stage (bottom-right) → Backdrops tab → Choose a Backdrop\n• Change the HIT message → find the "say HIT! +1" block → click the words and type something funny\n• Give your kart a new name → right-click the sprite → rename it to your own name or something silly\n• Try a completely different sound → Sounds tab → delete the old one → search for something new',
    tip: 'Sounds not playing? Check that your computer volume is up and Scratch is not muted (the speaker icon in the top-right of Scratch).',
  },
]

// ── G3-4: all 5 W6 challenges carried forward + Remix (c6) ──────────────────

const w6Challenges = [
  {
    id: 'c1-lives',
    title: '❤️ Challenge 1 — Lives',
    hint: 'Make the enemy dangerous! If it touches your kart, you lose a life. Reach 0 lives → Game Over.',
    tips: [
      'VARIABLES → "Make a Variable" → "Lives" → OK',
      'Click Kart → "when 🚩 clicked" → set Lives to 3',
      'Click Enemy → inside its forever loop, add:',
      '  if <touching [Kart]?> → change Lives by -1 → go to random x/y position',
      'Click Kart → NEW stack:',
      '  "when 🚩 clicked" → forever → if <Lives = 0> → say "Game Over! 💥" 2 secs → stop all',
    ],
  },
  {
    id: 'c2-clones',
    title: '👾 Challenge 2 — Clone Enemies',
    hint: 'One enemy is too easy! Use clones to fill the arena with enemy karts.',
    tips: [
      'Click Enemy → DELETE all existing Enemy code',
      'NEW stack: "when 🚩 clicked" → hide → create clone of [myself] × 3',
      'NEW stack: "when I start as a clone" → go to random x/y → point random direction → show → forever:',
      '  move 3 steps → if on edge, bounce',
      '  if <touching [Kart]?> → change Lives by -1 → go to random x/y position',
      'Ball hit detection still works with clones automatically ✓',
    ],
  },
  {
    id: 'c3-chaser',
    title: '😈 Challenge 3 — Chaser Enemy',
    hint: 'Add a SECOND enemy that hunts you down — it always points toward your kart!',
    tips: [
      'Add a new sprite → search "Bat" or "Ghost" → rename it "Chaser"',
      'set size to 40% → go to x: -150 y: 150',
      '"when 🚩 clicked" → forever:',
      '  point toward [Kart]',
      '  move 2 steps',
      '  if <touching [Kart]?> → change Lives by -1 → go to x: -150 y: 150',
      'Ball hitting Chaser → change Score by 2 (worth more points!)',
    ],
  },
  {
    id: 'c4-turbo',
    title: '⚡ Challenge 4 — Turbo Boost',
    hint: 'Press DOWN ARROW for a speed burst — but turbo only lasts a moment!',
    tips: [
      'Click Kart → inside the forever loop, add a FOURTH if block:',
      '  if <key [down arrow] pressed?>:',
      '    say [⚡ Turbo!] for 0.5 secs',
      '    move 15 steps  ← faster than normal!',
    ],
  },
  {
    id: 'c5-twoplayer',
    title: '🎮 Challenge 5 — 2-Player Mode',
    hint: 'Add a second kart controlled by WASD keys. First player to 5 hits wins!',
    tips: [
      'Add another Convertible sprite → rename "Kart2" → paint it a different color',
      '"when 🚩 clicked" → set size 40% → go to x: 100 y: 0 → forever:',
      '  if <key [a]> → turn ↺ 10  |  if <key [d]> → turn ↻ 10  |  if <key [w]> → move 5',
      '  if on edge, bounce',
      'VARIABLES → "Score2" → set to 0 on green flag',
      'Paint "Ball2" → fire with [f] key → pointing toward Kart2',
      'Win: if Score = 5 → say "Player 1 Wins! 🏆" → stop all (and same for Score2)',
    ],
  },
]

const remixChallenge = {
  id: 'c6-arcade',
  title: '🕹️ Arcade Mode — Timer + Levels + Coins',
  hint: 'Done all 5 challenges? Turn your game into a full arcade experience — 60-second blitz, levels that get harder, and coins that save your life!',
  blocks: [
    // ── PART 1: Timer ──────────────────────────────────────────────────────────
    '⏱️ PART 1 — 60-Second Timer',
    'VARIABLES → Make a Variable → "Timer" → for all sprites',
    'Click Stage → "when 🚩 clicked" → set Timer to 60',
    'Still on Stage: add a second stack → "when 🚩 clicked" → repeat 60: wait 1 secs → change Timer by -1 → if <Timer = 0>: say [⏰ TIME\'S UP!] for 2 secs → stop all',
    'Test it! The timer counts down. When it hits 0 the game freezes. Score = your final score!',

    // ── PART 2: Level Up ───────────────────────────────────────────────────────
    '🔼 PART 2 — Level Up (enemy gets faster!)',
    'VARIABLES → Make a Variable → "Level" → for all sprites → set Level to 1 on green flag',
    'Click Enemy sprite → find the "move __ steps" block → replace the number with: (2 + Level)',
    'Click Kart → in your score-checking code, add AFTER changing score: if <(Score) mod 5 = 0> AND <Score > 0>: change Level by 1 → say [⬆️ LEVEL UP!] for 0.5 secs',
    'Test it! Every 5 points the enemy speeds up. See how far you get before time runs out!',

    // ── PART 3: Coin Collector ─────────────────────────────────────────────────
    '🪙 PART 3 — Coins Give Extra Lives',
    'Add a new sprite → search "Star" or "Button2" → rename it "Coin" → set size to 30%',
    '"when 🚩 clicked" → go to random position → show → forever: if <touching [Kart]?> → change Lives by 1 → if <Lives > 5>: set Lives to 5 → repeat 5: change color effect by 25 → go to random position',
    'The coin jumps to a new random spot each time you grab it — up to 5 lives max!',
    '🏆 FINAL CHALLENGE: Play the full arcade mode. What\'s your best score before time runs out? Tell the class!',
  ],
}

const g34RemixChallengeSteps = [
  {
    emoji: '🎮',
    title: 'Week 7 — Continue Your Kart Smash!',
    text: 'Open your saved Kart Smash project from last week. Pick up right where you left off!\n\n• Not done all 5 challenges yet? Keep going — the list is below.\n• Finished all 5? You unlocked the Remix Challenge 🎨 — scroll to the bottom!\n\n⬅ Need to rebuild from scratch? Use the arrow to go back to Step 2 for the full guide.',
    tip: 'Your project auto-saved in Scratch. Click the folder icon to find it, or check "My Stuff".',
  },
  // ── Full W6 base game steps — for students who need to rebuild from scratch ──
  {
    emoji: '🏎️',
    title: 'Step 1 — Set up your kart + arena',
    text: '① Right-click the Cat sprite → Delete\n② Click the backdrop icon → Choose a Backdrop → pick "Colorful City" or "Wall 1"\n③ Click the sprite icon → Choose a Sprite → search "Convertible" → click it\n   Rename it "Kart" (right-click → Rename)\n④ Click Kart → drag to code area:\n   EVENTS ▸ "when 🚩 clicked"\n   LOOKS  ▸ "set size to 40 %"\n   MOTION ▸ "go to x: 0  y: 0"\n   MOTION ▸ "point in direction 90"\n\n✅ Green flag → kart appears in the centre facing right!',
    tip: 'Rename the sprite right-click the sprite thumbnail → Rename.',
  },
  {
    emoji: '🕹️',
    title: 'Step 2 — Steer and drive',
    text: '① Click Kart → find "when 🚩 clicked" stack → snap at the bottom: CONTROL ▸ "forever"\n② INSIDE the forever, add THREE "if < > then" blocks:\n   • key [left arrow] pressed? → turn ↺ 10 degrees\n   • key [right arrow] pressed? → turn ↻ 10 degrees\n   • key [up arrow] pressed? → move 5 steps\n③ Still inside forever, snap at the bottom: MOTION ▸ "if on edge, bounce"\n\n✅ Left/right arrows TURN the kart, up arrow DRIVES it forward!',
    tip: 'The three if-blocks go INSIDE the forever loop — snap them between the "forever" mouth.',
  },
  {
    emoji: '🚙',
    title: 'Step 3 — Bouncing enemy kart',
    text: '① Click the sprite icon → Choose a Sprite → search "Convertible" again → rename it "Enemy"\n② Go to Costumes tab → change the colour (paint bucket tool)\n③ Click Enemy → drag to code area:\n   EVENTS  ▸ "when 🚩 clicked"\n   LOOKS   ▸ "set size to 40 %"\n   MOTION  ▸ "go to x: (pick random -150 to 150)  y: (pick random -100 to 100)"\n   MOTION  ▸ "point in direction (pick random 1 to 360)"\n   CONTROL ▸ "forever" → INSIDE: move 3 steps → if on edge, bounce\n\n✅ Green flag → enemy bounces around the arena!',
    tip: 'Use OPERATORS → "pick random" for the x/y positions and direction.',
  },
  {
    emoji: '💣',
    title: 'Step 4 — Fire a Cannonball!',
    text: '① Make a variable: VARIABLES → "KartDir"\n   Click Kart → inside forever, at the top: set [KartDir] to (direction) — use the direction oval from the bottom of Motion\n② Click the PAINT icon (brush) → draw a small filled circle → rename it "Ball"\n③ Click Ball code:\n   "when 🚩 clicked" → hide\n   NEW stack: "when [space] key pressed"\n   → go to [Kart] → point in direction (KartDir) → show\n   → repeat until <touching [edge]? or touching [Enemy]?>: move 10 steps\n   → hide\n\n✅ Press Space → cannonball fires toward the enemy!',
    tip: 'Put "touching [edge]?" OR "touching [Enemy]?" inside the hexagon using OPERATORS → "or".',
  },
  {
    emoji: '🎯',
    title: 'Step 5 — Hit Detection & Score',
    text: '① VARIABLES → "Score"\n   Click Kart → "when 🚩 clicked" → at very top: set Score to 0\n② Click Ball → find "when [space] pressed" stack\n   AFTER the repeat loop, ABOVE the hide, add:\n   if <touching [Enemy]?> then → change Score by 1\n\n✅ Drive, aim, press Space — hit the enemy to score!\n\nNow open the Challenges panel below to keep going! 🏆',
    tip: 'The "if touching Enemy" goes AFTER the repeat finishes — the ball already stopped moving at that point.',
  },
]

async function run() {
  // ── Patch G1-2 W7 coding content item ───────────────────────────────────────
  const [g12Item] = await sql`
    SELECT ci.id, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.grade_band = 'g1-2'
      AND c.week_number = 7
      AND cd.subject = 'coding'
    LIMIT 1
  `

  if (!g12Item) {
    console.error('❌ G1-2 W7 coding content item not found — did seed-w7.mjs run?')
  } else {
    const { challenges: _drop, ...restMeta } = g12Item.metadata ?? {}
    const meta = { ...restMeta, steps: g12Steps }  // G1-2 has no challenges, only steps
    await sql`
      UPDATE content_items
      SET title = 'Kart Smash! (Finish It!)',
          step_count = ${g12Steps.length},
          metadata = ${meta}
      WHERE id = ${g12Item.id}
    `
    console.log(`✓ G1-2 W7 coding: ${g12Steps.length} steps patched`)
  }

  // ── Patch G3-4 W7 coding content item (Remix steps) ─────────────────────────
  const [g34Item] = await sql`
    SELECT ci.id, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.grade_band = 'g3-4'
      AND c.week_number = 7
      AND cd.subject = 'coding'
    LIMIT 1
  `

  if (!g34Item) {
    console.error('❌ G3-4 W7 coding content item not found — did seed-w7.mjs run?')
  } else {
    const allChallenges = [...w6Challenges, remixChallenge]
    const meta = {
      ...(g34Item.metadata ?? {}),   // preserve starterUrl and any other seed fields
      language: 'scratch',
      challenge: 'Kart Smash! — Finish & Arcade Mode',
      tagline: 'Finish your challenges — then build Arcade Mode: timer, levels, and coins!',
      teacherOnly: false,
      continuedFrom: 6,
      steps: g34RemixChallengeSteps,
      challenges: allChallenges,
    }
    await sql`
      UPDATE content_items
      SET title = 'Kart Smash! — Finish & Remix',
          step_count = ${g34RemixChallengeSteps.length},
          metadata = ${meta}
      WHERE id = ${g34Item.id}
    `
    console.log(`✓ G3-4 W7 coding: all ${allChallenges.length} challenges patched (c1–c5 + Remix)`)
  }

  await sql.end()
  console.log('\nDone! Week 7 coding content is ready.')
}

run().catch(e => { console.error(e); process.exit(1) })
