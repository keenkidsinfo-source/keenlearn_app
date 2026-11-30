/**
 * patch-build-w13.mjs
 * Patches W13 build content items to "Tri Fidget Spinner" (Rotation & Gears theme)
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-build-w13.mjs
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim(); if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}
const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// ── G1-2 Content ─────────────────────────────────────────────────────────────
const META_G12 = {
  topic: 'Rotation · Fixed Point · Balance · Forces',
  wowFactor: 'You built a spinner that keeps spinning all by itself — just like a real fidget spinner!',
  bigQuestion: 'Can you build a spinner that spins for the longest time?',
  tagline: 'Spin it, time it, beat the record!',
  materials: [
    'Cardstock or thin cardboard (1 sheet per child)',
    'Toothpick (1 per child)',
    '4 pennies per child',
    'Double-sided tape',
    'Scissors',
    'Foam block or eraser (to push the toothpick through)',
    'Pencil',
    'Timer (teacher phone)',
  ],
  vocabulary: [
    'Rotation — when something spins around a fixed center point',
    'Fixed point — the center of the spinner that stays still',
    'Shape — the three-arm design that makes it balanced',
    'Force — the push you give to make it spin',
    'Friction — the force that slowly stops the spinner',
    'Motion — the movement of the spinner as it turns',
  ],
  resultFields: {
    a: { label: 'Spin time', key: 'spinTime' },
    b: { label: 'Spinner spins freely without falling over', key: 'spinsFree', type: 'boolean' },
    unit: 'seconds',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '📐',
      title: 'Draw Your Spinner Shape',
      text: 'Time to draw the three-arm spinner shape on your cardstock!\n\nUSING COINS AS A GUIDE:\n1. Place one penny in the CENTER of your cardstock and trace around it lightly with a pencil. This is where your toothpick will go — the fixed point!\n2. Now place the other THREE pennies around the center coin, equally spaced like the points of a triangle — one at the top, one at the bottom-left, one at the bottom-right.\n3. Trace around each outer penny.\n4. Connect the outer circles to the center circle with two curved lines on each side, making each arm look like a rounded paddle.\n5. Remove the coins and look at your shape — you should see a three-arm spinner!\n\n✅ Shape check: all three arms should look roughly the same size and shape. Hold it up and squint — does it look balanced?\n\n👀 Tip: draw slowly and keep your coin still with one finger while you trace with the other hand.',
      tip: 'If the template print-out is available, skip the tracing step and go straight to cutting. The coin method works great if template copies run out.',
    },
    {
      emoji: '✂️',
      title: 'Cut Out Your Spinner',
      text: 'Carefully cut out your spinner shape along the pencil lines.\n\n1. Cut around the OUTSIDE of the three arms first — go slowly around the curves. Curves are trickier than straight lines!\n2. Cut around the small center circle LAST — leave it for now if it is easier to hold the cardstock flat.\n\n✂️ Cutting tips:\n• Turn the CARDSTOCK, not your scissors — rotate the paper into the scissors as you cut curves.\n• Short snips around curves, long cuts on straight sections.\n• If you go a little outside the line, that is OK — it does not need to be perfect!\n\n✅ Cut-out check: the spinner should sit flat on the table. No torn sections or jagged edges on the arm tips.\n\n🛡️ Safety reminder: scissors point away from fingers and bodies. When walking, hold scissors point-down.',
      tip: 'Thicker cardstock cuts better than thin printer paper for this — it holds its shape when spinning. If a child\'s spinner is too flimsy, fold it in half and cut both layers at once to double the thickness.',
    },
    {
      emoji: '🪙',
      title: 'Add the Penny Weights',
      text: 'The pennies are what make your spinner spin longer — they add weight to the tips of the arms!\n\n1. Tear a small piece of double-sided tape for each arm tip.\n2. Stick one piece of tape on the TOP side of each arm tip — right at the very end of each arm.\n3. Press one penny firmly onto each tape piece. The penny should sit flat and centered on the arm tip.\n4. Flip the spinner over and press each penny from underneath too — press hard for 5 seconds so the tape really grips.\n\n✅ Weight check: none of the pennies should wiggle loose when you shake the spinner gently.\n\nWhy does this work?\nThe pennies make the tips of the arms HEAVIER. When you spin it, those heavy tips want to keep moving — just like when you twirl in a circle and your arms want to stay out!',
      tip: 'Make sure the penny is as close to the CENTER of each arm tip as possible — if it is lopsided to one side, the spinner will wobble when it spins. A wobbly spinner slows down faster!',
    },
    {
      emoji: '🏹',
      title: 'Make the Center Hole & Add the Toothpick',
      text: 'The toothpick is the AXLE — the fixed center that the spinner spins around!\n\n1. Find the center circle you traced earlier. This is exactly where the toothpick goes.\n2. Place your spinner on top of the foam block or eraser.\n3. Push the sharp end of the toothpick through the center of the circle — straight down, perpendicular to the spinner. Use steady, firm pressure — do not wiggle it sideways.\n4. The toothpick should poke through cleanly. Push it until it sticks out about 1 cm from the bottom of the spinner.\n5. The toothpick should be SNUG — not wobbly. If the hole is too big and it wobbles, add a tiny piece of tape around the toothpick where it meets the cardstock.\n\n✅ Axle check: hold the toothpick between two fingers and let the spinner hang. It should sit horizontally (flat), not tilting to one side. If it tilts, the hole is off-center — try again 1 mm toward the high side.\n\n⚠️ Safety: toothpick tips are sharp! Hold near the middle when pushing through.',
      tip: 'The most common issue here is a hole that is too far off-center. If the spinner visibly tilts when hanging, it will wobble badly when spinning. It is worth making a new one — this step matters most for spin time.',
    },
    {
      emoji: '🌀',
      title: 'Test Your Spinner!',
      text: 'Time to find out how long YOUR spinner spins!\n\nHOW TO SPIN IT:\n1. Hold the toothpick between your thumb and index finger — grip it lightly.\n2. With your other hand, flick one of the arms firmly — a quick, strong flick near the arm tip works best.\n3. Let go! Watch it spin!\n\nTIMING YOUR SPIN:\n• One person flicks and lets go.\n• Another person starts the timer the moment it is released.\n• Stop the timer when the spinner clearly slows to a stop.\n• Record your best time out of 3 tries.\n\n🔧 IF YOUR SPINNER WOBBLES BADLY:\n• Check that all 3 pennies are in place and centered.\n• Check that the toothpick is straight through the center.\n• A little wobble is normal — a LOT of wobble means the hole or pennies need adjusting.\n\n🏆 SPINNER SHOWDOWN:\nOnce everyone has their best time, compare! Who had the longest spin?\n\n✅ Enter your best time in the app!',
      tip: 'The flicking technique matters a lot — a smooth, fast flick around the arm tip gives much longer spins than a slow push. Let each child practice a few times before recording their official time.',
    },
  ],
}

// ── G3-4 Content ─────────────────────────────────────────────────────────────
const META_G34 = {
  topic: 'Rotation · Angular Momentum · Friction · Center of Mass · Engineering Design',
  wowFactor: 'The same physics that keeps satellites in orbit keeps your spinner spinning — angular momentum at work!',
  bigQuestion: 'What design choices make a spinner last longer? Build, test, and find out.',
  tagline: 'Engineer your spinner. Optimise. Dominate the leaderboard.',
  materials: [
    'Cardstock or thin cardboard (1 sheet per child)',
    'Toothpick (1 per child)',
    '4 pennies per child',
    'Double-sided tape',
    'Scissors',
    'Foam block or eraser (axle-hole jig)',
    'Pencil + ruler',
    'Timer',
    'Extra cardstock (for iteration)',
  ],
  vocabulary: [
    'Rotation — spinning movement around a fixed axis',
    'Fixed point / axle — the center pin that all rotation happens around',
    'Angular momentum — the spinning "force" that keeps the spinner going; harder to stop when mass is farther from center',
    'Friction — force at the axle that slows rotation down over time',
    'Center of mass — the balance point; must sit exactly on the axle for smooth spinning',
    'Centripetal force — the inward force that keeps the arms from flying outward',
  ],
  resultFields: {
    a: { label: 'Spin time', key: 'spinTime' },
    b: { label: 'Spinner spins freely without wobble', key: 'spinsFree', type: 'boolean' },
    unit: 'seconds',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '📐',
      title: 'Design Your Spinner',
      text: 'Before you cut anything, think about what makes a spinner spin longer.\n\nKEY DESIGN VARIABLES:\n1. ARM SHAPE — the three arms should be symmetrical (identical). An asymmetric spinner has an unbalanced center of mass → it wobbles → friction increases → it stops faster.\n2. WEIGHT PLACEMENT — pennies at the arm TIPS (farther from center) increase angular momentum more than pennies near the center. This is the same reason figure skaters extend their arms to slow their spin!\n3. CENTER HOLE PRECISION — if the toothpick is off-center, the spinner wobbles. A wobbling spinner loses energy to vibration. The center must be exact.\n\nDRAW YOUR SPINNER:\n1. Mark the exact center of your cardstock.\n2. Use a coin or ruler to draw three equally-spaced arms radiating from the center — 120° apart (or simply: one up, two down at equal angles).\n3. Trace a penny at the tip of each arm. Connect arm edges smoothly.\n\n✅ Before cutting: hold your drawing up. Do all three arms look identical in size and shape?\n\nTEACH CONCEPT: "More mass farther from the center = more angular momentum = spins longer. Exact center = less wobble = less friction loss. These two factors will determine your leaderboard position."',
      tip: 'Students who plan the center hole first (mark it, don\'t just eyeball it) consistently produce better spinners. Have them mark the center with a small + cross before drawing any arms.',
    },
    {
      emoji: '✂️',
      title: 'Cut With Precision',
      text: 'Accurate cutting keeps the arms symmetrical — and symmetry = balance = longer spins.\n\nCUTTING STRATEGY:\n1. Cut the outer curves of each arm first — rotate the cardstock into the scissors rather than moving the scissors around the curve.\n2. Cut the same amount of material from each arm — do not rush one arm and slow down on another.\n3. After cutting, lay the spinner flat and compare the three arms visually. If one looks noticeably bigger, trim it down.\n\nBALANCE TEST:\n• Place the spinner on a pencil tip at the center mark. Does it balance? Or does one arm always dip down?\n• A dipping arm is heavier — trim a tiny amount from it, or position its penny slightly closer to the center than the others.\n\n✅ The spinner should balance horizontally on a pencil tip (or close to it) BEFORE you add pennies.\n\nWHY IT MATTERS: unbalanced spinning objects vibrate. Vibration is wasted energy — energy that could have kept the spinner going instead goes into shaking the axle. Pro tip: racing-car wheels are "balanced" by adding tiny weights to the rim for exactly this reason.',
      tip: 'The balance-on-pencil-tip test is powerful because students can see the problem and fix it themselves. It also teaches the concept of center of mass in a tactile way.',
    },
    {
      emoji: '🪙',
      title: 'Attach the Penny Weights',
      text: 'The penny placement is your biggest performance lever.\n\nWHERE TO PLACE THE PENNIES:\n• Physics says: the FARTHER from center, the more angular momentum per penny.\n• But: pennies too far out can make the arms flex or wobble if the cardstock is thin.\n• Best position: centered on the arm tip — as far out as the arm goes.\n\nHOW TO ATTACH:\n1. Cut three small pieces of double-sided tape.\n2. Stick tape on the TOP of each arm tip.\n3. Press a penny firmly onto the tape — centered on the arm tip.\n4. Flip the spinner over. Press each penny from underneath for 5 full seconds.\n5. Shake the spinner gently. If a penny moves, re-tape it.\n\nEXPERIMENT IDEA (if time allows):\n• Build TWO spinners: one with pennies at the tips, one with pennies halfway between center and tip.\n• Time both. Which spins longer?\n• This is a controlled experiment — only the penny position changes!\n\n✅ All three pennies are firmly attached, centered on each arm tip, and symmetrically placed.',
      tip: 'If you have time for the two-spinner experiment, have pairs do it together — one builds "tips" and one builds "middle." The class data will almost always show the tip-placement spinner winning.',
    },
    {
      emoji: '🏹',
      title: 'Install the Axle',
      text: 'The axle is the most precision-critical part of the whole build.\n\nWHY AXLE PRECISION MATTERS:\n• If the toothpick is off-center by even 1–2 mm, the center of mass does NOT sit on the axle.\n• Off-center spinning = wobble = vibration = energy loss.\n• The hole must be: exactly centered, perpendicular to the cardstock (straight through, not at an angle), and snug (no play/wiggle).\n\nINSTALLATION:\n1. Place the spinner on the foam block at the center mark.\n2. Hold the toothpick perfectly vertical and push steadily straight down through the center mark. Do NOT rock it sideways.\n3. Push until 1 cm sticks out the bottom.\n4. Hold the toothpick between two fingers and let the spinner hang freely.\n   • Spins horizontally → center is correct ✅\n   • Tilts to one side → off-center → remove, fill hole with tiny paper scrap and tape, try again 1–2 mm in the direction of the HIGH side.\n5. If the hole is loose (toothpick wiggles), wrap 2–3 layers of tape around the toothpick at the cardstock interface.\n\n✅ Spinner hangs horizontal from the toothpick AND the toothpick is snug without wobbling.',
      tip: 'The toothpick-hang test is the clearest feedback a student gets on hole precision. Have every student do it before proceeding — a tilted spinner is obvious and they can fix it themselves.',
    },
    {
      emoji: '🌀',
      title: 'Spin, Time & Iterate',
      text: 'Test your spinner and use the data to improve it.\n\nSPINNING TECHNIQUE:\n1. Hold the toothpick lightly between thumb and index finger.\n2. Flick an arm tip firmly — a fast, clean flick tangent to the arm tip gives the most spin.\n3. Release the toothpick immediately after flicking — gripping it slows the spin through friction.\n\nRECORD YOUR DATA:\n| Try | Spin Time |\n|-----|-----------|\n| 1   |           |\n| 2   |           |\n| 3   |           |\n| Best|           |\n\nITERATION QUESTIONS:\n• Did your spinner wobble? → Axle problem. Recheck center.\n• Did it stop within 5 seconds? → Check penny attachment and arm symmetry.\n• Did one arm always drop first when wobbling? → That arm is heavier — reposition its penny.\n\nCLASS ANALYSIS:\n• Compare times across the class. What do the longest-spinning designs have in common?\n• Did tip-pennies beat middle-pennies? By how much?\n\n✅ Enter your BEST spin time in the app!',
      tip: 'The iteration step is where the real learning happens — getting students to identify WHY their spinner performed the way it did (not just "it wobbled") develops real engineering thinking. Push for specific diagnoses.',
    },
    {
      emoji: '💡',
      title: 'The Physics: Why Does It Keep Spinning?',
      text: 'Bring the class together. Connect the spinner to the science.\n\nANGULAR MOMENTUM:\n"When you flicked the spinner, you gave it angular momentum — spinning \'stored motion.\' An object wants to KEEP spinning once it starts, and it takes a force (friction) to slow it down. More mass farther from the center = more angular momentum = harder to stop."\n\nThis is why:\n• Pennies at the TIPS spin longer than pennies in the MIDDLE.\n• A heavy flywheel (like in a car engine) spins for much longer than a light disc.\n• Figure skaters bring arms IN to spin FASTER — they reduce the distance of their mass from center, which speeds up rotation (angular momentum is conserved).\n\nFRICTION IS THE ENEMY:\n"The only thing slowing your spinner down is friction at the axle — the toothpick rubbing against the cardstock hole. A snug but smooth axle loses less energy than a wobbly one (which rubs at an angle)."\n\nCONNECT TO GEARS:\n"Real gears use the same rotation principles. A small gear with teeth drives a large gear — the axles are fixed, the teeth transfer force from one spinning object to another. Same physics you just built!"\n\nASK: "What would happen if you used HEAVIER weights? Or a longer toothpick? What\'s the limit?"',
      tip: 'The figure-skater example always lands well — many students have seen it. If you have a spinning chair available, demonstrate: arms out = slow spin, arms in = fast spin. This is angular momentum conservation made visceral.',
    },
  ],
}

// ── Patch W13 build content items ────────────────────────────────────────────
for (const [gradeBand, meta] of [['g1-2', META_G12], ['g3-4', META_G34]]) {
  const [row] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.week_number = 13
      AND c.grade_band = ${gradeBand}
      AND cd.subject = 'build'
    LIMIT 1
  `
  if (!row) {
    console.log(`❌ No W13 build content item for ${gradeBand} — has the seed script been run for W13?`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title      = 'Tri Fidget Spinner',
        step_count = ${meta.steps.length},
        metadata   = ${sql.json(meta)}
    WHERE id = ${row.id}
  `
  console.log(`✅ [${gradeBand}] "${row.title}" → "Tri Fidget Spinner" (${meta.steps.length} steps)`)
}

console.log('\n✅ Done! Tri Fidget Spinner is live for W13.')
await sql.end()
