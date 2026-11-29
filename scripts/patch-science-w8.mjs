/**
 * patch-science-w8.mjs
 * Seeds Week 8 science content — Invisible Ink — for both G1-2 and G3-4.
 * Topic: Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography
 * Date: Wednesday 22 October 2026
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w8.mjs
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
    emoji: '🕵️',
    title: 'Hook: The Spy Story',
    text: 'Begin with the story:\n\n"During the Revolutionary War, General George Washington had a big problem. He needed to send secret messages to his army — but if the enemy caught his messengers, they would steal the letters!\n\nSo Washington\'s spies invented a clever trick. They wrote totally normal letters about farming or the weather using regular ink. Then, between the lines, they wrote their TOP SECRET war plans using invisible ink. To the enemy, it looked like a boring letter. But when Washington received it, he would carefully hold the paper near a candle — and the hidden words magically appeared!"\n\nAsk students:\n● "How do you think the invisible ink worked?"\n● "Why didn\'t the whole paper catch fire when they used the candle?"\n● "What everyday ingredient do you think they used?"\n\nReveal the materials: lemon juice, a cotton swab, white paper, and a candle. Let students predict what will happen.',
    tip: 'Let students take a few guesses before revealing the materials — the mystery builds excitement. You can also ask: "If YOU were a spy, what secret message would you write?"',
  },
  {
    emoji: '🍋',
    title: 'Prepare the Invisible Ink',
    text: '⚠️ Safety first: The candle step requires adult supervision at all times. Review this with students before starting.\n\nStep 1: Squeeze fresh lemon juice into a small bowl or cup.\n\nAsk: "What do you notice about the lemon juice? What color is it?" (Nearly colorless, slightly yellow.)\n\n"Is this a good ink for writing secret messages? Why?" (Yes — because it looks like water and will be invisible when dry!)\n\nStep 2: Dip a cotton swab or paintbrush into the lemon juice.\n\nSay: "Now we are going to write a secret message — but before we do, everyone think of a short word or simple picture to write. Keep it secret!"\n\nTip for teacher: Demonstrate on the board by dipping the swab and showing students what "writing with lemon juice" looks like — the trail disappears almost immediately as the swab dries out.',
    tip: 'Have students think of their secret message BEFORE dipping — once the swab is wet, they need to write quickly. Short words (3–5 letters) or a simple picture (a star, a heart) work best for younger students.',
  },
  {
    emoji: '✍️',
    title: 'Write the Secret Message',
    text: 'Step 3: Using the lemon-juice-dipped cotton swab, write your secret message or draw a simple picture on the white paper. Press firmly but gently — not so hard that the paper tears.\n\nAsk as students write:\n● "Can you see your message right now?"\n● "What happens to the lemon juice on the paper as you write?"\n● "Does the paper look different where you\'ve written?"\n\nStep 4: Set the paper aside and let it dry completely. This takes 3–5 minutes. The wet patches will fade away as the water evaporates, leaving the surface looking completely blank.\n\nWhile waiting, ask: "What is happening to the lemon juice right now as it dries? What part of it is disappearing?" (The water is evaporating — turning into invisible water vapor — and leaving behind the invisible citric acid compounds in the paper.)\n\nConfirm no one can see their message — the paper should look totally blank.',
    tip: 'If you have a fan or open window, the paper dries faster. While waiting, this is a great time to introduce the vocabulary word "evaporation" — ask students if they\'ve ever seen a puddle disappear after rain.',
  },
  {
    emoji: '🕯️',
    title: 'Reveal the Secret! (Teacher Demo)',
    text: '⚠️ ADULT SUPERVISION REQUIRED. The teacher holds the paper near (not over) the candle flame. Students watch from their seats.\n\nStep 5: Light the candle. Hold the paper a few centimetres above the flame — close enough to feel the heat, but NOT touching the flame.\n\nMove the paper slowly in circles so the heat reaches all parts of the writing.\n\nWatch what happens:\n● The blank paper gradually turns warm\n● The areas where lemon juice was written start to turn LIGHT BROWN\n● The message appears as darker brown text against the white paper\n● The rest of the paper stays white\n\nAsk students as it reveals:\n● "What do you see happening?"\n● "Where is the brown color appearing? Is it everywhere, or just in certain places?"\n● "Why do you think ONLY the lemon juice areas are turning brown?"\n\nReference videos to show afterward:\n● https://youtu.be/_MPVJtSZTxo\n● https://youtu.be/poCnU_crpjQ',
    tip: 'This is the WOW moment — do it slowly for maximum drama. Move the paper in slow circles so the heat distributes evenly. Hold the paper with tongs if available. Keep a glass of water nearby as a precaution.',
  },
  {
    emoji: '🔬',
    title: 'Explain the Science',
    text: 'Bring students together. Ask: "So WHY did the lemon juice turn brown? Why didn\'t the paper itself catch fire?"\n\nThree science ideas working together:\n\n💧 EVAPORATION — When the lemon juice dried, the WATER in it evaporated (turned to invisible gas). But the citric acid stayed behind, soaked into the paper fibers — completely invisible.\n\n🔥 THERMAL DECOMPOSITION (Pyrolysis) — When heat reached the paper, the citric acid broke down into simpler substances, including tiny bits of elemental carbon. Carbon is dark-colored — this is what made the brown marks. The paper fibers (cellulose) didn\'t break down because they need a much higher temperature.\n\n💨 COMBUSTION THRESHOLD — Every material has a different temperature at which it starts to burn. The compounds in lemon juice break down at a LOWER temperature than paper does. So the heat was enough to change the ink, but not enough to set the paper on fire. This is called the combustion threshold.\n\nKid-friendly version:\n"The lemon juice hid inside the paper when it dried. When we added heat, the lemon juice changed into a brown substance — but the paper stayed white because paper needs MUCH more heat to change. The lemon juice changed first!"\n\nBonus: This is also called STEGANOGRAPHY — the art of hiding a message inside something normal-looking. Modern computers use digital steganography to hide data inside images!',
    tip: 'Write the three key words on the board: THERMAL DECOMPOSITION · OXIDATION · COMBUSTION THRESHOLD. For G1-2, focus on "the heat changed the lemon juice but not the paper." For G3-4, push for the full explanation using these words.',
  },
  {
    emoji: '🌍',
    title: 'Real-World Connections',
    text: 'Ask: "Where else do we see things changing color because of heat or air?"\n\n🍎 Apples turning brown when cut — the cut surface reacts with oxygen in the air (oxidation). Same process as our lemon juice!\n🍞 Toast and bread browning — heat breaks down the sugars in bread (thermal decomposition + a reaction called Maillard reaction).\n🍂 Leaves turning brown in autumn — chemical breakdown of chlorophyll (the green pigment) as leaves stop making food.\n🔥 Cooking in general — heat chemically changes food. A raw egg is clear and runny; a cooked egg is white and solid — it\'s a chemical change!\n🛡️ Digital security — modern steganography hides secret data inside image files so that spies and hackers can communicate without anyone knowing a message exists.\n\nVocabulary check:\n🧪 Substrate — the surface you write on (the paper)\n💧 Evaporation — liquid turning to invisible gas (the water leaving the lemon juice)\n🔥 Pyrolysis — heat breaking something down chemically without burning it\n💨 Oxidation — a substance reacting with oxygen in the air and changing color\n🕵️ Steganography — hiding a secret message inside something that looks normal',
    tip: 'The apple-turning-brown connection is great for G1-2: "Has anyone ever cut an apple and left it for a while? What happened to it? That\'s oxidation — the same thing that happened to our lemon juice!" It makes the chemistry feel familiar.',
  },
  {
    emoji: '✏️',
    title: 'Worksheet & Share Out',
    text: 'G1–2 WORKSHEET:\nStudents complete the following on their worksheet:\n\n📝 Draw your invisible ink experiment in the 4 boxes:\nBox 1: Writing the message with lemon juice (blank paper)\nBox 2: Waiting for the paper to dry (still blank)\nBox 3: Holding the paper near the candle\nBox 4: The secret message appearing brown!\n\nFill in the blanks:\n"I wrote my message with __________" (lemon juice)\n"While drying, the __________ evaporated and my message became invisible." (water)\n"When I held the paper near the __________, the message turned __________." (candle / brown)\n"The lemon juice turned brown because of __________." (heat)\n"The paper didn\'t catch fire because the lemon juice has a __________ burning point than paper." (lower)\n\nCircle the correct answer:\n"Steganography means: (A) Writing with lemon juice / (B) Hiding a secret message inside something normal / (C) Making paper brown)"\n\n―――\n\nG3–4 EXTENDED RESPONSE:\nWrite a full explanation of the experiment using ALL FIVE vocabulary words:\n"substrate, evaporation, pyrolysis, oxidation, steganography"\n\nPrompt: "Explain what happened in each stage of the invisible ink experiment. Use the vocabulary words to describe the science behind each step. Then explain how George Washington\'s spies used this same technique and why it was effective."\n\nClose with: "Today you discovered the same chemistry that real spies used 250 years ago. The lemon juice, the heat, and the paper all had different roles — and now you know exactly why it works!"',
    tip: 'For G1-2, drawing the 4-box comic strip is the main activity — it checks understanding without requiring advanced writing. Walk around and ask each student to tell you what\'s happening in each box. For G3-4, look for all 5 vocabulary words used correctly in their response.',
  },
]

const scienceW8 = [
  {
    gradeBand: 'g1-2',
    weekNumber: 8,
    title: 'Invisible Ink',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
      wowFactor: 'When the paper goes from completely blank white to bright brown text in seconds.',
      bigQuestion: 'Can we write a secret message that only appears when heated?',
      prepInfo: 'Before class:\n1. Squeeze lemon juice into small cups — one per student or per pair.\n2. Set out cotton swabs (2–3 per student) and white paper.\n3. Set up ONE candle at the front of the room — teacher demo only.\n4. Have a lighter or matches ready (adult use only).\n5. Keep a glass of water and paper towels nearby as precaution.\n6. Test the experiment yourself first — hold the paper about 3–5cm above the flame and move slowly in circles.\n\n⚠️ Safety: Only the teacher handles the candle. Students write their messages and observe the reveal from their seats.',
      materials: [
        'Fresh lemon juice (pre-squeezed into small cups)',
        'Cotton swabs or a thin paintbrush (2–3 per student)',
        'White paper (1–2 sheets per student)',
        'Small bowl or cup',
        'A candle',
        'A lighter or matchbox (adult use only)',
        'Glass of water (safety)',
        'Paper towels',
      ],
      vocabulary: ['Evaporation', 'Steganography', 'Oxidation', 'Pyrolysis', 'Substrate'],
      worksheet: {
        title: 'Invisible Ink — My Secret Message Worksheet',
        comicStrip: {
          label: '📝 Draw what happened in each step:',
          boxes: [
            'Box 1: Writing the message (the paper looks blank)',
            'Box 2: Waiting for the paper to dry (still blank!)',
            'Box 3: Holding the paper near the candle',
            'Box 4: The secret message appears — brown!',
          ],
        },
        fillInTheBlanks: [
          { prompt: 'I wrote my message with', answer: 'lemon juice' },
          { prompt: 'While drying, the ________ evaporated and my message became invisible.', answer: 'water' },
          { prompt: 'When I held the paper near the ________, the message turned ________.', answer: 'candle / brown' },
          { prompt: 'The lemon juice turned brown because of ________.', answer: 'heat' },
          { prompt: 'The paper did not catch fire because the lemon juice has a ________ burning point than paper.', answer: 'lower' },
        ],
        multipleChoice: {
          question: 'Steganography means:',
          choices: [
            'Writing with lemon juice',
            'Hiding a secret message inside something normal ✓',
            'Making paper turn brown',
          ],
          correct: 1,
        },
      },
      steps: STEPS_SHARED,
    },
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 8,
    title: 'Invisible Ink',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
      wowFactor: 'When the paper goes from completely blank white to bright brown text in seconds.',
      bigQuestion: 'Why does lemon juice become visible when heated, and why doesn\'t the paper catch fire too?',
      prepInfo: 'Before class:\n1. Squeeze lemon juice into small cups — one per student or per pair.\n2. Set out cotton swabs (2–3 per student) and white paper.\n3. Set up ONE candle at the front of the room — teacher demo only.\n4. Have a lighter or matches ready (adult use only).\n5. Keep a glass of water and paper towels nearby as precaution.\n6. Test the experiment yourself first — hold the paper about 3–5cm above the flame and move slowly in circles.\n\n⚠️ Safety: Only the teacher handles the candle. Students write their messages and observe the reveal from their seats.',
      materials: [
        'Fresh lemon juice (pre-squeezed into small cups)',
        'Cotton swabs or a thin paintbrush (2–3 per student)',
        'White paper (1–2 sheets per student)',
        'Small bowl or cup',
        'A candle',
        'A lighter or matchbox (adult use only)',
        'Glass of water (safety)',
        'Paper towels',
      ],
      vocabulary: ['Substrate', 'Evaporation', 'Pyrolysis', 'Oxidation', 'Steganography'],
      referenceVideos: [
        'https://youtu.be/_MPVJtSZTxo',
        'https://youtu.be/poCnU_crpjQ',
      ],
      discussionQuestions: [
        'The lemon juice turns brown but the paper stays white — what does this tell you about the combustion threshold of each material?',
        'Why does the lemon juice need to dry completely before you apply heat? What would happen if you heated wet lemon juice?',
        'We used citric acid (lemon juice). Do you think other acids — like vinegar or orange juice — would also work as invisible ink? Why or why not?',
        'Steganography hides a message inside something that looks normal. How is digital steganography (hiding data inside an image file) similar to and different from our lemon juice method?',
        'George Washington\'s spies wrote visible decoy text AND invisible secret text on the same paper. Why was the decoy text important for the trick to work?',
      ],
      extendedWritingPrompt: 'Write a full explanation of the invisible ink experiment using ALL FIVE vocabulary words: substrate, evaporation, pyrolysis, oxidation, steganography. Explain what happened at each stage and the science behind it. Then explain how George Washington\'s spies used this technique and why it was effective at hiding their secret messages.',
      scienceDeepDive: {
        thermalDecomposition: 'Lemon juice contains citric acid (C₆H₈O₇). When heat is applied, this organic compound undergoes thermal decomposition — it breaks apart into simpler carbon-based substances. Elemental carbon is dark-colored, which creates the brown marks we see.',
        oxidation: 'Once heat releases carbon, it reacts with oxygen in the surrounding air (oxidation). This is the same reaction that makes a cut apple turn brown — both involve carbon compounds reacting with O₂ and changing color.',
        combustionThreshold: 'Every material has a specific temperature at which it begins to decompose or burn (its combustion threshold). Citric acid compounds decompose at a lower temperature than the cellulose fibers in paper. This is why the ink "burns" before the paper does.',
      },
      steps: STEPS_SHARED,
    },
  },
]

for (const activity of scienceW8) {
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

console.log('\nDone! Invisible Ink is live for W8.')
await sql.end()
