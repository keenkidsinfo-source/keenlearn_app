/**
 * patch-w9-g12-kickonly.mjs
 * Week 9 "Soccer Striker" — G1-2 TRIMMED to kick-only (19 steps); G3-4 full (25).
 * Same script as patch-w9-microsteps.mjs, except the G1-2 list stops at Step 19.
 * Run this INSTEAD of patch-w9-microsteps.mjs (safe to run after it, too).
 *
 * Two step lists:
 *   G3-4: full game — 25 micro-steps, including broadcast reset, goalie, clock
 *         (owners' decision, Oct 24, 2026).
 *   G1-2: KICK-ONLY — 19 micro-steps, Steps 1–19 only (owners' decision,
 *         Oct 27, 2026: G1-2 will not finish a longer list). Move, dribble,
 *         kick — NO Score variable, NO goal detection, NO goalie/clock core.
 *         Step 19 (the kick) IS the finish line. Fast finishers ask the
 *         teacher for a challenge instead. G1-2 challenges are untouched.
 *
 * ALSO fixes, in the same run:
 *   1. Visibility: the original seed copied Week 6's teacherOnly: true, which
 *      hid all steps from students. This patch states it EXPLICITLY:
 *      teacherOnly: false → steps ARE student-facing.
 *   2. Kick reliability: the kick stack now pops the ball 20 steps free of
 *      the Player BEFORE the repeat, so the dribble loop stops fighting the
 *      kick mid-flight (previously kicks only worked when the Player happened
 *      to face the goal).
 *   3. Save feel: on a Goalie SAVE, only the Ball returns to center — the
 *      Player does NOT teleport to kickoff (that teleport is for goals only).
 *
 * Challenges, tagline and language are left untouched.
 *
 * Run from the repo root:  node scripts/patch-w9-g12-kickonly.mjs
 * Then refresh a G1-2 and a G3-4 student page and confirm the steps appear.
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

// ── Shared steps 1–21 (both bands) ───────────────────────────────────────────
const shared = [
  // Setup
  `⚽ Step 1 — Delete the Cat!
Right-click the Cat sprite → Delete.`,

  `⚽ Step 2 — Paint your pitch!
Click the backdrop icon → Paint.
Paint it green all over, with a white line down the middle and a white circle in the center.`,

  `⚽ Step 3 — Add your player!
Click the sprite icon → Choose a Sprite → pick a player (or Paint your own!).
Rename it "Player" (right-click → Rename).`,

  `⚽ Step 4 — Player starts on the left!
Click Player → drag to the code area:
EVENTS ▸ "when 🚩 clicked"
MOTION ▸ "go to x: -170  y: 0"`,

  `⚽ Step 5 — Face the goal, right size!
On the same stack, add:
MOTION ▸ "point in direction 90"
LOOKS ▸ "set size to 60 %"
✅ Green flag → your player stands at the left of the pitch, facing the goal!`,

  // Movement
  `🕹️ Step 6 — Add a forever block!
On your 🚩 stack, add:
CONTROL ▸ "forever"
Everything for moving goes INSIDE this forever.`,

  `🕹️ Step 7 — Move RIGHT!
Inside the forever, add:
CONTROL ▸ "if < > then"
Hexagon: SENSING ▸ "key [right arrow] pressed?"
Inside the if: MOTION ▸ "point in direction 90" → "move 5 steps"`,

  `🕹️ Step 8 — Move LEFT!
Add a second if, same way:
if <key [left arrow] pressed?> → point in direction -90 → move 5 steps`,

  `🕹️ Step 9 — Move UP!
Add a third if:
if <key [up arrow] pressed?> → point in direction 0 → move 5 steps`,

  `🕹️ Step 10 — Move DOWN!
Add a fourth if:
if <key [down arrow] pressed?> → point in direction 180 → move 5 steps`,

  `🕹️ Step 11 — Stay on the pitch!
Still inside the forever, below the ifs, add:
MOTION ▸ "if on edge, bounce"
✅ Green flag → run in all four directions!`,

  // Ball / dribble
  `⚽ Step 12 — Add the Ball!
Add a Ball sprite (Choose a Sprite → "Soccer Ball", or Paint a circle).
Rename it "Ball" → set size to 45%.`,

  `⚽ Step 13 — Ball starts near the middle!
Click Ball → drag to the code area:
EVENTS ▸ "when 🚩 clicked"
MOTION ▸ "go to x: -120  y: 0"
CONTROL ▸ "forever"`,

  `⚽ Step 14 — Ball copies the player's facing!
Inside the Ball's forever, add:
CONTROL ▸ "if < > then"
Hexagon: SENSING ▸ "touching [Player]?"
Inside the if: MOTION ▸ "point in direction (direction of Player)"
How to get it: stay in the BALL's code and open the light-blue SENSING blocks.
Find the block that says "(x position) of (Sprite1)" and drag it into the hole in "point in direction".
Then click its FIRST dropdown and choose "direction", and its SECOND dropdown and choose "Player".
🎯 CHECK: your block MUST read "direction of Player"!
If it only says "direction" with no Player, it is the Ball's own — the ball will go the wrong way. Ask your teacher to check it!`,

  `⚽ Step 15 — Ball moves a little FASTER!
Inside that same if, add:
MOTION ▸ "move 6 steps"
🤔 Player moves 5, Ball moves 6. Why MORE? Try 5 later — if the ball is slower than you, it sticks to your feet and jitters!
✅ Dribble the ball all the way across the pitch!`,

  // Goal / shoot
  `🥅 Step 16 — Paint the Goal!
Sprite icon → Paint → draw a tall white goal frame.
Make the frame THICK, not a thin line — the ball jumps 12 steps at a time and can leap clean over a thin line without ever touching it!
Rename it "Goal" → drag it to the RIGHT edge of the pitch (x: 222, y: 0).`,

  `🥅 Step 17 — Space only works NEAR the ball!
Click Ball → NEW empty stack:
EVENTS ▸ "when [space] key pressed"
CONTROL ▸ "if < > then"
Hexagon: SENSING ▸ "touching [Player]?"
🔮 Predict: press Space when you are FAR from the ball. What happens — and why?`,

  `🥅 Step 18 — Aim at the Goal!
Inside that if, add:
MOTION ▸ "point towards [Goal]"`,

  `🥅 Step 19 — KICK!
Inside the same if, below the point block, add:
MOTION ▸ "move 60 steps" — this pops the ball free of the Player! (Touching range is about 48 steps, so 60 gets the ball fully clear and the dribble code stops fighting the kick — a smaller pop does NOT work.)
Then add:
CONTROL ▸ "repeat 16"
Inside the repeat: MOTION ▸ "move 12 steps" → CONTROL ▸ "wait 0.03 secs"
✅ Dribble past the halfway line, stand on the ball, press Space — GOAL!
(A kick travels 60 + 16 × 12 = 252 steps. From kickoff it still stops just short — on purpose! You have to dribble into range first.)`,

  // Score
  `🎉 Step 20 — Make the Score!
VARIABLES → "Make a Variable" → "Score" → OK.
Click Ball → on the 🚩 stack add: VARIABLES ▸ "set Score to 0"`,

  `🎉 Step 21 — Score a goal!
In Ball's forever loop, add a SECOND "if < > then" below the dribble if:
Hexagon: SENSING ▸ "touching [Goal]?"
Inside the if:
VARIABLES ▸ "change Score by 1"
LOOKS ▸ "say [GOAL! ⚽] for 1 secs"
Then, still inside the same goal if, add the win check:
CONTROL ▸ "if <(Score) = [3]> then"
Inside it: LOOKS ▸ "say [GOAL! YOU WIN! 🏆] for 2 secs" → CONTROL ▸ "stop [all]"
(First to 3 goals wins — without this, the game never stops at 3!)`,
]

// ── G3-4 finish: broadcast reset + goalie + clock ─────────────────────────────
const g34Finish = [
  `🎉 Step 22 — Reset after a goal!
Inside that same goal if, below the "say" block, add:
MOTION ▸ "go to x: 0  y: 0"
EVENTS ▸ "broadcast [ResetPlayer]"
Click Player → NEW stack:
EVENTS ▸ "when I receive [ResetPlayer]"
MOTION ▸ "go to x: -170  y: 0" → "point in direction 90"
✅ Score twice — Score shows 2 and everyone resets to kickoff both times!`,

  `🧤 Step 23 — Add the Goalie!
Add a Goalie sprite → put it in front of the goal: go to x: 195  y: 0.
LOOKS ▸ "set size to 70 %" — a smaller goalie leaves gaps to shoot through!
Click Goalie:
EVENTS ▸ "when 🚩 clicked"
CONTROL ▸ "forever"
Inside: MOTION ▸ "glide 2.5 secs to x: 195  y: 80"
        MOTION ▸ "glide 2.5 secs to x: 195  y: -80"
(The wide, slow patrol is on purpose — it leaves the middle open part of each trip, so you CAN score by shooting when the goalie is far from your lane. A narrow patrol blocks everything!)`,

  `🧤 Step 24 — Goalie SAVES!
Click Ball → in the forever loop add a THIRD "if < > then":
Hexagon: SENSING ▸ "touching [Goalie]?"
Inside: LOOKS ▸ "say [Saved! 🧤] for 1 secs"
        MOTION ▸ "go to x: 0  y: 0"
(The Ball jumps back to center — but the Player STAYS where they are. Only a goal sends everyone back to kickoff!)`,

  `⏱️ Step 25 — Match clock!
VARIABLES → make "Time".
NEW stack — this must be its OWN green-flag stack, NOT below the forever block (a loop after a forever never runs!):
EVENTS ▸ "when 🚩 clicked"
Then add:
"set Time to 60" → CONTROL ▸ "repeat until <Time < 1>"
Inside: "wait 1 secs" → "change Time by -1"
After the loop: "say [FULL TIME! 🏁] for 2 secs" → CONTROL ▸ "stop [all]"
✅ First to 3 goals — or most goals when the clock runs out. Beat the keeper!`,
]

// ── G1-2 finish: NONE — kick-only trim (Oct 27, 2026) ────────────────────
// G1-2 stops at Step 19 (the kick). Steps 20–21 (Score, goal if) and the
// old Steps 22–23 (ball-only reset, celebration) are NOT included, so there
// is no Score variable and nothing that can climb or need a reset.

const stepsByBand = {
  'g1-2': shared.slice(0, 19),  // kick-only: Steps 1–19
  'g3-4': [...shared, ...g34Finish],
}

// ── Apply per grade band ──────────────────────────────────────────────────────
for (const gradeBand of ['g1-2', 'g3-4']) {
  const steps = stepsByBand[gradeBand]
  const [item] = await sql`
    SELECT ci.id, ci.title, ci.metadata
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
    JOIN curriculum c          ON c.id  = cd.curriculum_id
    WHERE ci.subject    = 'coding'
      AND ci.grade_band = ${gradeBand}
      AND c.week_number = 9
      AND c.grade_band  = ${gradeBand}
    LIMIT 1
  `

  if (!item) {
    console.warn(`⚠️  Not found: ${gradeBand} W9 coding`)
    continue
  }

  const meta = typeof item.metadata === 'string'
    ? JSON.parse(item.metadata)
    : (item.metadata ?? {})

  const before = meta.teacherOnly
  meta.steps = steps
  meta.step_count = steps.length
  // Explicit visibility choice: steps ARE student-facing for Week 9.
  meta.teacherOnly = false

  await sql`
    UPDATE content_items
    SET step_count = ${steps.length},
        metadata   = ${JSON.stringify(meta)}
    WHERE id = ${item.id}
  `

  console.log(`✅ ${gradeBand} W9 "${item.title}" — ${steps.length} micro-steps, teacherOnly: ${before} → false (challenges kept: ${meta.challenges?.length ?? 0})`)
}

await sql.end()
console.log('\n✅ Done — refresh a G1-2 and a G3-4 student page and confirm the micro-steps appear.')
