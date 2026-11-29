/**
 * patch-build-w9.mjs
 * Patches W9 build content items to "Candy Catapult: Haunted Candy Launch"
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-build-w9.mjs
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

// ── G1-2 Content ────────────────────────────────────────────────────────────
const META_G12 = {
  topic: 'Force · Launch Angle · Motion · Distance',
  wowFactor: 'Students build a tiny catapult and launch candy at haunted targets!',
  bigQuestion: 'Can you control where candy lands just by changing the force and angle of your launch?',
  resultFields: {
    a: { label: 'Game 1 score (points)', key: 'game1Score' },
    b: { label: 'Best score after changes 🏆', key: 'bestScore' },
    unit: 'points',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '🛠️',
      title: 'Build the Candy Catapult',
      text: '1. Stack 2 popsicle sticks together. Rubber-band both ends tightly.\n2. Take 2 more popsicle sticks — rubber-band or tape one end together.\n3. Add black foam between the two sticks and tape it in place.\n4. Tape the small cup or bottle lid onto the TOP stick.\n5. Load a pom-pom in the cup → Pull back → LAUNCH! 🚀\n\nTest it out first — see how far it goes!',
      tip: 'Make sure the base is flat and the launching arm can swing freely before you test.',
    },
    {
      emoji: '🎃',
      title: 'Set Up Your Haunted Targets',
      text: 'Place 3 decorated cups at different distances:\n👻 Ghost Cup (CLOSE) — 1 point\n🎃 Pumpkin Cup (MEDIUM) — 2 points\n💀 Monster Cup (FAR) — 3 points\n\nDraw a launch line with tape. Everyone must stay behind it when launching!',
      tip: 'Decorate the cups to make them spooky! The farther the target, the more points it is worth.',
    },
    {
      emoji: '🎮',
      title: 'Game 1: Haunted Cup Toss',
      text: 'Each player gets 3 candy launches.\nAfter EACH launch, make ONE change:\n• Pull the arm back MORE → candy goes farther\n• Pull the arm back LESS → candy goes shorter\n\nAsk: "What will you change for your next launch?"\n\n👻 Close = 1 pt  |  🎃 Medium = 2 pts  |  💀 Far = 3 pts\n\nAdd up your score — who is the Candy Champion?',
      tip: 'STEM Rule: Before each launch, say out loud what change you are making and why.',
    },
    {
      emoji: '🎯',
      title: 'Game 2: Candy Bullseye',
      text: 'Put one big target on the floor:\n💀 Bullseye = 3 points\n🎃 Middle ring = 2 points\n👻 Outer ring = 1 point\n\nEach student gets 3 shots. After each shot, ask:\n"Did you use too much force, too little force, or just right?"\n\nChallenge: Can you get 3 bullseyes in a row?',
      tip: 'This game is about ACCURACY — not just power. Encourage students to slow down and aim carefully.',
    },
    {
      emoji: '👻',
      title: 'Save the Ghost Candy!',
      text: 'Place a decorated cup at the end of a "haunted path."\nAdd obstacles in the way:\n🧱 Popsicle-stick wall\n🎃 Pumpkin obstacle\n\nChallenge: Can you launch the candy OVER the obstacle and into the cup?\n\nHint: Try changing the ANGLE of your catapult arm — tilt it left or right!',
      tip: 'There is no single right answer — this is about experimenting and discovering what works!',
    },
  ],
}

// ── G3-4 Content ────────────────────────────────────────────────────────────
const META_G34 = {
  topic: 'Force · Launch Angle · Motion · Distance · Trajectory · Engineering Design',
  wowFactor: 'Students engineer and optimize a catapult — testing force and angle like real rocket scientists!',
  bigQuestion: 'What combination of force and angle gives the most accurate and farthest launch?',
  resultFields: {
    a: { label: 'Best distance — cm', key: 'bestDistance' },
    b: { label: 'Accuracy score (points)', key: 'accuracyScore' },
    c: { label: 'Total score 🏆', key: 'totalScore' },
    unit: 'launches',
    leaderboard: 'more',
    showLeaderboard: true,
  },
  steps: [
    {
      emoji: '🛠️',
      title: 'Build the Candy Catapult',
      text: '1. Stack 2 popsicle sticks — rubber-band both ends tightly.\n2. Take 2 more sticks — tape one end together.\n3. Slide black foam between the two arm sticks. Tape firmly.\n4. Tape the bottle lid or small cup onto the TOP stick.\n5. Pull back → release → LAUNCH! 🚀\n\nTest 2–3 times to get a feel for the catapult before the real challenge.',
      tip: 'A solid, flat base = more consistent launches. If the base slides, tape it to the table.',
    },
    {
      emoji: '🎃',
      title: 'Set Up the Haunted Target Zone',
      text: 'Place cups at 3 different distances:\n👻 Ghost Cup (CLOSE) — 1 point\n🎃 Pumpkin Cup (MEDIUM) — 2 points\n💀 Monster Cup (FAR) — 3 points\n\nMark a launch line. Students stay behind it for ALL launches.',
      tip: 'Measure and record the exact distance to each cup — you will use these distances in your Engineer\'s Data.',
    },
    {
      emoji: '🧙',
      title: 'The Big Challenge Rules',
      text: 'Each student gets 3 launches total.\nAfter EACH launch, you may make ONE change:\n• Change how far you pull the arm back\n• Change the launch angle\n• Change the position of the target\n\n🔬 Engineering Rule: Test, Observe, Change — then Test Again.\n\n"What will you change for your next launch — and WHY?"',
      tip: 'Change ONLY ONE THING per launch. Changing two things at once means you don\'t know which one helped!',
    },
    {
      emoji: '🔬',
      title: 'Engineer\'s Data Challenge',
      text: 'Record your 3 launches:\n\nLaunch 1 → What I changed: ___ → What happened: ___\nLaunch 2 → What I changed: ___ → What happened: ___\nLaunch 3 → What I changed: ___ → What happened: ___\n\nThen answer:\n1. Which launch went farthest? Why?\n2. Which was most accurate?\n3. How did changing the ANGLE affect the path?\n4. How did changing the FORCE affect the distance?\n5. What would you change if you had one more launch?',
      tip: 'Encourage students to use vocabulary: force, angle, trajectory, distance, motion.',
    },
    {
      emoji: '🧪',
      title: 'Mystery Distance Challenge',
      text: 'The teacher moves the target farther each round:\nRound 1: 🎃 Easy distance\nRound 2: 🎃 Medium distance\nRound 3: 🎃 MONSTER distance!\n\nBefore each round, predict:\n"If the target moves farther, what do I need to change?"\n\nThen test your prediction.',
      tip: 'This is the most scientific part — students are making and testing predictions, just like real engineers.',
    },
    {
      emoji: '💡',
      title: 'Big Science Takeaway',
      text: '🔬 A catapult stores energy when you pull the arm back.\n💪 MORE pull-back = more force = candy travels farther.\n📐 ANGLE changes the path (trajectory) of the candy.\n⚠️ A stronger launch does NOT always mean a better launch!\n\nSCIENTISTS AND ENGINEERS:\n✅ Test\n✅ Observe  \n✅ Change ONE thing\n✅ Test again\n\nWords to use: Force · Angle · Motion · Distance · Trajectory · Engineer',
      tip: 'Ask: "Did the strongest launch always work best?" Most students will say no — that\'s the key insight!',
    },
  ],
}

// ── Find and patch W9 build content items ───────────────────────────────────
for (const [gradeBand, meta] of [['g1-2', META_G12], ['g3-4', META_G34]]) {
  const [row] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE c.week_number = 9
      AND c.grade_band = ${gradeBand}
      AND cd.subject = 'build'
    LIMIT 1
  `
  if (!row) { console.log(`❌ No W9 build content item for ${gradeBand}`); continue }

  await sql`
    UPDATE content_items
    SET title = 'Candy Catapult',
        step_count = ${meta.steps.length},
        metadata = ${sql.json(meta)}
    WHERE id = ${row.id}
  `
  console.log(`✅ [${gradeBand}] Patched "${row.title}" → "Candy Catapult" (${meta.steps.length} steps, live chart: ${meta.resultFields.showLeaderboard})`)
}

console.log('\n✅ Done!')
await sql.end()
