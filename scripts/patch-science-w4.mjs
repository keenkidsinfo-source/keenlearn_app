/**
 * patch-science-w4.mjs
 * Seeds Week 4 science content — Food Detective Experiment — for both G1-2 and G3-4.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w4.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
for (const line of lines) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('='); if (i === -1) continue
  const k = t.slice(0, i).trim()
  const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  if (!process.env[k]) process.env[k] = v
}

const sql = postgres(process.env.DATABASE_URL)

const STEPS_SHARED = [
  {
    emoji: '🕵️',
    title: 'Hook & Mystery Question',
    text: 'Hold up a cream-filled cookie. Ask: "What do you think this white cream is made of?" Students may say: milk, cream, sugar, butter, dairy. Ask: "Do you think the cream inside this cookie is the same as real dairy cream?" Don\'t answer yet. Say: "Today, you are going to become FOOD DETECTIVES! Scientists don\'t just guess — they compare, observe, and collect evidence."',
    tip: 'Keep the two samples hidden until after predictions to build suspense!',
  },
  {
    emoji: '🔮',
    title: 'Predictions',
    text: 'Show students two samples: 🍪 Cookie cream and 🥛 Real dairy cream. Ask: "If we put both of these into water, do you think they will behave the same way?" Students write on paper: "I think the cookie cream and dairy cream will __________ because __________." Vote as a class: 👍 Same behaviour / 👎 Different behaviour. Ask 2–3 students to explain their predictions.',
    tip: 'There is no wrong prediction — the whole point is to test it!',
  },
  {
    emoji: '🧪',
    title: 'The Experiment — Cup A (Cookie Cream)',
    text: 'Label Cup A: 🍪 COOKIE CREAM. Measure 2 tablespoons of cookie cream and place into the cup. Add your chosen equal amount of water. Before stirring — ask: "What does it look like right now?" Students observe: colour, texture, thickness, whether it floats or sinks.',
    tip: 'Preparation: separate cream from several cookies before class. 2 tbsp is enough for each group.',
  },
  {
    emoji: '🥛',
    title: 'The Experiment — Cup B (Dairy Cream)',
    text: 'Label Cup B: 🥛 DAIRY CREAM. Measure exactly the same amount (2 tablespoons) of real dairy cream into the second cup. Add exactly the same amount of water. Ask: "Does this look the same as the cookie cream before we stir?" Students observe before stirring.',
    tip: '⚠️ Use the same amount of water in BOTH cups — this is what makes it a fair test.',
  },
  {
    emoji: '🥄',
    title: 'Stir & Observe',
    text: 'Start the timer. Students stir both cups for the same 10–20 seconds. Try to keep stirring speed and style similar. While stirring, ask: "What is happening?" Encourage close watching. Then STOP stirring and wait. Observation chart — compare both cups: colour, did it mix easily, lumps, did it separate, float or sink, what happened after stirring.',
    tip: 'Stirring for the same time and same way keeps the comparison fair.',
  },
  {
    emoji: '🔍',
    title: 'Detective Challenges',
    text: 'Challenge 1 — Which mixed faster? "Which sample seemed to mix into the water more easily?" Challenge 2 — Look for lumps: "Do you see any pieces left behind?" Cookie cream may have fats and sugars that behave differently. Challenge 3 — Wait and watch: stop stirring, observe separation, floating, or settling. Challenge 4 — The verdict: "Based on evidence, do you think these two creams behave exactly the same way?"',
    tip: 'Remind students: one experiment gives us CLUES. Scientists usually need more than one test to fully prove something.',
  },
  {
    emoji: '💡',
    title: 'Explain the Science',
    text: 'Bring students together. Ask: "Why might these two creams behave differently?" 🥛 Dairy cream contains water, fat, and proteins from milk. 🍪 Cookie filling is a manufactured mixture — often sugar, vegetable fats/oils, and flavourings. When put into water, foods may: dissolve, form a mixture, separate, float, sink, or form lumps. This depends on their ingredients. Many fats and oils don\'t mix easily with water.',
    tip: 'Kid-friendly: "Different foods are made from different ingredients. When we put them in water, they behave differently. That\'s how we found clues today!"',
  },
  {
    emoji: '🌍',
    title: 'Real-World Connections',
    text: 'Ask: "Where else do we see things that don\'t mix?" 🥗 Salad dressing — oil and water separate. 🥛 Chocolate milk — we stir to make a mixture. 🧈 Butter — lots of fat, behaves differently from water. 🧃 Drink powders — some dissolve in water. 🧪 Food scientists test foods to understand their ingredients and properties.',
    tip: 'The word MIXTURE: two or more substances combined together.',
  },
  {
    emoji: '✏️',
    title: 'Draw & Write / Share Out',
    text: 'Students draw: 🟦 Cup A (Cookie Cream + Water) and 🟩 Cup B (Dairy Cream + Water) — what they actually observed. G1–2 complete: "The two creams were __________." and "I noticed that __________." G3–4 write: "My evidence shows that the cookie cream and dairy cream behaved differently because __________." Encourage use of: observe, mix, dissolve, separate, evidence.',
    tip: 'Close with: "Today you became food detectives! You didn\'t just guess — you tested, compared, and collected evidence. That\'s exactly what scientists do!"',
  },
]

const scienceW4 = [
  {
    gradeBand: 'g1-2',
    weekNumber: 4,
    title: 'The Food Detective Experiment',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Food Science · Dissolving · Mixtures · Observation',
      wowFactor: 'Students become food detectives and compare cookie cream with real dairy cream to see how differently they behave in water!',
      bigQuestion: 'Do you think the cream inside this biscuit is real dairy cream?',
      prepInfo: 'Before class: separate cream from several cookies (collect 2 tbsp). Measure 2 tbsp real dairy cream separately. Prepare two clear labelled cups. Add the same amount of water to each. Safety: check for food allergies. Do not let students eat samples after mixing with water. Dairy cream should not sit unrefrigerated long. Dispose of mixtures after activity. Students wash hands after.',
      materials: ['Cream-filled cookies/biscuits', 'Real dairy cream', '2 clear cups per group', 'Water', 'Measuring tablespoon', 'Spoon or small scraper', 'Stirring sticks', 'Labels or masking tape', 'Marker', 'Timer', 'Observation worksheet or paper'],
      vocabulary: ['Observation', 'Experiment', 'Fair Test', 'Dissolve', 'Mixture', 'Separate', 'Evidence'],
      steps: STEPS_SHARED,
    },
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 4,
    title: 'The Food Detective Experiment',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Food Science · Dissolving · Mixtures · Observation',
      wowFactor: 'Students become food detectives and compare cookie cream with real dairy cream to see how differently they behave in water!',
      bigQuestion: 'Do you think the cream inside this biscuit is real dairy cream?',
      prepInfo: 'Before class: separate cream from several cookies (collect 2 tbsp). Measure 2 tbsp real dairy cream separately. Prepare two clear labelled cups. Add the same amount of water to each. Safety: check for food allergies. Do not let students eat samples after mixing with water. Dairy cream should not sit unrefrigerated long. Dispose of mixtures after activity. Students wash hands after.',
      materials: ['Cream-filled cookies/biscuits', 'Real dairy cream', '2 clear cups per group', 'Water', 'Measuring tablespoon', 'Spoon or small scraper', 'Stirring sticks', 'Labels or masking tape', 'Marker', 'Timer', 'Observation worksheet or paper'],
      vocabulary: ['Observation', 'Experiment', 'Fair Test', 'Dissolve', 'Mixture', 'Separate', 'Evidence'],
      discussionQuestions: [
        'Did both creams behave the same way in water?',
        'Why did we use the same amount of water? (Fair test)',
        'Why did we use the same amount of cream? (Fair comparison)',
        'Why did we stir both cups for the same time? (Fair test)',
        'Can one experiment tell us everything about what a food contains? (No — scientists need multiple tests)',
      ],
      steps: STEPS_SHARED,
    },
  },
]

for (const activity of scienceW4) {
  // Find the content item via curriculum join
  const [item] = await sql`
    SELECT ci.id, ci.title
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE ci.subject = 'science'
      AND ci.grade_band = ${activity.gradeBand}
      AND c.week_number = ${activity.weekNumber}
      AND c.grade_band = ${activity.gradeBand}
    LIMIT 1
  `

  if (!item) {
    // Fallback: find by grade_band + week without curriculum join
    const [fallback] = await sql`
      SELECT ci.id, ci.title
      FROM content_items ci
      WHERE ci.subject = 'science'
        AND ci.grade_band = ${activity.gradeBand}
      ORDER BY ci.created_at DESC LIMIT 1
    `
    if (!fallback) {
      console.warn(`⚠️  Not found: ${activity.gradeBand} W${activity.weekNumber} science — skipping`)
      continue
    }
    await sql`UPDATE content_items SET title = ${activity.title}, step_count = ${activity.stepCount}, metadata = ${activity.metadata} WHERE id = ${fallback.id}`
    console.log(`✓ (fallback) ${activity.gradeBand} W${activity.weekNumber}: "${activity.title}"`)
    continue
  }

  await sql`UPDATE content_items SET title = ${activity.title}, step_count = ${activity.stepCount}, metadata = ${activity.metadata} WHERE id = ${item.id}`
  console.log(`✅ ${activity.gradeBand} W${activity.weekNumber}: "${activity.title}" (was: "${item.title}")`)
}

console.log('\nDone! Food Detective Experiment is live for W4.')
await sql.end()
