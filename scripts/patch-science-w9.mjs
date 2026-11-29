/**
 * patch-science-w9.mjs
 * Seeds Week 9 science content — Color Changing Slime — for both G1-2 and G3-4.
 * Topic: Thermochromism · Temperature · Pigments · Polymer Networks
 * Date: Thursday 29 October 2026
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w9.mjs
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

// ── Shared steps ──────────────────────────────────────────────────────────────
const STEPS_SHARED = [
  {
    emoji: '🌡️',
    title: 'Hook: The Color-Changing Demo',
    text: 'Before students arrive (or while they watch), hold a small ball of pre-made thermochromic slime in your palm.\n\nSqueeze it for 10–15 seconds. Show the class.\n\nAsk:\n● "What do you notice about this slime?"\n● "I didn\'t add any paint or dye — so why is the color changing?"\n● "What do you think is INSIDE this slime that makes it react to my hand?"\n\nReveal: "Today you are going to make this exact slime — and then figure out the science behind the color change."\n\nDon\'t explain the mechanism yet. Let them predict.',
    tip: 'Hold it in your fist for 20+ seconds to get a dramatic color shift before showing the class. The more vivid the reveal, the bigger the hook. Have ice cubes nearby for the reveal step later.',
  },
  {
    emoji: '🔮',
    title: 'Predictions',
    text: 'Before mixing anything, have students write or say their predictions:\n\n"If I squeeze the slime in my warm hands, what color will it turn to?"\n"If I put ice on the slime, what will happen to the color?"\n"Do you think the color change is permanent or temporary?"\n\nClass vote — tally predictions on the board. Do NOT confirm answers yet.\n\nSay: "Let\'s find out who\'s right. First, you need to BUILD the slime."',
    tip: 'Writing predictions first makes the reveal much more exciting. Students want to know if they were right.',
  },
  {
    emoji: '🧪',
    title: 'Make the Slime',
    text: '⚠️ Safety reminder: Do not taste the slime. Wash hands after handling. Keep away from eyes.\n\nSTEP 1: Add 5 oz of liquid glue to your cup. Use the popsicle stick to pour and spread.\n\nSTEP 2: Add 1 tablespoon of baking soda. Stir until fully mixed in.\n\nSTEP 3: Add 1 teaspoon of thermochromic pigment powder. Mix until no powder clumps remain — the mixture should be a uniform color.\n\nSTEP 4: Add 2 teaspoons of activator. Stir continuously. You will feel the slime pulling away from the cup walls — this is the polymer network forming!\n\nSTEP 5: Once the slime is mostly together and sticky, remove from the cup and place on your plate or table cover.\n\nSTEP 6: Knead with both hands for 1–2 minutes. The slime becomes less sticky and more dough-like as you work it.\n\n⚠️ If the slime is too sticky: add a small drop more of activator.\n⚠️ If the slime is too stiff: add a tiny bit more glue.\n\nThe slime is ready when it feels smooth and stretchy!',
    tip: 'Pre-measure baking soda and pigment into small cups before class. The activator amount may need slight adjustment based on the brand of glue. Test the recipe yourself first.',
  },
  {
    emoji: '🌈',
    title: 'The Reveal: Warm and Cold',
    text: 'WARM TEST:\n"Knead the slime in your hands for 30 seconds. Keep kneading. What do you notice?"\n\nLet students observe and describe what they see. Ask:\n● "What color is the slime becoming?"\n● "What is providing the heat?" (Body heat — about 37°C)\n● "Is the color change happening all at once or gradually?"\n\nCOLD TEST:\n"Now place an ice cube on your slime for 10 seconds. What happens?"\n\nLet students observe the color shift in the opposite direction.\n\nAsk:\n● "What happened when the slime cooled down?"\n● "Can you make it go back and forth by warming and cooling?"\n\nWrite on the board:\nWARM (hands) → color A\nCOLD (ice) → color B\n\n"What force is causing the color change?" (Temperature)',
    tip: 'Have ice cubes in a bowl and let students test warm/cold multiple times. The reversibility is the key scientific insight — the pigment is not being destroyed, just changing state.',
  },
  {
    emoji: '💡',
    title: 'Explain the Science',
    text: 'Bring students together for the explanation.\n\nWrite on the board: THERMO = temperature · CHROMISM = color change\n\n"The special ingredient in our slime is a THERMOCHROMIC PIGMENT. Thermo means temperature. Chromism means color change. So thermochromism means: a material that changes color when its temperature changes."\n\nG1-2 Explanation:\n"Inside the pigment are tiny particles. When they get warm — from your hands — the particles change how they reflect light. Different light reflection = different color you see. When ice cools them down, they go back to their original arrangement. No new color was added — just TEMPERATURE doing the work."\n\nG3-4 Explanation:\n"The pigment is made of microencapsulated leuco dye molecules. Below a certain temperature threshold, the dye molecules exist in a colored form. Above that threshold — around 27–31°C — the molecules shift to a colorless (or different-colored) form. This changes which wavelengths of light are reflected, which changes the color you see. The process is fully reversible because the molecular shift is temperature-driven, not a permanent chemical change."\n\nAsk both groups: "What temperature crosses the threshold?" (Body heat ~37°C is above it. Ice ~0°C is below it.)\n\nKey takeaway: "Temperature alone changed the color. No paint. No dye added. Just heat."',
    tip: 'For G1-2: use the words "tiny particles" and "reflect light." For G3-4: introduce "leuco dye" and "wavelength." Both groups should understand the reversibility.',
  },
  {
    emoji: '✏️',
    title: 'Draw, Write & Share',
    text: 'G1-2 DRAW & WRITE:\nStudents draw their slime twice — once warm (show the warm color) and once with ice on top (show the cool color).\n\nFill in:\n● "My slime changed color because _________." (the temperature changed)\n● "When I squeezed the slime in my hands it turned _______ because _________." (answers will vary)\n● "When I put ice on it, the color _________." (went back / changed again)\n● "Thermochromism means: a material changes color when its _________ changes." (temperature)\n\nG3-4 EXTENDED RESPONSE:\nWrite a paragraph explaining the experiment using ALL FOUR vocabulary words:\n"thermochromism, temperature, pigment, wavelength"\n\nPrompt: "Explain what happened to the slime when you kneaded it with your hands and when you applied ice. Use the vocabulary words to describe the science. Then explain why the color change is reversible."\n\nShare out: 2–3 students read their explanation. Close with: "Your hands — just 37°C — were enough to trigger a molecular change in the pigment. That is thermochromism."',
    tip: 'If time is short, skip the written portion for G1-2 and do a quick verbal round: "Tell your neighbor one thing you know about thermochromism that you didn\'t know before class."',
  },
]

// ── Science W9 activities ─────────────────────────────────────────────────────
const scienceW9 = [
  {
    gradeBand: 'g1-2',
    weekNumber: 9,
    title: 'Color Changing Slime',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Thermochromism · Temperature · Pigments',
      wowFactor: 'The slime changes color just from the warmth of your hands — no paint, no dye, just body heat!',
      bigQuestion: 'Can body heat alone change the color of slime?',
      prepInfo: 'Before class:\n1. Pre-measure baking soda (1 tbsp) and thermochromic pigment (1 tsp) into small cups — one set per student.\n2. Pre-fill cups with 5 oz of liquid glue OR have students pour their own with your guidance.\n3. Cover tables with disposable table covers or plates — pigment can stain.\n4. Have ice cubes ready in a bowl for the reveal step.\n5. Test the slime recipe yourself the day before — activator ratios vary slightly by brand.\n6. Source: Green-to-Yellow thermochromic pigment from artnglow.com works well and is dramatic to observe.\n\n⚠️ Safety: Do not allow tasting. Borax/boric acid activator is an irritant — wash hands after. Keep away from eyes.',
      materials: [
        '9 oz cup per student',
        'Popsicle sticks (2 per student)',
        'Disposable plates or table cover',
        '5 oz liquid glue per student',
        '1 tbsp baking soda per student',
        '1 tsp thermochromic pigment powder per student (artnglow Green-to-Yellow)',
        '2 tsp activator (boric acid or borax solution) per student',
        'Ice cubes in a bowl (shared)',
      ],
      vocabulary: ['Thermochromism', 'Temperature', 'Pigment'],
      worksheet: {
        title: 'Color Changing Slime — My Science Worksheet',
        drawAndWrite: {
          label: '🖍️ Draw your slime in each state:',
          boxes: [
            'Box 1: Slime before kneading (cool color)',
            'Box 2: Slime after kneading in your hands (warm color)',
            'Box 3: Slime with ice on top (back to cool color!)',
          ],
        },
        fillInTheBlanks: [
          { prompt: 'My slime changed color because __________ changed.', answer: 'temperature' },
          { prompt: 'The special ingredient that causes the color change is called a thermochromic __________.', answer: 'pigment' },
          { prompt: 'When I held the slime in my hands, it got __________ and the color changed.', answer: 'warmer' },
          { prompt: 'When I put ice on the slime, it got __________ and the color changed __________.', answer: 'colder / back' },
          { prompt: 'Thermochromism means a material changes color when its __________ changes.', answer: 'temperature' },
        ],
        multipleChoice: {
          question: 'What caused the slime to change color?',
          choices: [
            'We added new paint or dye',
            'The temperature changed ✓',
            'The slime got wet',
          ],
          correct: 1,
        },
      },
      steps: STEPS_SHARED,
    },
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 9,
    title: 'Color Changing Slime',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Thermochromism · Temperature · Pigments · Polymer Networks · Leuco Dyes',
      wowFactor: 'The thermochromic pigment shifts the wavelengths of light it reflects when temperature crosses the leuco dye threshold — your hands are the trigger!',
      bigQuestion: 'How does a temperature change cause a reversible color shift in a thermochromic pigment?',
      prepInfo: 'Before class:\n1. Pre-measure baking soda (1 tbsp) and thermochromic pigment (1 tsp) into small cups — one set per student.\n2. Pre-fill cups with 5 oz of liquid glue OR have students pour their own with your guidance.\n3. Cover tables with disposable table covers or plates — pigment can stain.\n4. Have ice cubes ready in a bowl for the reveal step.\n5. Test the slime recipe yourself the day before — activator ratios vary slightly by brand.\n6. Source: Green-to-Yellow thermochromic pigment from artnglow.com works well and is dramatic to observe.\n\n⚠️ Safety: Do not allow tasting. Borax/boric acid activator is an irritant — wash hands after. Keep away from eyes.',
      materials: [
        '9 oz cup per student',
        'Popsicle sticks (2 per student)',
        'Disposable plates or table cover',
        '5 oz liquid glue per student',
        '1 tbsp baking soda per student',
        '1 tsp thermochromic pigment powder per student (artnglow Green-to-Yellow)',
        '2 tsp activator (boric acid or borax solution) per student',
        'Ice cubes in a bowl (shared)',
      ],
      vocabulary: ['Thermochromism', 'Temperature', 'Pigment', 'Wavelength', 'Polymer'],
      discussionQuestions: [
        'The color change is reversible — it happens over and over with no permanent change. What does this tell you about the molecular shift in the leuco dye?',
        'We used body heat (~37°C) to trigger the color change. What does this tell you about the temperature threshold of this specific pigment?',
        'Why does baking soda affect the slime texture differently than it would if you just added it to water?',
        'If you made the slime in a very cold room, would it change color faster or slower when you kneaded it? Why?',
        'Thermochromic pigments are used in mood rings, fever strips, and heat-sensitive mugs. Can you think of a NEW product that could use this technology? How would it work?',
      ],
      extendedWritingPrompt: 'Write a paragraph explaining the color-changing slime experiment using ALL FIVE vocabulary words: thermochromism, temperature, pigment, wavelength, polymer. Explain what happened when you kneaded the slime and when you applied ice. Use the vocabulary words to describe the science at the molecular level. Then describe ONE real-world application of thermochromic technology and explain how the same science applies.',
      scienceDeepDive: {
        thermochromism: 'Thermochromism is the property of certain materials to change color when their temperature changes. The change occurs because temperature affects the molecular structure of the material, changing how it interacts with light.',
        leucoDyes: 'The pigment in this activity uses microencapsulated leuco dye molecules. "Leuco" comes from the Greek word for white. Below a temperature threshold (~27–31°C depending on formulation), the dye molecules are in a colored structural form. Above the threshold — reached by body heat — they shift to a colorless or differently-colored form. The process is fully reversible because no covalent bonds are broken.',
        polymerNetwork: 'The slime itself is a polymer network. The boric acid/borax activator cross-links the polyvinyl acetate chains in the liquid glue, creating a flexible, stretchy 3D lattice — the slime. The thermochromic pigment particles are suspended in this lattice but remain chemically independent.',
        wavelengthConnection: 'The color we see depends on which wavelengths of light a material reflects. When the leuco dye structure changes with temperature, it reflects a different range of wavelengths — which our eyes perceive as a different color. No new pigment is added; the same molecules just reflect light differently.',
      },
      steps: STEPS_SHARED,
    },
  },
]

// ── Patch loop ────────────────────────────────────────────────────────────────
for (const activity of scienceW9) {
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
    SET title = ${activity.title}, step_count = ${activity.stepCount}, metadata = ${sql.json(activity.metadata)}
    WHERE id = ${item.id}
  `
  console.log(`✅ ${activity.gradeBand} W${activity.weekNumber}: "${activity.title}" (was: "${item.title}")`)
}

console.log('\nDone! Color Changing Slime is live for W9.')
await sql.end()
