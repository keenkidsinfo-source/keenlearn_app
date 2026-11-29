/**
 * patch-build-w11.mjs
 * Patches W11 build content items to "Archimedes Screw: Lift Water with a Spiral!"
 * Source: https://www.sciencebuddies.org/stem-activities/build-archimedes-screw
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-build-w11.mjs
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
  topic: 'Inclined Plane · Spiral · Water · Simple Machines · Ancient Engineering',
  wowFactor: 'You can lift water uphill just by SPINNING a spiral — no motor, no pump, just physics!',
  bigQuestion: 'How can turning a spiral move water from a low place to a high place?',
  tagline: 'Spin the spiral — watch water climb!',
  materials: [
    'PVC pipe (1 per student)',
    'Corrugated (flexible) straws — 4–6 per student (wrap around the pipe instead of tubing)',
    'Tape (masking or duct)',
    'Scissors',
    '2 containers for water (bowls or cups)',
    'Something to elevate one container (small box or books)',
    'Optional: food coloring to make water visible inside the straws',
  ],
  vocabulary: ['Spiral', 'Inclined plane', 'Rotate', 'Pocket'],
  resultFields: {
    a: { label: 'Best angle — degrees', key: 'bestAngle' },
    b: { label: 'Spins to fill top container', key: 'spinCount' },
    unit: 'spins',
    leaderboard: 'less',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '🌀',
      title: 'Wrap the Straws',
      text: '1. Tape one straw end to one end of the PVC pipe.\n2. Wrap the straw tightly around the pipe in a spiral — use the bendy (corrugated) part at each curve.\n3. To add the next straw: cut a small slit in the end of your current straw, then slide the new straw inside it. Done — no tape needed at the join!\n4. Keep wrapping until you reach the far end. Tape the last straw down.\n5. Add a few extra pieces of tape along the spiral to hold the loops in place.\n\n👀 Look down the end of the pipe — the straw should spiral all the way around like a spring.\n\n✅ Spin test: roll the pipe between your palms. Spins smoothly? You\'re ready for water!',
      tip: 'Tight loops = water gets trapped in pockets and carried up. Loose loops = water falls straight through. If loops pop loose, add tape.',
    },
    {
      emoji: '💧',
      title: 'Set Up the Water Stations',
      text: 'Now set up your two water stations:\n\nSTATION 1 (LOW): Place one container on the table. Fill it about halfway with water. Add a few drops of food coloring if you have it — the water will be much easier to see as it climbs the straw spiral!\n\nSTATION 2 (HIGH): Elevate the second (empty) container on a box or stack of books. It needs to be HIGHER than Station 1.\n\nFINAL POSITION: Place the LOWER end of your screw into the water in Station 1. Aim the UPPER end over Station 2 so water can drip into it.\n\n⚠️ Tilt the screw at an angle — not too flat (water won\'t move) and not too steep (water falls back down). Start at about 30–40 degrees.',
      tip: 'Cover the table with a cloth or paper — some water will drip. If you have food coloring, blue or red are easiest to see through the straw.',
    },
    {
      emoji: '🔄',
      title: 'Spin the Screw!',
      text: 'The moment of truth — time to lift water uphill!\n\nSTEP 1: Hold the screw at an angle (lower end dipping into Station 1 water, upper end over Station 2).\n\nSTEP 2: Start spinning between your palms! The lower end should dip into the water and scoop it up with each rotation — watch that it dips IN and comes back UP with each turn. If the straw stays underwater the whole time, you are spinning the wrong way!\n\nSTEP 3: Keep spinning steadily. After a few turns you should see water appear inside the straw at the bottom... then start climbing the spiral... then drip out the top into Station 2! 💦\n\nCOUNT YOUR SPINS: How many full rotations until water appears in Station 2?\n\n🏆 CHALLENGE: Can you transfer a whole cup of water using only your Archimedes screw?',
      tip: 'Spin between both palms like you\'re starting a campfire — it gives a smooth, steady rotation. If water pours back down, your angle is too steep. Flatten it a little and try again.',
    },
    {
      emoji: '📐',
      title: 'The Angle Experiment',
      text: 'Time to explore! Keep everything the same but change ONE thing — the angle.\n\nTEST 1 — Gentle slope (~25 degrees): Hold the screw nearly flat. Spin. Does water move up? How fast?\n\nTEST 2 — Medium slope (~35–40 degrees): Tilt a bit steeper. Spin. Better?\n\nTEST 3 — Steep slope (~55+ degrees): Tilt very steep. Spin. What happens to the water?\n\nRECORD what happens for each angle:\n• Did water reach the top?\n• How many spins did it take?\n• Did anything surprising happen?\n\nASK: "Why does too-steep an angle make water fall back down?"\n\nTHE ANSWER: The water is held in tiny pockets inside the straw spiral. The pockets only hold water when both sides curve upward. Too steep → one side tilts downhill → water escapes!',
      tip: 'Let kids discover the too-steep failure themselves — they\'ll feel it when the water slides back through their fingers. No need to warn them first. The surprise is the lesson!',
    },
    {
      emoji: '💡',
      title: 'The Science Behind the Magic',
      text: 'Bring everyone together. Time to explain what just happened!\n\nDraw on the board: a central axis with a straw spiralling around it. Mark dots where the water pockets sit.\n\n"This machine is called the ARCHIMEDES SCREW. It was invented over 2,300 years ago — and it still works TODAY!"\n\nTHE SECRET:\n"When the straw wraps around in a spiral, it creates little POCKETS. Each pocket holds a tiny amount of water. When you spin, the pockets TRAVEL UP the spiral — and the water inside travels with them!"\n\nG1-2 EXPLANATION:\n"Imagine tiny cups stuck to the spiral. Spin → each cup scoops water at the bottom → passes it to the next cup → all the way to the top!"\n\nREAL WORLD USES:\n🌊 Lifting water for irrigation (Egypt, since ~300 BCE)\n🍫 Moving liquid chocolate in factories\n🚽 Wastewater treatment plants\n🌾 Moving grain in grain elevators\n\nASK: "Why do you think farmers in ancient Egypt used this instead of just carrying buckets?"\n(It runs continuously — one person spinning lifts water all day without stopping.)',
      tip: 'Connecting to the real world makes this stick. The chocolate factory one always gets a reaction! Wastewater plants are great too: "The same machine that lifts your poo also lifts your chocolate."',
    },
  ],
}

// ── G3-4 Content ─────────────────────────────────────────────────────────────
const META_G34 = {
  topic: 'Inclined Plane · Helical Screw · Mechanical Advantage · Gravity · Water Pockets · Engineering Design',
  wowFactor: 'The Archimedes screw is a ramp wrapped in a helix — 2,300 years old and still used in modern wastewater treatment plants!',
  bigQuestion: 'What is the relationship between angle, rotation speed, and water transfer rate in an Archimedes screw?',
  tagline: 'The 2,300-year-old water lifter — engineering that outlasted empires.',
  materials: [
    'PVC pipe (1 per student)',
    'Corrugated (flexible) straws — 4–6 per student (wrap around the pipe instead of tubing)',
    'Tape (masking or duct)',
    'Scissors',
    '2 containers for water',
    'Something to elevate one container',
    'Ruler and protractor (for angle measurement)',
    'Timer or stopwatch',
    'Measuring cup (100 mL minimum)',
    'Optional: food coloring',
  ],
  vocabulary: ['Inclined plane', 'Helix', 'Mechanical advantage', 'Angular velocity', 'Water pocket', 'Displacement'],
  resultFields: {
    a: { label: 'Best water transfer — mL/min', key: 'flowRate' },
    b: { label: 'Optimal angle — degrees', key: 'optimalAngle' },
    c: { label: 'Total volume transferred — mL', key: 'totalVolume' },
    unit: 'mL',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '🌀',
      title: 'Build the Archimedes Screw',
      text: '1. Tape one straw end to one end of the PVC pipe.\n2. Wrap tightly in an even spiral — use the corrugated (bendy) section at each curve. Keep loops close together and evenly spaced.\n3. To join the next straw: cut a small slit in the current straw end, slide the new straw inside. No tape needed at the join.\n4. Continue wrapping to the far end. Tape down the last straw.\n5. Add a few extra pieces of tape along the spiral to lock the spacing.\n\n👀 Quality check: look down the axis — loops should be even, not bunched.\n\n🔬 Note: the gap between loops is called the PITCH. Tight pitch = more pockets = more water in transit at once. Keep it consistent.',
      tip: 'Uneven spacing = pockets of different sizes = unpredictable results. Take time here — a well-built screw makes the angle experiment much cleaner.',
    },
    {
      emoji: '📐',
      title: 'The Angle Investigation — Part 1',
      text: 'Set up your water stations and measure your angles BEFORE you test.\n\nStation 1 (LOW): Fill container halfway with coloured water.\nStation 2 (HIGH): Elevate the empty container 20 cm above Station 1.\n\nDesign a systematic test:\n- Test angles: 20°, 30°, 40°, 50°, 60°\n- Constant: spin speed (count out 10 rpm by tapping your foot)\n- Measure: volume transferred in 30 seconds at each angle\n\nBEFORE YOU TEST — make predictions:\n"At what angle do you predict the highest water transfer rate?"\n"At what angle do you predict water will flow BACKWARDS?"\n\nRecord your predictions AND your reasoning. Then test.',
      tip: 'Use a protractor or angle template for consistency. The angle test is best done with two people: one spins, one measures. Volume should be read in the top container after each 30-second trial.',
    },
    {
      emoji: '🔬',
      title: 'The Angle Investigation — Part 2',
      text: 'Run your controlled angle experiment!\n\nFOR EACH ANGLE:\n1. Set the angle (measure with protractor)\n2. Spin at a consistent rate (count "1 and 2 and 3..." for 30 seconds)\n3. Read and record the volume transferred to Station 2\n4. Reset (pour water back) before next trial\n\nDATA TABLE:\nAngle | Volume transferred (mL) | Observations\n20°   | ___                     | ___\n30°   | ___                     | ___\n40°   | ___                     | ___\n50°   | ___                     | ___\n60°   | ___                     | ___\n\nANALYSIS QUESTIONS:\n1. What was the optimal angle?\n2. At what angle did water start flowing back down? Why?\n3. How does the pocket theory explain what you observed?\n4. Would your optimal angle change if you used a steeper-pitched spiral?',
      tip: 'Students often want to rush through the angle tests — remind them that controlled experiments require consistent spin speed across all trials. Inconsistent spin rate is the #1 source of error here.',
    },
    {
      emoji: '⚡',
      title: 'The Speed Investigation',
      text: 'Now keep the angle constant (at your optimal angle from Part 1) and test SPIN SPEED.\n\nTest at 3 speeds:\n• SLOW: 5 rotations per 30 seconds (~10 rpm)\n• MEDIUM: 15 rotations per 30 seconds (~30 rpm)\n• FAST: 30 rotations per 30 seconds (~60 rpm)\n\nMeasure volume transferred in each 30-second trial.\n\nBEFORE YOU TEST:\n"Does twice the spin speed give exactly twice the water transfer? Or more? Or less?"\n\nAFTER TESTING — analyse:\n1. Is the relationship between speed and flow rate linear (proportional)?\n2. At very high speed, does efficiency drop? (Hint: what happens to the pockets when you spin too fast?)\n3. What limits the maximum useful spin speed?\n\nENGINEERING INSIGHT: At very high speed, the water has less time to settle in each pocket before the pocket tips over. The optimal speed is a balance between pocket-fill time and rotation rate.',
      tip: 'Counting rotations with a tapping foot or metronome is surprisingly effective. Have one student count out loud "1-2-3..." while another spins. Record total rotations in the 30 sec trial for accuracy.',
    },
    {
      emoji: '🏛️',
      title: 'The Science Deep Dive',
      text: 'Bring everyone together for the theoretical explanation.\n\nTHE INCLINED PLANE CONNECTION:\n"What simple machine is an Archimedes screw?"\n→ It is an INCLINED PLANE (a ramp) wrapped around a cylinder into a HELIX.\n\n"How does a ramp normally help us?"\n→ A ramp lets us move a heavy object up gradually — trading distance for force.\n\n"The Archimedes screw does the same thing for water."\n→ The ramp (tubing) lets water travel uphill gradually — but wrapped around the pipe so it doesn\'t need to roll anywhere. The ROTATION replaces the pushing.\n\nTHE POCKET MECHANISM:\n"As the screw rotates, the spiral tubing creates a series of alternating air and water pockets. Each pocket is closed on both sides by the curved tubing."\n\n"When the angle is too steep: one wall of each pocket tilts DOWN — water escapes backwards through it. When the angle is just right: both walls of each pocket slope upward — the water is trapped and travels upward with each rotation."\n\nTHE HISTORY:\n• Invented by Archimedes (~287–212 BCE), ancient Greek mathematician and engineer\n• Originally used to pump water OUT OF SHIP HULLS to prevent sinking\n• Later: lifting water from the Nile River to irrigation canals in Egypt\n• Today: wastewater treatment plants worldwide — the screw design doesn\'t clog!',
      tip: 'Draw the pocket cross-section on the board: show the tubing at two different angles. At low angle, both walls curve upward (pocket holds). At high angle, one wall tilts down (pocket fails). This diagram is the aha-moment for most students.',
    },
    {
      emoji: '📊',
      title: 'Engineering Conclusion',
      text: 'Complete your engineering data report:\n\nSECTION 1 — Best Conditions Found:\n• Optimal angle: ___ degrees\n• Optimal spin speed: ___ rpm\n• Maximum water transfer rate: ___ mL per minute\n\nSECTION 2 — Explain the science (use ALL 4 vocabulary words: inclined plane, helix, water pocket, angular velocity):\n"The Archimedes screw works because ___. The water is lifted by ___. If the angle is too steep, ___. The speed affects water transfer because ___."  \n\nSECTION 3 — Design challenge:\nIf you had to transfer 1 LITRE of water from a river up 2 metres to an irrigation channel, and your screw transfers 100 mL/min at the optimal angle:\n• How long would it take?\n• What could you change about the design to make it faster?\n• Why would the screw design be BETTER than a simple bucket-and-rope system?\n\nSECTION 4 — Real world connection:\nWhere in modern engineering is the Archimedes screw principle still used? Can you think of a NEW application?',
      tip: 'Section 3 is a great extension for fast finishers. The calculation: 1000 mL ÷ 100 mL/min = 10 minutes. Ways to speed it up: larger diameter pipe, faster spin, multiple screws in series. Bucket-and-rope disadvantage: requires human effort every stroke, can\'t run automatically.',
    },
  ],
}

// ── Patch W11 build content items ────────────────────────────────────────────
for (const [gradeBand, meta] of [['g1-2', META_G12], ['g3-4', META_G34]]) {
  const [row] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.week_number = 11
      AND c.grade_band = ${gradeBand}
      AND cd.subject = 'build'
    LIMIT 1
  `
  if (!row) {
    console.log(`❌ No W11 build content item for ${gradeBand} — has seed-w11.mjs been run?`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title        = 'Archimedes Screw',
        step_count   = ${meta.steps.length},
        metadata     = ${sql.json(meta)}
    WHERE id = ${row.id}
  `
  console.log(`✅ [${gradeBand}] Patched "${row.title}" → "Archimedes Screw" (${meta.steps.length} steps)`)
}

console.log('\n✅ Done! Archimedes Screw build is live for W11.')
await sql.end()
