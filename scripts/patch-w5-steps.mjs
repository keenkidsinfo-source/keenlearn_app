/**
 * patch-w5-steps.mjs
 * Updates the G1-2 Space Shooter coding steps in the DB with clearer instructions.
 * Run: node scripts/patch-w5-steps.mjs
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

const sql = postgres(process.env.DATABASE_URL)

const g12Steps = [
  `🚀 Set up your rocket!

① Right-click the Cat sprite on the stage → Delete
② Click the sprite icon (bottom-right) → Choose a Sprite → search "Rocketship" → click it
③ Click the backdrop icon → Choose a Backdrop → search "Stars" → click it
④ Click Rocketship in the sprite list. Drag to code area:
   EVENTS  ▸ "when 🚩 clicked"
   MOTION  ▸ "go to x: 0  y: -130"
   LOOKS   ▸ "set size to 50 %"

✅ Green flag → rocket at the bottom of a starry sky!`,

  `⬅️➡️ Move left and right + add Score!

① Still on Rocketship — drag to a NEW empty spot:
   EVENTS  ▸ "when [left arrow] key pressed"
   MOTION  ▸ "change x by -15"

② Another new empty spot:
   EVENTS  ▸ "when [right arrow] key pressed"
   MOTION  ▸ "change x by 15"

③ VARIABLES → "Make a Variable" → type "Score" → OK
   Find the "when 🚩 clicked" stack → snap at the bottom:
   VARIABLES  ▸ "set Score to 0"

✅ Arrow keys move the rocket. Score shows 0 on screen!`,

  `☄️ Make a falling asteroid!

① Click the sprite icon → Choose a Sprite → search "Rocks" → click it
② Click Rocks in the sprite list. Drag to code area:
   EVENTS  ▸ "when 🚩 clicked"
   LOOKS   ▸ "set size to 50 %"
   CONTROL ▸ "forever"   ← this is the big mouth block

③ INSIDE the forever mouth, add:
   MOTION  ▸ "go to x: ( ) y: 180"
     — in the x gap, OPERATORS ▸ "pick random -180 to 180"
       (drag it in — don't type a number!)

④ Still INSIDE forever, snap below:
   CONTROL ▸ "repeat until < >"
     — inside the hexagon: OPERATORS ▸ "[ ] < [ ]"
       drag MOTION "y position" into the LEFT box
       type -150 in the RIGHT box
       ⚠️ Use < (less than), not > (greater than)!

⑤ INSIDE the repeat-until mouth:
   MOTION  ▸ "change y by -5"
   ⚠️ That's y — NOT x. y moves the sprite up and down!

✅ Green flag → asteroid spawns at the top and falls to the bottom, then resets!`,

  `🔫 Paint a bullet and fire it!

① Click the PAINT icon (brush, bottom-right near sprite icon)
   Draw a short tall line — that's your bullet
② Click "Sprite1" name → rename it "Bullet" → Enter
③ Click Bullet in the sprite list. Drag to code area:
   EVENTS  ▸ "when 🚩 clicked"
   LOOKS   ▸ "hide"
   (bullet starts invisible every game)

④ NEW empty spot — drag a second stack:
   EVENTS  ▸ "when [space] key pressed"
   MOTION  ▸ "go to [Rocketship]"
   LOOKS   ▸ "show"
   CONTROL ▸ "repeat until < >"
     — inside hexagon: OPERATORS "[ ] > [ ]"
       drag MOTION "y position" into LEFT box → type 170 RIGHT
   INSIDE the repeat mouth:
   MOTION  ▸ "change y by 15"   ← goes UP (positive y = up)

⑤ AFTER the repeat block (snap it BELOW, outside the mouth):
   LOOKS   ▸ "hide"
   ⚠️ The "hide" goes BELOW and OUTSIDE the repeat — not inside!

✅ Press Space → bullet shoots up from the rocket and disappears at the top!`,

  `🎯 Bullet hits asteroid — Score goes up!

① Click Bullet in the sprite list
② Find your "when [space] key pressed" stack
③ INSIDE the repeat-until loop, after "change y by 15", add:
   CONTROL ▸ "if < > then"
     — inside the hexagon: SENSING "touching [ ]?"
       click the dropdown → choose "Rocks"
       ⚠️ Pick "Rocks" — NOT Rocketship or anything else!
   INSIDE the if-then mouth:
     VARIABLES ▸ "change Score by 1"
     LOOKS     ▸ "hide"

✅ Press Space — aim at the asteroid. Each hit adds 1 to Score!
Can you get 5 hits? 🚀`,
]

// Find the G1-2 W5 coding content item and update its metadata steps
const result = await sql`
  SELECT ci.id, ci.metadata
  FROM content_items ci
  INNER JOIN curriculum_content cc ON cc.content_item_id = ci.id
  INNER JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  INNER JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE c.grade_band = 'g1-2'
    AND c.week_number = 5
    AND cd.subject = 'coding'
  LIMIT 1
`

if (result.length === 0) {
  console.error('❌ G1-2 W5 coding content item not found')
  await sql.end()
  process.exit(1)
}

const item = result[0]
const meta = typeof item.metadata === 'string' ? JSON.parse(item.metadata) : (item.metadata ?? {})
meta.steps = g12Steps
meta.step_count = g12Steps.length

await sql`
  UPDATE content_items
  SET metadata = ${JSON.stringify(meta)}
  WHERE id = ${item.id}
`

console.log(`✅ G1-2 W5 coding steps updated (${g12Steps.length} steps) — id: ${item.id}`)
await sql.end()
