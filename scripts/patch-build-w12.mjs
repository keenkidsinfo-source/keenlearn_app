/**
 * patch-build-w12.mjs
 * Patches W12 build content items to "Rube Goldberg Machine Challenge"
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-build-w12.mjs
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
  topic: 'Chain Reactions · Energy Transfer · Simple Machines · Engineering Design',
  wowFactor: 'One push sets off a whole chain — car → dominoes → marbles — without touching it again!',
  bigQuestion: 'Can you build a machine that completes a task through a chain reaction?',
  tagline: 'One push. Four steps. Pure chain-reaction magic!',
  materials: [
    'Toy car',
    'Marble',
    'Cardstock (to roll into tube ramps)',
    'Wooden blocks or LEGO bricks (for the domino line)',
    '2 small cups',
    'Masking tape',
    'Long skewers (as side rails and guides)',
    'Scissors',
  ],
  vocabulary: ['Chain reaction', 'Energy transfer', 'Domino effect', 'Simple machine'],
  resultFields: {
    a: { label: 'Marble dropped into the goal cup', key: 'marbleInCup', type: 'boolean' },
    b: { label: 'Machine met all challenge requirements', key: 'allRequirementsMet', type: 'boolean' },
    unit: 'points',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '📜',
      title: 'Build Your Ramp',
      text: 'You\'re going to roll a cardstock tube into a ramp for your car!\n\n1. Take a sheet of cardstock and roll it into a tube. Tape the edge so it holds its shape.\n2. Tape skewers along the sides of the tube as rails — these stop the car from falling off the edges.\n3. Prop one end of the tube up on a stack of blocks or books to make a slope. The steeper the ramp, the faster the car!\n4. Place the car at the top. Let it go — does it roll all the way to the bottom?\n\n✅ Ramp test: the car should roll out the bottom with enough speed to knock something over. If it barely moves, raise the ramp higher.\n\n👀 Tip: Tape the bottom of the ramp to the table so it doesn\'t slide when the car rolls off.',
      tip: 'Roll the cardstock tightly for a stiff tube — a floppy tube will bend under the car. If the car gets stuck, smooth out any bumps in the tube with your fingers.',
    },
    {
      emoji: '🧱',
      title: 'Set Up the Domino Line',
      text: 'Time to build your domino chain — these blocks carry the energy from the car to the marble cup!\n\n1. Stand your wooden blocks or LEGO bricks in a line, one after the other, starting right where the car rolls off the ramp.\n2. Space each block about half a block-width apart — close enough so each one tips the next, but not so close they\'re already touching.\n3. Test the domino chain on its own BEFORE connecting it to the ramp: tap the first block gently with your finger. Does it topple all the way to the last one?\n4. If a gap is too big, move those blocks closer. If they all fall at once, spread them out a little.\n\n✅ Domino test: the whole chain should fall in one go, with the last block clearly toppling forward.\n\n⚠️ Important: the LAST block needs to tip over something — that\'s the marble cup in the next step!',
      tip: 'Heavier blocks (wooden ones) work better than light ones for knocking the next one reliably. If using LEGO bricks, build small rectangular towers instead of stacking flat tiles.',
    },
    {
      emoji: '🎱',
      title: 'Balance the Marble Cup',
      text: 'The last domino needs to tip over a cup full of marbles. Here\'s how to set it up:\n\n1. Place one cup on the table right next to where your last domino will fall.\n2. Put 3–5 marbles in the cup — enough that you can hear them when the cup tips!\n3. Balance the cup so it is JUST on the edge of tipping. You want the last domino block to barely touch it and knock it over — not for it to fall on its own.\n4. Test it: push the last domino gently with your finger. Does it knock the cup over and spill the marbles?\n\n✅ Cup test: the last domino should topple the cup cleanly. The cup should NOT be in the path of the falling dominos before the last one.\n\n👀 Tip: a cup that is half-full tips much more easily than an empty one — the marbles lower the centre of gravity and make it wobble.',
      tip: 'Position the cup so the last block hits it near the top. A hit near the bottom won\'t tip it — a hit near the top uses leverage to push it over. Try different heights and positions.',
    },
    {
      emoji: '🥤',
      title: 'Attach the Catching Cup',
      text: 'The marbles need somewhere to land! Your teacher has already taped a cup to the side edge of the table — this is the catching cup.\n\nYour job is to position the marble cup so the marbles FALL INTO the catching cup when tipped.\n\n1. Tip the marble cup by hand (without the dominos) and watch where the marbles land. They should arc off the table edge into the catching cup below.\n2. If the marbles miss the catching cup, adjust the position of the marble cup — move it closer to the table edge, or change the angle it faces.\n3. Use tape to mark exactly where the marble cup should sit — that way if it gets bumped during setup you can reset it quickly.\n\n✅ Marble test: tip the marble cup by hand 2 times. Both times the marbles should land in the catching cup.\n\n🏆 You are now ready to run the FULL chain reaction!',
      tip: 'Marbles roll fast and in unpredictable directions once loose. Use a cup with a wide opening for the catcher. If marbles keep bouncing out, place a folded paper towel in the bottom of the catching cup to cushion them.',
    },
    {
      emoji: '🚀',
      title: 'Run the Full Chain Reaction!',
      text: 'You\'ve built and tested every step separately. Now connect them all and go!\n\nFINAL CHECK before you launch:\n□ Ramp is propped at the right angle, bottom taped to table\n□ Car is at the top of the ramp, ready to roll\n□ First domino is right in the path of the car\n□ All dominos are spaced evenly\n□ Marble cup is in position, touching the last domino\n□ Catching cup is taped to the table edge\n\nRELEASE THE CAR and watch!\n\n🎉 If the whole chain works: count your steps — 4 out of 4!\n\n🔧 If it breaks somewhere:\n• Write down WHICH step failed\n• Fix only that step, then try again\n• Keep counting your tries\n\n✅ The goal is to complete all 4 steps in one go. Test each step separately as many times as you need — then go for the full chain!',
      tip: 'Most students need 3–5 tries before the full chain works. That is completely normal and expected — debugging IS the engineering. Celebrate every partial success: "2 steps! Now fix step 3!"',
    },
  ],
}

// ── G3-4 Content ─────────────────────────────────────────────────────────────
const META_G34 = {
  topic: 'Chain Reactions · Kinetic & Potential Energy · Energy Transfer · Engineering Design Process',
  wowFactor: 'A Rube Goldberg machine converts potential energy into a cascade of kinetic energy transfers — engineering complexity in service of simplicity!',
  bigQuestion: 'How can you engineer a 4-step chain reaction where each step reliably transfers energy to the next?',
  tagline: 'Engineer a chain reaction — test, debug, optimise.',
  materials: [
    'Toy car',
    'Marble',
    'Cardstock (roll into tubes for ramps)',
    'Wooden blocks or LEGO bricks (domino chain)',
    '2 small cups',
    'Masking tape',
    'Long skewers (rails and guides)',
    'Scissors',
    'Ruler (to measure domino spacing)',
    'Pencil and paper (to sketch the design and record tries)',
  ],
  vocabulary: ['Chain reaction', 'Potential energy', 'Kinetic energy', 'Energy transfer', 'Iteration'],
  resultFields: {
    a: { label: 'Marble dropped into the goal cup', key: 'marbleInCup', type: 'boolean' },
    b: { label: 'Machine met all challenge requirements', key: 'allRequirementsMet', type: 'boolean' },
    unit: 'points',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '📐',
      title: 'Plan & Sketch First',
      text: 'Before building anything, sketch your chain reaction on paper.\n\nDraw each step and label the energy transfer at each point:\n\nSTEP 1: Car rolls down ramp\n→ What gives the car its energy? (Gravity converting potential → kinetic energy)\n→ What controls the car\'s speed? (Ramp angle + height)\n\nSTEP 2: Car strikes domino line\n→ How does the car\'s kinetic energy pass to the blocks? (Collision/impact)\n→ What domino spacing makes the chain reliable vs. unreliable?\n\nSTEP 3: Last block tips the marble cup\n→ What determines whether the last block has enough force to tip the cup?\n→ How does cup position (height, angle) affect whether it tips cleanly?\n\nSTEP 4: Marbles fall into catching cup\n→ What determines where the marbles land? (Trajectory = angle + speed at release)\n→ What\'s the target area, and how precise must the marble cup position be?\n\n✅ Annotate your sketch with these questions answered. You\'ll debug faster if you know WHY each step is supposed to work.',
      tip: 'Students who sketch and label first typically solve failures 2× faster than those who build immediately. The labelling forces them to articulate the physics before they test it.',
    },
    {
      emoji: '📜',
      title: 'Build the Ramp Launch',
      text: 'Build a cardstock tube ramp with skewer rails for your car.\n\n1. Roll cardstock tightly into a tube and tape the seam. The tube should be stiff — reinforce with a second layer if needed.\n2. Run skewers along the outside of the tube as side rails, taping them in place. The car\'s wheels should ride inside the rails.\n3. Prop the ramp at an angle using blocks. Measure the angle if you can — record it.\n4. Calibrate the launch: release the car from different heights on the ramp and measure where it lands at the bottom. Mark the optimal release point with tape.\n\nKEY VARIABLE — ramp angle:\n• Too shallow: car exits slowly, may not reach first domino\n• Too steep: car exits fast but may skip over or smash through the domino line instead of cleanly tipping the first block\n\n✅ The car should exit the ramp with enough speed to reliably tip the first domino, but not so fast it launches over the blocks.',
      tip: 'Measure the distance from the bottom of the ramp to the first domino. The car should travel this distance consistently. If the car veers sideways, the skewer rails need to be tighter — straighten them and re-tape.',
    },
    {
      emoji: '🧱',
      title: 'Engineer the Domino Chain',
      text: 'The domino chain converts the car\'s kinetic energy into a cascade of block-to-block collisions.\n\n1. Stand your blocks in a line from just past the ramp exit to the marble cup position. Use a ruler to keep spacing consistent — start with gaps of about 1 cm less than the block height.\n2. Test the chain alone first: flick the first block. Does the chain complete reliably?\n3. Find the MAXIMUM reliable gap: increase spacing by 1 cm at a time until the chain fails. The working maximum is one step back.\n4. Find the MINIMUM gap: decrease until blocks fall prematurely when you set them up.\n5. Set all blocks at the optimal spacing — in the middle of your working range.\n\nENERGY ANALYSIS:\n• Each falling block transfers momentum to the next via contact force\n• A block too far away → not enough momentum transferred to tip it\n• A block too close → may already be falling before the previous one hits it\n• The chain is most reliable when every gap is identical\n\n✅ The full domino chain should complete in one go from a single finger-tap 3 times in a row before you connect the ramp.',
      tip: 'Use a ruler or a stick of consistent length as a spacing guide — it\'s much faster than measuring each gap individually. Mark the floor with tape at equal intervals and place each block at a mark.',
    },
    {
      emoji: '🎱',
      title: 'Set Up the Marble Cup & Catching Cup',
      text: 'The marble cup must be balanced precisely so the last domino tips it, sending marbles into the catching cup.\n\nMARBLE CUP SETUP:\n1. Position the cup right next to where the last domino will fall. The falling block should strike the cup near its top — this maximises the tipping lever arm.\n2. Put 4–6 marbles in the cup. Test: push the last block by hand — does the cup tip cleanly and completely?\n3. Adjust until the cup tips reliably with one block impact.\n\nCATCHING CUP POSITIONING:\n1. Tip the marble cup by hand 3 times and observe where the marbles land.\n2. Position the catching cup (already taped to the table edge by your teacher) to intercept that trajectory.\n3. Tape the marble cup in its final position with a tape mark so it can be reset.\n\nPHYSICS OF THE MARBLE TRAJECTORY:\n• The marbles are launched at an angle determined by the cup\'s tipping direction\n• They follow a projectile path (arc) off the table edge\n• The catching cup\'s depth and opening width determine your margin for error\n\n✅ 3 successful hand-tests: marble cup tips cleanly AND marbles land in catching cup each time.',
      tip: 'If marbles scatter unpredictably, the cup is tipping sideways instead of forward. Reposition so the last domino hits it squarely from behind — not at an angle. A direct hit from behind sends marbles consistently forward off the table edge.',
    },
    {
      emoji: '🔬',
      title: 'Debug & Iterate',
      text: 'Test each isolated step one final time, then run the full chain. Expect failures — debugging IS the engineering.\n\nISOLATED STEP TESTS (do these before the full chain):\n□ Ramp only: car exits cleanly and reaches the first domino spot 3/3 times\n□ Domino chain only: chain completes from a finger-tap 3/3 times\n□ Cup tip only: last-block hand-push tips the marble cup 3/3 times\n□ Marble landing: marble cup hand-tip sends marbles into catching cup 3/3 times\n\nFULL CHAIN ATTEMPT:\n• Start the timer when you release the car\n• Stop when the marbles land (or the chain breaks)\n• Record: which step completed? Which failed?\n\nDEBUGGING FRAMEWORK:\n1. Identify the EXACT failure point (which step, which block, which direction)\n2. Hypothesise WHY it failed (gap too big? ramp too steep? cup position off?)\n3. Change ONE thing only\n4. Retest\n\n✅ Full chain completed = all 4 steps in one go. Record your tries count and final chain time.',
      tip: 'The most common failure is the ramp-to-domino connection: the car exits the ramp and misses the first block entirely. Fix: extend the ramp so it ends closer to the first domino, and add a small cardstock "funnel" at the exit to guide the car toward the block.',
    },
    {
      emoji: '💡',
      title: 'The Science: Energy Transfer',
      text: 'Bring everyone together. Time to connect the build to the physics.\n\nTRACE THE ENERGY through your machine:\n\n🔵 STEP 1 — Ramp:\nYou held the car at the top → gave it POTENTIAL ENERGY (stored energy due to height).\nYou released it → gravity converted potential energy to KINETIC ENERGY (energy of motion).\n\n🟡 STEP 2 — Dominos:\nCar hits first block → transfers kinetic energy via collision.\nEach block stores a tiny amount of potential energy (balanced upright) → knock tips it → kinetic.\nThis cascades: POTENTIAL → KINETIC → POTENTIAL → KINETIC across the whole line.\n\n🔴 STEP 3 — Marble Cup:\nLast block tips the cup → its kinetic energy overcomes the cup\'s gravitational balance.\nMarbles gain kinetic energy as they fall.\n\n🟢 STEP 4 — Catching Cup:\nMarbles follow a projectile arc → land in cup → kinetic energy absorbed.\n\nKEY INSIGHT: "At every step, energy was transferred from one object to the next. None of the steps used electricity or motors — just gravity and collisions doing the work."\n\nASK: "Could this machine run backwards? What would need to change?" (Energy always flows downhill — a machine running backwards would require an energy source.)',
      tip: 'The energy chain diagram is powerful on the board: draw each step with arrows labelled PE → KE → PE → KE. Students who can trace the energy through all four steps have grasped the core concept.',
    },
  ],
}

// ── Patch W12 build content items ────────────────────────────────────────────
for (const [gradeBand, meta] of [['g1-2', META_G12], ['g3-4', META_G34]]) {
  const [row] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.week_number = 12
      AND c.grade_band = ${gradeBand}
      AND cd.subject = 'build'
    LIMIT 1
  `
  if (!row) {
    console.log(`❌ No W12 build content item for ${gradeBand} — has the seed script been run for W12?`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title      = 'Rube Goldberg Machine Challenge',
        step_count = ${meta.steps.length},
        metadata   = ${sql.json(meta)}
    WHERE id = ${row.id}
  `
  console.log(`✅ [${gradeBand}] "${row.title}" → "Rube Goldberg Machine Challenge" (${meta.steps.length} steps)`)
}

console.log('\n✅ Done! Rube Goldberg Machine Challenge is live for W12.')
await sql.end()
