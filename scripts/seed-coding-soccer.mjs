/**
 * seed-coding-soccer.mjs
 * Seeds Soccer Striker — dribble, shoot, score, beat the goalie.
 *
 * Same model as patch-coding-w6.mjs (Kart Smash):
 *   steps      → teacher-led base build, projected / walked through together
 *   challenges → student-facing, unlocked one at a time by teacher tap
 *
 * Base game (6 steps, same for G1-2 and G3-4):
 *   1. Pitch + Player setup
 *   2. Move your player (arrow keys, one forever loop)
 *   3. The Ball — dribble by pushing (ball moves 6, player moves 5 — on purpose!)
 *   4. Shoot! (Space near the ball → ball flies at the goal)
 *   5. GOAL! — score, celebrate, reset
 *   6. The Goalie (G3-4 core; strong G1-2 can add) + 60-second match clock
 *
 * Challenges (4, teacher-unlocks):
 *   C1. Speed Boots — Shift = faster, but dribbling breaks until you fix the ball too
 *   C2. Two-Player Match — WASD player steals possession, first to 3
 *   C3. Slippery Ball — kick keeps sliding, slows down (friction)
 *   C4. Golden Goal — tied at full time? Next goal wins
 *
 * ⚠️ WEEK: Soccer Striker is the Week 9 game (confirmed by Anjana & Shilpa,
 *    Oct 23, 2026). SOCCER_WEEK is set to 9 below. The script UPDATES Week 9's
 *    coding item for both grade bands (same pattern as the W5/W6 scripts) —
 *    if Week 9 has no coding item yet it will warn "Not found" and skip, so
 *    make sure the week is seeded first.
 *
 * Run: node scripts/seed-coding-soccer.mjs   (from the keenlearn_app repo root)
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const SOCCER_WEEK = 9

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

// ── Base steps (teacher-led) ──────────────────────────────────────────────────
const steps = [
  `⚽ Step 1 — Your pitch and your player!

① Right-click the Cat sprite → Delete
② Click the backdrop icon → Paint → paint your pitch:
   green all over, a white line down the middle, a white circle in the center
③ Click the sprite icon → Choose a Sprite → pick a player (or Paint your own!)
   Rename it "Player" (right-click → Rename)
④ Click Player → drag to code area:
   EVENTS  ▸ "when 🚩 clicked"
   MOTION  ▸ "go to x: -170  y: 0"
   MOTION  ▸ "point in direction 90"
   LOOKS   ▸ "set size to 60 %"

✅ Green flag → your player stands at the left of the pitch, facing the goal!`,

  `🕹️ Step 2 — Move your player!

① Click Player → snap onto your 🚩 stack:
   CONTROL ▸ "forever"
② INSIDE the forever, add FOUR "if < > then" blocks, one per arrow key:

   if <key [right arrow] pressed?> → point in direction 90  → move 5 steps
   if <key [left arrow]  pressed?> → point in direction -90 → move 5 steps
   if <key [up arrow]    pressed?> → point in direction 0   → move 5 steps
   if <key [down arrow]  pressed?> → point in direction 180 → move 5 steps

③ Still inside forever, snap below the ifs:
   MOTION ▸ "if on edge, bounce"

🔮 Before you test: hold RIGHT — which way will your player face?
✅ Green flag → you can run in all four directions!`,

  `⚽ Step 3 — The Ball: dribble by PUSHING it!

① Add a Ball sprite (Choose a Sprite → "Soccer Ball", or Paint a circle)
   Rename it "Ball", set size to 45%
② Click Ball → drag to code area:
   EVENTS ▸ "when 🚩 clicked"
   MOTION ▸ "go to x: -120  y: 0"
   CONTROL ▸ "forever"
   INSIDE the forever:
     CONTROL ▸ "if < > then"
       — hexagon: SENSING "touching [Player]?"
       INSIDE the if:
         MOTION ▸ "point in direction (direction of Player)"
           — drag the "direction" reporter from Player's MOTION blocks
         MOTION ▸ "move 6 steps"

🤔 Player moves 5, Ball moves 6. Why MORE? Test it the other way later —
   if the ball is slower than you, it sticks to your feet and jitters!
✅ Dribble the ball all the way across the pitch!`,

  `🥅 Step 4 — SHOOT!

① Paint a Goal: sprite icon → Paint → draw a tall white goal frame
   Rename it "Goal" → drag it to the RIGHT edge of the pitch (x: 222, y: 0)
② Click Ball → NEW empty spot:
   EVENTS ▸ "when [space] key pressed"
   CONTROL ▸ "if < > then"
     — hexagon: OPERATORS "< > and < >" → SENSING "touching [Player]?"
       (just one side is fine for now: if touching Player)
     INSIDE the if:
       MOTION  ▸ "point towards [Goal]"
       CONTROL ▸ "repeat 16"
         INSIDE: MOTION ▸ "move 12 steps" → CONTROL ▸ "wait 0.03 secs"

🔮 Predict: press Space when you are FAR from the ball. What happens — and why?
✅ Dribble past the halfway line, stand on the ball, press Space — GOAL!
   (A kick travels 16 × 12 = 192 steps — from kickoff it stops just short.
   That's on purpose: you have to dribble into range first!)`,

  `🎉 Step 5 — GOAL! Score and reset!

① VARIABLES → "Make a Variable" → "Score" → OK
② Click Ball → snap onto the 🚩 stack: VARIABLES ▸ "set Score to 0"
③ In Ball's forever loop, add a SECOND "if < > then" below the dribble if:
     — hexagon: SENSING "touching [Goal]?"
     INSIDE the if:
       VARIABLES ▸ "change Score by 1"
       LOOKS     ▸ "say [GOAL! ⚽] for 1 secs"
       MOTION    ▸ "go to x: 0  y: 0"
       EVENTS    ▸ "broadcast [ResetPlayer]"
④ Click Player → NEW stack:
   EVENTS ▸ "when I receive [ResetPlayer]"
   MOTION ▸ "go to x: -170  y: 0" → "point in direction 90"

✅ Score twice — Score shows 2 and everyone resets to kickoff both times!
⚠️ If Score jumps by 2 or 3 on one goal, your ball is still touching the Goal
   when it resets — move the reset spot further from the goal (x: -50).`,

  `🧤 Step 6 — The Goalie + match clock! (G3-4 core)

① Add a Goalie sprite → put it in front of the goal: go to x: 195  y: 0
② Click Goalie:
   EVENTS  ▸ "when 🚩 clicked"
   CONTROL ▸ "forever"
     INSIDE: MOTION ▸ "glide 1 secs to x: 195  y: 60"
             MOTION ▸ "glide 1 secs to x: 195  y: -60"
③ Click Ball → in the forever loop add a THIRD "if < > then":
     — hexagon: SENSING "touching [Goalie]?"
     INSIDE: LOOKS ▸ "say [Saved! 🧤] for 1 secs"
             MOTION ▸ "go to x: 0  y: 0" → broadcast [ResetPlayer]
④ Match clock — VARIABLES → make "Time". On Ball's 🚩 stack:
   "set Time to 60" → CONTROL ▸ "repeat until <Time < 1>"
     INSIDE: "wait 1 secs" → "change Time by -1"
   AFTER the loop: "say [FULL TIME! 🏁] for 2 secs" → CONTROL ▸ "stop [all]"

✅ First to 3 goals — or most goals when the clock runs out. Beat the keeper!`,
]

// ── Challenges (student-facing, teacher unlocks one at a time) ───────────────
const challenges = [
  {
    id: 'c1-speed-boots',
    title: '👟 Challenge 1 — Speed Boots',
    hint: 'Hold SHIFT to run faster! But watch out — dribbling breaks. Can you figure out why, and fix it?',
    blocks: [
      'Click Player → inside the forever loop, add a FIFTH if block:',
      '  if <key [shift] pressed?> → move 4 steps  (extra speed on top of the arrows!)',
      'Now dribble. See the problem? You are faster than the ball push!',
      'THE FIX: Click Ball → find "move 6 steps" in the dribble if → change 6 to 10',
      'Test both numbers until dribbling feels smooth at full speed',
    ],
  },
  {
    id: 'c2-two-player',
    title: '🎮 Challenge 2 — Two-Player Match',
    hint: 'A second player on WASD! Whoever touches the ball owns it. First to 3 goals wins.',
    blocks: [
      'Duplicate Player (right-click → Duplicate) → rename "Player2" → new costume color',
      'Player2 starts on the right: "go to x: 120 y: 0" → point in direction -90',
      'Player2 forever loop — same four ifs, but with W A S D keys',
      'Ball dribble if: change "touching [Player]?" to "<touching [Player]?> or <touching [Player2]?">',
      '  — use OPERATORS "or" with two SENSING hexagons',
      'Ball kick: add a second key stack — "when [f] key pressed" → if touching Player2 → point towards [Goal] → repeat 16 × move 12',
      'Win check on Ball: after "change Score by 1" add if <Score = 3> → say "🏆 MATCH WON!" → stop all',
    ],
  },
  {
    id: 'c3-slippery-ball',
    title: '🧊 Challenge 3 — Slippery Ball (G3-4)',
    hint: 'Real balls keep rolling! Make your kick slide and slow down gradually — your first friction code.',
    blocks: [
      'VARIABLES → make "KickSpeed" (on Ball)',
      'Change the Space kick stack: instead of repeat 12 × move 12, do:',
      '  set KickSpeed to 12',
      '  repeat until <KickSpeed < 1>:',
      '    move (KickSpeed) steps',
      '    change KickSpeed by -1',
      '    wait 0.03 secs',
      'The ball starts fast and slows down — that is FRICTION!',
      'Discussion: should the ball go toward the Goal, or where your player is FACING?',
    ],
  },
  {
    id: 'c4-golden-goal',
    title: '🥇 Challenge 4 — Golden Goal (G3-4)',
    hint: 'Tied when the clock hits zero? The match does NOT end — next goal wins it all!',
    blocks: [
      'Find Ball\'s clock stack — the part after "repeat until <Time < 1>"',
      'Change it: if <Score = (goals needed to win) - 1> is NOT true… hmm, simpler:',
      '  if the match is tied (both players on the same score in 2-player,',
      '  or Score < 3 in 1-player) when Time runs out:',
      '  say "GOLDEN GOAL — next goal wins! 🥇" → wait until the next GOAL! happens',
      '  (hint: use a variable "GoldenGoal" — set it to 1, and let the GOAL! if stop the game)',
      'Only stop [all] when someone scores after Golden Goal starts',
    ],
  },
]

// ── Metadata ──────────────────────────────────────────────────────────────────
const meta = {
  language: 'scratch',
  challenge: 'Soccer Striker!',
  tagline: 'Dribble, shoot, and beat the goalie — build your own soccer match!',
  teacherOnly: true,
  steps,
  challenges,
  step_count: steps.length,
}

// ── Update both G1-2 and G3-4 coding content items for SOCCER_WEEK ──────────
for (const gradeBand of ['g1-2', 'g3-4']) {
  const [item] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
    JOIN curriculum c          ON c.id  = cd.curriculum_id
    WHERE ci.subject    = 'coding'
      AND ci.grade_band = ${gradeBand}
      AND c.week_number = ${SOCCER_WEEK}
      AND c.grade_band  = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W${SOCCER_WEEK} coding — has the week been seeded?`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title      = 'Soccer Striker!',
        step_count = ${steps.length},
        metadata   = ${meta}
    WHERE id = ${item.id}
  `

  await sql`
    UPDATE curriculum_days
    SET theme = 'Soccer Striker!'
    WHERE id IN (
      SELECT curriculum_day_id FROM curriculum_content
      WHERE content_item_id = ${item.id}
    )
  `

  console.log(`✅ ${gradeBand} W${SOCCER_WEEK}: "Soccer Striker!" — ${steps.length} steps + ${challenges.length} challenges`)
}

await sql.end()
console.log(`\n✅ Done — Soccer Striker seeded for Week ${SOCCER_WEEK} (both grades, same game).`)
