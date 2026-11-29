/**
 * patch-science-w7.mjs
 * Seeds Week 7 science content — Homemade Lava Lamp — for both G1-2 and G3-4.
 * Topic: Density · Immiscibility · Chemical Reactions · Carbon Dioxide
 * Date: Wednesday 15 October 2026
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/patch-science-w7.mjs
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
    emoji: '🌋',
    title: 'Hook & Predictions',
    text: 'Show students a lava lamp (real or video). Ask: "Has anyone seen one of these before? What do you notice about it?" (Colored blobs rising and falling, slow movement, it looks like something alive.)\n\nSay: "Today we are going to build our OWN lava lamp — using things from a kitchen!"\n\nAsk: "What do you think makes the blobs go up and down inside a real lava lamp?" Take guesses — heat / special liquid / magic / electricity.\n\nThen reveal the materials: baking soda, oil, vinegar, food coloring. Ask: "Do you think these everyday things can create the same effect?"\n\nStudents write their predictions:\n🌋 "I think the colored vinegar will __________"\n🛢️ "I think the oil and vinegar will __________"\n💨 "I think the baking soda will __________"',
    tip: 'Show a short lava lamp video (10–15 seconds) if possible — the visual hook is very powerful. Don\'t reveal WHY it works yet.',
  },
  {
    emoji: '🛢️',
    title: 'Set Up: Oil & Baking Soda',
    text: 'Step 1: Take a clean, transparent bottle or tall glass and place it on the table where everyone can see it clearly.\n\nStep 2: Add 1–2 tablespoons of baking soda to the BOTTOM of the container.\n\nAsk: "What do you notice about the baking soda — where did it go?" (It settled at the bottom, it\'s a powder.)\n\nStep 3: Slowly pour vegetable oil into the container until it is about three-quarters full.\n\nAsk: "What happened to the baking soda?" (It stayed at the bottom, the oil went above it.) "Why do you think the oil is sitting on top of the baking soda?"\n\nPause and observe: the baking soda is resting under a clear layer of oil. The two have not mixed at all.\n\nSay: "Before we add anything else — write down observation 1 and observation 2 in your notes."',
    tip: 'Pour the oil slowly so students can clearly watch it settle above the baking soda. This is an important visual moment — the layering is the first piece of the science.',
  },
  {
    emoji: '🎨',
    title: 'Prepare the Colored Vinegar',
    text: 'Step 4: Pour a small amount of vinegar into three separate small cups — one for each color.\n\nStep 5: Add red food coloring to the first cup, blue to the second, and yellow to the third. Stir each cup well.\n\nAsk students: "Why do we need to color the vinegar?" (So we can see it moving through the oil — plain vinegar would be invisible.)\n\nHold up each cup so students can see the bright colors clearly.\n\nAsk: "What do you think will happen when we add this colored vinegar to the oil?" Collect a few predictions — will it mix with the oil? Will it go to the bottom? Will it change color?\n\nSay: "We are about to find out. Watch very carefully — it will happen fast!"',
    tip: 'Use bold, saturated food coloring for maximum visual effect. Have students predict for each color separately if time allows — it makes the "aha!" moment stronger when their predictions are tested.',
  },
  {
    emoji: '⚗️',
    title: 'Experiment: Add the Colored Vinegar',
    text: 'Step 6: Using a dropper or spoon, add the colored vinegar to the oil, a little at a time. Add one color first, observe, then add the next.\n\nWatch together as:\n● The colored droplets fall through the oil (they do NOT mix with the oil)\n● The droplets reach the baking soda at the bottom\n● Fizzing starts! Bubbles form and rise through the oil\n● Colored blobs travel UPWARD with the bubbles\n● When the bubbles reach the top and pop, the colored liquid sinks back DOWN\n\nEncourage students to observe carefully and describe what they see: "What is going up? What is coming back down? What color are the bubbles? Where does the color go when the bubble pops?"\n\nAdd more colored vinegar drops as the reaction slows down. Try adding two colors at once.\n\nSafety reminder: Keep the container UNCOVERED at all times — never seal it, because gas is being produced.',
    tip: 'Add the vinegar slowly, a few drops at a time, so students can follow each blob individually. The reaction is most dramatic with the first addition. Adding all three colors at once at the end creates a beautiful rainbow effect.',
  },
  {
    emoji: '🔬',
    title: 'Record Your Observations',
    text: 'Pause the experiment and ask students to complete their observation notes. Go through each observation together:\n\n1. "Baking soda settled at the bottom." → Could you see it through the oil? What did it look like?\n2. "Oil formed a separate layer above the baking soda." → Did the oil and baking soda mix? What happened at the boundary?\n3. "The colored vinegar droplets passed THROUGH the oil." → Did the vinegar and oil mix? Why do you think they didn\'t?\n4. "When the vinegar reached the baking soda, fizzing occurred." → What created the fizzing? What do you think the bubbles are made of?\n5. "Colored droplets moved UPWARD with the gas bubbles." → What carried the color up?\n6. "When the gas escaped, the colored liquid sank back DOWN." → Why did it stop going up and come back down?\n7. "Different colors created a beautiful, moving lava-lamp effect." → Describe what your lava lamp looked like.',
    tip: 'Ask each observation as a question before giving the answer — even the younger students often guess correctly, and it builds confidence. Write the key words on the board as students say them.',
  },
  {
    emoji: '💡',
    title: 'Explain the Science',
    text: 'Bring students together. Ask: "So what was actually happening inside the lava lamp?"\n\nThree science ideas working together:\n\n💧 DENSITY — Oil is lighter (less dense) than vinegar, so oil FLOATS on top. Vinegar sinks through oil. This is why the colored vinegar fell straight through the oil layer to the bottom.\n\n🚫 IMMISCIBILITY — Oil and water (or vinegar) do NOT mix. No matter how much you stir or shake, they always separate back into two layers. The colored droplets stayed as droplets — they never dissolved into the oil.\n\n💨 CHEMICAL REACTION — When vinegar (an acid) meets baking soda (a base), they react and produce CARBON DIOXIDE gas. This is the same gas that makes soda fizzy! The gas bubbles grabbed onto the colored liquid and carried it upward. When the bubbles reached the surface and popped, the CO₂ escaped into the air — and the colored liquid fell back down.\n\nThat rising and falling is exactly how a lava lamp works!\n\nKid-friendly version: "The oil and vinegar don\'t like each other — they stay apart. The vinegar sinks to the baking soda, starts a fizzy reaction, and the gas lifts the color up. When the gas pops, the color falls back down. Up, pop, fall — again and again!"',
    tip: 'Write these three words large on the board: DENSITY · IMMISCIBILITY · REACTION. Point back to each one as you explain. G3-4 students can copy and define all three. G1-2 students can draw the lava lamp with arrows.',
  },
  {
    emoji: '🌍',
    title: 'Real-World Connections',
    text: 'Ask: "Where else do we see liquids that don\'t mix, or gases creating bubbles?"\n\n🫧 Soda and sparkling water — CO₂ gas dissolved under pressure; when you open the can, bubbles rise to the surface. Same gas as our experiment!\n🥗 Salad dressing — oil and vinegar separate in the bottle; you shake it to mix them temporarily, but they always separate again.\n🛢️ Oil spills in the ocean — oil floats on water and does not mix with it. This is why oil spills are so hard to clean up.\n🏔️ Real lava lamps — use wax and a special oil. A light bulb at the bottom heats the wax; warm wax is less dense and rises, cool wax is denser and sinks. Different mechanism, same visual effect!\n🌋 Volcanoes — real lava (molten rock) rises through the earth because it is less dense than the solid rock around it. Density at work on a massive scale.\n\nVocabulary check:\n💧 Density — how heavy something is for its size; denser liquids sink, less dense liquids float\n🚫 Immiscible — two liquids that cannot mix (oil and water are immiscible)\n💨 Carbon dioxide (CO₂) — the gas produced when baking soda and vinegar react\n⚗️ Chemical reaction — when two substances combine and create something new',
    tip: 'Ask: "Why do you think oil and water being immiscible could be both useful AND a problem in real life?" (Useful: keeps oil-based products waterproof; Problem: makes oil spills extremely damaging to oceans.)',
  },
  {
    emoji: '✏️',
    title: 'Draw & Write / Share Out',
    text: 'Students draw their lava lamp and label what is happening inside it.\n\nDiagram labels to include:\n● Baking soda at the bottom\n● Oil layer (middle)\n● Colored vinegar droplets\n● CO₂ gas bubbles rising\n● Arrows showing the up-and-down movement\n\nG1–2 complete:\n"Oil and vinegar do not __________" (mix)\n"The bubbles are made of __________" (carbon dioxide / CO₂)\n"The colored liquid goes UP when the bubbles __________, and comes DOWN when the bubbles __________" (rise / pop)\n\nG3–4 explain in full sentences:\n"Explain why the colored vinegar sank through the oil, why it started fizzing when it reached the bottom, and what caused the colored blobs to rise and fall."\nUse these words: density / immiscible / carbon dioxide / reaction\n\nClose with: "Today we built a real lava lamp from kitchen ingredients. The secret? Density, immiscibility, and chemistry all happening at the same time — in a glass!"',
    tip: 'For G1-2, drawing the diagram with arrows is more valuable than writing. For G3-4, the written explanation is the main check for understanding. Walk around and look for the three key words in their answers.',
  },
]

const scienceW7 = [
  {
    gradeBand: 'g1-2',
    weekNumber: 7,
    title: 'Homemade Lava Lamp',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Density · Immiscibility · Chemical Reactions · Carbon Dioxide',
      wowFactor: 'Colored blobs rise and fall through oil — just like a real lava lamp — using nothing but baking soda, vinegar, and food coloring from the kitchen!',
      bigQuestion: 'Can we make our own lava lamp with kitchen ingredients?',
      prepInfo: 'Before class:\n1. Set up one transparent bottle or tall glass per group (taller is more dramatic).\n2. Pre-measure baking soda into small cups — 1–2 tablespoons per group.\n3. Fill a large container with vegetable oil (students will pour from this).\n4. Prepare three small cups per group for the colored vinegar.\n5. Have droppers or spoons ready — droppers give more control.\n6. Lay out food coloring (red, blue, yellow) and vinegar.\n7. Place paper towels on desks — this experiment can drip.\n\nTip: Do a test run yourself first to see the timing and effect with your specific containers. Taller, narrower containers create a more dramatic lava lamp effect.',
      materials: [
        'Transparent bottle or tall glass (one per group)',
        'Baking soda (1–2 tablespoons per group)',
        'Vegetable oil',
        'White vinegar',
        'Food coloring (red, blue, and yellow)',
        'Small cups or bowls (3 per group for colored vinegar)',
        'Dropper or spoon',
        'Paper towels',
      ],
      vocabulary: ['Density', 'Immiscible', 'Carbon dioxide', 'Chemical reaction', 'Observation'],
      steps: STEPS_SHARED,
    },
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 7,
    title: 'Homemade Lava Lamp',
    stepCount: STEPS_SHARED.length,
    metadata: {
      topic: 'Density · Immiscibility · Chemical Reactions · Carbon Dioxide',
      wowFactor: 'Colored blobs rise and fall through oil — just like a real lava lamp — using nothing but baking soda, vinegar, and food coloring from the kitchen!',
      bigQuestion: 'Can we make our own lava lamp with kitchen ingredients?',
      prepInfo: 'Before class:\n1. Set up one transparent bottle or tall glass per group (taller is more dramatic).\n2. Pre-measure baking soda into small cups — 1–2 tablespoons per group.\n3. Fill a large container with vegetable oil (students will pour from this).\n4. Prepare three small cups per group for the colored vinegar.\n5. Have droppers or spoons ready — droppers give more control.\n6. Lay out food coloring (red, blue, yellow) and vinegar.\n7. Place paper towels on desks — this experiment can drip.\n\nTip: Do a test run yourself first to see the timing and effect with your specific containers. Taller, narrower containers create a more dramatic lava lamp effect.',
      materials: [
        'Transparent bottle or tall glass (one per group)',
        'Baking soda (1–2 tablespoons per group)',
        'Vegetable oil',
        'White vinegar',
        'Food coloring (red, blue, and yellow)',
        'Small cups or bowls (3 per group for colored vinegar)',
        'Dropper or spoon',
        'Paper towels',
      ],
      vocabulary: ['Density', 'Immiscible', 'Carbon dioxide', 'Chemical reaction', 'Observation'],
      discussionQuestions: [
        'Why does the oil float on top of the vinegar instead of sinking?',
        'What would happen if we used water instead of oil — would the vinegar still pass through it? Why or why not?',
        'Why does adding more vinegar restart the lava lamp effect?',
        'The gas bubbles carry the colored liquid up, then pop. What force pulls the colored liquid back down?',
        'How is our homemade lava lamp similar to a real lava lamp? How is it different?',
      ],
      steps: STEPS_SHARED,
    },
  },
]

for (const activity of scienceW7) {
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

console.log('\nDone! Homemade Lava Lamp is live for W7.')
await sql.end()
