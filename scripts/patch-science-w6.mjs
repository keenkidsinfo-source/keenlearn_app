/**
 * patch-science-w6.mjs
 * Seeds Week 6 science content — Magic Color Potion — for both G1-2 and G3-4.
 * Topic: Acids · Bases · Indicators · Chemical Reactions
 * Date: Thursday 8 October 2026
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w6.mjs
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

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const STEPS_SHARED = [
  {
    emoji: '🔮',
    title: 'Hook & The Big Question',
    text: 'Hold up a cup of the purple indicator liquid. Say: "This is a magic color-changing potion. When I pour it onto certain things, it turns a completely different color — without any paint, without any dye, without any tricks."\n\nAsk: "Is this possible?" Students: maybe yes / maybe no.\n\nThen ask: "What do you think is IN the potion?" (Take guesses — don\'t reveal yet.)\n\nSay: "We are going to test THREE mystery liquids today. Your job is to predict the color — and then discover why the color changes at all."\n\nWrite on the board:\n🧪 Liquid A: Baking soda + water\n🧪 Liquid B: Vinegar\n🧪 Liquid C: Plain water\n\nSay: "Before we pour, we predict. Scientists always predict first."',
    tip: 'Build suspense — don\'t name the ingredient or the reaction until students have made their predictions and seen the results.',
  },
  {
    emoji: '🌿',
    title: 'Make the Indicator',
    text: 'Tell students: "This color-changing liquid is made from something you can find at a grocery store. It\'s a plant — and it has a special pigment that reacts to acids and bases."\n\nReveal the indicator source — red cabbage works best, but blueberries or turmeric also work:\n• Red cabbage: blend or crush, extract the purple juice\n• Blueberries: mash and strain\n• Turmeric: dissolve in warm water (turns orange-yellow)\n\nFor class prep, the instructor makes the indicator in advance. But explain to students:\n1. We pulped/juiced the plant material\n2. We strained out the solid bits\n3. We\'re left with a pigment-rich liquid — that\'s our INDICATOR\n\nSay: "This liquid is called an INDICATOR. That means it changes color to INDICATE — to tell us — whether something is an acid or a base. It\'s a living chemistry detector."',
    tip: 'If you have time, let students squeeze a blueberry into a small amount of water at their table — instant indicator, instant ownership.',
  },
  {
    emoji: '📋',
    title: 'Predict the Colors',
    text: 'Before testing, students fill in a prediction table:\n\n| Liquid | What I think will happen | Actual color |\n|---|---|---|\n| A: Baking soda + water | | |\n| B: Vinegar | | |\n| C: Plain water | | |\n| 👻 Mystery liquid | | |\n\nEncourage guesses — "Will it turn red? Blue? Stay purple? Turn black?"\n\nSay: "Write your actual prediction — not what you hope will happen. Scientists commit to a prediction BEFORE they see the result. That\'s how we know whether we were right or surprised."\n\nAsk a few students to share predictions aloud. Don\'t correct anyone — all predictions are valid until we test.',
    tip: 'Students who predict incorrectly often learn more than those who predict correctly — make sure they know being "wrong" is the most exciting result in science.',
  },
  {
    emoji: '🎨',
    title: 'Test the Three Substances',
    text: 'Set up three stations (or do together as a class):\n\n🧪 LIQUID A — Baking soda + water:\nPour a small amount of indicator into a clear cup. Add a few drops of the baking soda solution. Observe!\n✨ The indicator should turn BLUE or GREEN.\n\n🧪 LIQUID B — Vinegar:\nPour fresh indicator into a new clear cup. Add a few drops of vinegar. Observe!\n✨ The indicator should turn PINK or RED.\n\n🧪 LIQUID C — Plain water:\nPour fresh indicator into a new clear cup. Add a few drops of water. Observe!\n✨ The indicator should stay PURPLE (no change — neutral!).\n\nAfter each:\n• Students record the actual color in their table\n• Ask: "Did you predict this? Were you surprised?"\n• Ask: "What made the difference between A and B? They\'re both liquids..."\n\nSay: "We sorted these by color — but what made them change? That\'s the science."',
    tip: 'Use small amounts and work quickly — the color changes are most vivid in the first few seconds. Pre-pour the indicator into small cups at each station.',
  },
  {
    emoji: '💡',
    title: 'Explain the Science: Acids & Bases',
    text: 'Bring students together. Write three words on the board:\n\n⚗️ ACID · ⬜ NEUTRAL · 🧼 BASE\n\nExplain:\n"All liquids sit somewhere on a scale. At one end: ACIDS. These taste sour (lemon juice, vinegar). At the other end: BASES (also called alkalis). These feel slippery (soap, baking soda). In the middle: NEUTRAL — like pure water."\n\n"Our indicator pigment — the colored juice from red cabbage — changes shape when it meets an acid or base. Different shapes absorb different colors of light. So we SEE a color change — even though nothing got added except a tiny bit of liquid."\n\nWrite on the board:\n🔴/🩷 PINK → ACID\n🟣 PURPLE → NEUTRAL\n🔵/🟢 BLUE/GREEN → BASE\n\nSay: "Our indicator is a molecular detective. It detects whether something is acid or base and signals us with COLOR."\n\nVocabulary:\n• ACID — a substance that turns the indicator pink or red\n• BASE — a substance that turns the indicator blue or green\n• INDICATOR — a substance that changes color to show whether something is acid or base\n• NEUTRAL — neither acid nor base (water!)\n• pH — the scientific scale for measuring how acidic or basic something is',
    tip: 'Draw the pH scale (0–14) on the board. Show where vinegar (~3), water (7), and baking soda (~9) sit. Even young kids remember the visual.',
  },
  {
    emoji: '👻',
    title: 'Spooky Challenge: The Mystery Liquid',
    text: 'Say: "One more test. This time, I\'m not telling you what the liquid is. It\'s a MYSTERY SUBSTANCE. Your job: use your observations to figure out where it belongs."\n\nGive each group (or the class) a small cup of the mystery liquid. (Options: lemon juice, baking powder solution, sparkling water, orange juice, soapy water — pick one or more.)\n\nStudents:\n1. Add a small amount to the indicator\n2. Observe the color\n3. Use the color to classify: acid / neutral / base\n4. Record their reasoning: "The indicator turned _____, which means the mystery liquid is a _____"\n\nAfter the reveal:\n• Ask: "Were you surprised? What clued you in?"\n• Point out: "You just used science to identify an unknown substance — that\'s exactly what chemists do in real labs."\n\nBonus: if time allows, test a second mystery substance.',
    tip: 'Lemon juice and soapy water give dramatic, very different colors — great for the mystery reveal. Avoid anything that could be confused as drinkable.',
  },
  {
    emoji: '🌍',
    title: 'Real-World Connections',
    text: 'Ask: "Where do acids and bases show up in our everyday lives?"\n\n🍋 Lemon juice + vinegar = ACIDS — sour taste, used in cooking and cleaning\n🧼 Soap + baking soda = BASES — slippery feel, clean things because they react with grease and oils\n🌧️ Acid rain — pollution makes rain more acidic, which harms plants and buildings\n🌱 Garden soil — farmers test soil pH to make sure it\'s the right level for their crops\n💊 Antacids — when your stomach is too acidic, you take a BASE (antacid) to neutralize it\n🏊 Swimming pools — kept at a specific pH so the water is safe and comfortable\n🔬 Blood pH — your blood is very slightly basic (7.35–7.45). If it shifts too far, your body cannot work.\n\nVocabulary recap:\n• Acid • Base • Indicator • Neutral • pH • Chemical reaction',
    tip: 'Ask: "What would happen if we mixed the acid result and the base result together?" (The colors would neutralize back toward purple!) If you have time — test it!',
  },
  {
    emoji: '✏️',
    title: 'Draw & Write / Share Out',
    text: 'Students record and reflect:\n\n🎨 Draw the three cups with their actual colors.\n\nFill in:\n"Liquid A (baking soda) turned _____ because it is a _____"\n"Liquid B (vinegar) turned _____ because it is a _____"\n"Liquid C (water) turned _____ because it is _____"\n"The mystery liquid turned _____, which means it is a _____"\n\nG1–2 complete:\n"An indicator is something that ___________"\n"Vinegar is a __________ (acid / base)"\n"Our color potion was made from ___________"\n\nG3–4 explain:\n"Explain what happened when vinegar met the indicator. Use the words: acid, indicator, pH, color change."\n\nShare Out: ask two or three students to share their mystery liquid classification and reasoning.\n\nClose: "Today you built a chemistry lab from plant juice and kitchen liquids. Real chemists use the same idea — they just use fancier indicators. The science is identical."',
    tip: 'Leave the color cups visible while students write so they can cross-check their records against what they actually saw.',
  },
]

const scienceW6 = [
  {
    gradeBand: 'g1-2',
    weekNumber: 6,
    title: 'Magic Color Potion',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Acids · Bases · Indicators · Chemical Reactions',
      wowFactor: 'A purple liquid made from red cabbage turns pink when you add vinegar and blue-green when you add baking soda — with no paint, no dye, just chemistry!',
      bigQuestion: 'Can a plant tell us whether a liquid is an acid or a base?',
      prepInfo: 'Before class:\n1. Make the indicator: blend red cabbage (or mash blueberries), strain, keep the purple liquid. Can be made the day before and refrigerated.\n2. Prepare Liquid A: dissolve 1 tsp baking soda in ½ cup water.\n3. Prepare Liquid B: white or apple cider vinegar (straight from the bottle).\n4. Prepare Liquid C: plain water.\n5. Prepare Mystery Liquid: lemon juice, soapy water, or sparkling water.\n6. Set out small clear cups and pipettes/droppers.\n7. Test the reactions yourself first — the cabbage indicator is more vivid than blueberry or turmeric.',
      materials: [
        'Red cabbage (or blueberries or turmeric)',
        'Blender or mortar & pestle',
        'Strainer or cheesecloth',
        'Small clear plastic cups (at least 4 per group)',
        'Pipettes or droppers',
        'White vinegar',
        'Baking soda',
        'Plain water',
        'Mystery liquid (lemon juice, soapy water, or sparkling water)',
        'Prediction/recording sheet',
        'Paper towels',
      ],
      vocabulary: ['Acid', 'Base', 'Indicator', 'Neutral', 'Chemical reaction'],
      steps: STEPS_SHARED,
    },
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 6,
    title: 'Magic Color Potion',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Acids · Bases · Indicators · Chemical Reactions',
      wowFactor: 'A purple liquid made from red cabbage turns pink when you add vinegar and blue-green when you add baking soda — with no paint, no dye, just chemistry!',
      bigQuestion: 'Can a plant tell us whether a liquid is an acid or a base?',
      prepInfo: 'Before class:\n1. Make the indicator: blend red cabbage (or mash blueberries), strain, keep the purple liquid. Can be made the day before and refrigerated.\n2. Prepare Liquid A: dissolve 1 tsp baking soda in ½ cup water.\n3. Prepare Liquid B: white or apple cider vinegar (straight from the bottle).\n4. Prepare Liquid C: plain water.\n5. Prepare Mystery Liquid: lemon juice, soapy water, or sparkling water.\n6. Set out small clear cups and pipettes/droppers.\n7. Test the reactions yourself first — the cabbage indicator is more vivid than blueberry or turmeric.',
      materials: [
        'Red cabbage (or blueberries or turmeric)',
        'Blender or mortar & pestle',
        'Strainer or cheesecloth',
        'Small clear plastic cups (at least 4 per group)',
        'Pipettes or droppers',
        'White vinegar',
        'Baking soda',
        'Plain water',
        'Mystery liquid (lemon juice, soapy water, or sparkling water)',
        'Prediction/recording sheet',
        'Paper towels',
      ],
      vocabulary: ['Acid', 'Base', 'Indicator', 'Neutral', 'pH', 'Chemical reaction'],
      discussionQuestions: [
        'What is an indicator? What job does it do?',
        'Why did vinegar and baking soda produce different colors even though they are both clear liquids?',
        'What does it mean for a liquid to be "neutral"? What color did the indicator show?',
        'How could you use this method to test whether orange juice is acidic or basic?',
        'Why do scientists test unknown substances before working with them?',
        'What would happen if you mixed the acid cup and the base cup together? (Hint: the colors would shift back toward purple — neutralization!)',
      ],
      steps: STEPS_SHARED,
    },
  },
]

for (const activity of scienceW6) {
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
    console.warn(`⚠️  Not found: ${activity.gradeBand} W${activity.weekNumber} science — skipping`)
    continue
  }

  await sql`
    UPDATE content_items
    SET title = ${activity.title}, step_count = ${activity.stepCount}, metadata = ${activity.metadata}
    WHERE id = ${item.id}
  `
  console.log(`✅ ${activity.gradeBand} W${activity.weekNumber}: "${activity.title}" (was: "${item.title}")`)
}

console.log('\nDone! Magic Color Potion is live for W6.')
await sql.end()
