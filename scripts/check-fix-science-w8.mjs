/**
 * check-fix-science-w8.mjs
 * Checks what content the W8 science day is actually showing students,
 * then re-patches it to Invisible Ink if wrong.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/check-fix-science-w8.mjs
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

// Show all W8 science content items and what's in them
const rows = await sql`
  SELECT ci.id, ci.title, ci.grade_band,
         LEFT(ci.metadata::text, 120) AS meta_preview
  FROM content_items ci
  JOIN curriculum_content cc ON cc.content_item_id = ci.id
  JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
  JOIN curriculum c ON c.id = cd.curriculum_id
  WHERE ci.subject = 'science'
    AND c.week_number = 8
  ORDER BY ci.grade_band
`

console.log('\nW8 science content items:')
for (const r of rows) {
  console.log(`  [${r.grade_band}] id=${r.id} title="${r.title}"`)
  console.log(`          meta: ${r.meta_preview}`)
}

// Fix: patch both to Invisible Ink
const INVISIBLE_INK_META = {
  topic: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
  wowFactor: 'When the paper goes from completely blank white to bright brown text in seconds.',
  bigQuestion: 'Why does lemon juice become visible when heated, and why doesn\'t the paper catch fire too?',
  prepInfo: 'Before class:\n1. Squeeze lemon juice into small cups — one per student or pair.\n2. Set up ONE candle at the front of the room — teacher demo only.\n3. Have a lighter or matches ready (adult use only).\n4. Keep a glass of water and paper towels nearby as precaution.\n5. Test the experiment yourself first — hold the paper about 3–5cm above the flame and move slowly in circles.\n\n⚠️ Safety: Only the teacher handles the candle. Students write their messages and observe the reveal from their seats.',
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
  steps: [
    {
      emoji: '🕵️',
      title: 'Hook: The Spy Story',
      text: 'Tell students: "During the Revolutionary War, General Washington\'s spies wrote normal letters about farming — but between the lines, in invisible ink, they hid TOP SECRET war plans. Today you will discover the same trick!"\n\nAsk:\n• "How do you think the invisible ink worked?"\n• "What everyday ingredient could make invisible ink?"\n\nReveal: lemon juice, cotton swab, white paper, candle.',
      tip: 'Don\'t reveal how it works yet — build the mystery. Let students guess freely.',
    },
    {
      emoji: '🍋',
      title: 'Write Your Secret Message',
      text: '1. Squeeze lemon juice into your small cup.\n2. Dip the cotton swab into the lemon juice.\n3. Write a short secret word or draw a simple picture on the white paper — press gently.\n4. Set the paper aside to dry for 3–5 minutes.\n\nWhile waiting: "What is happening to the lemon juice right now? What part of it is disappearing?" (The water is evaporating!)',
      tip: 'Students should think of their message BEFORE dipping — the swab dries out quickly. Short words or a star/heart work well.',
    },
    {
      emoji: '🕯️',
      title: 'Reveal the Secret! (Teacher Demo)',
      text: '⚠️ TEACHER ONLY handles the candle. Students stay seated.\n\n1. Light the candle.\n2. Hold the paper a few cm above (NOT touching) the flame.\n3. Move in slow circles — heat reaches all parts.\n4. Watch: blank paper slowly turns brown where the lemon juice was!\n\nAsk: "What do you see? Why ONLY where the lemon juice was?"',
      tip: 'Do this slowly for maximum drama. The reveal is the WOW moment — milk it!',
    },
    {
      emoji: '💡',
      title: 'Explain the Science',
      text: 'Three things happened:\n\n💧 EVAPORATION — The water in lemon juice dried up and disappeared, leaving the citric acid hidden in the paper.\n\n🔥 PYROLYSIS — Heat broke the citric acid into tiny bits of carbon. Carbon is dark = brown marks!\n\n📊 COMBUSTION THRESHOLD — Lemon juice breaks down at a LOWER temperature than paper. So the ink revealed itself before the paper could burn.\n\nThis hiding trick is called STEGANOGRAPHY — the same technique real spies used!',
      tip: 'Write on board: EVAPORATION · PYROLYSIS · COMBUSTION THRESHOLD. G1-2: focus on "heat changed the lemon juice but not the paper." G3-4: push for all three terms.',
    },
    {
      emoji: '✏️',
      title: 'Draw & Write',
      text: 'G1–2: Draw 4 boxes:\n• Box 1: Writing with lemon juice (blank paper)\n• Box 2: Paper drying (still blank!)\n• Box 3: Paper near the candle\n• Box 4: Secret message appears brown!\n\nFill in: "I wrote with ___" / "The ___ evaporated." / "The message turned ___ because of ___"\n\nG3–4: Write a full explanation using all 5 words:\nsubstrate · evaporation · pyrolysis · oxidation · steganography',
      tip: 'For G1-2, drawing the 4 boxes is the main check. For G3-4, look for all 5 vocabulary words used correctly.',
    },
  ],
}

console.log('\nPatching W8 science content items to Invisible Ink...')
for (const r of rows) {
  await sql`
    UPDATE content_items
    SET title = 'Invisible Ink',
        step_count = 5,
        metadata = ${sql.json(INVISIBLE_INK_META)}
    WHERE id = ${r.id}
  `
  console.log(`  ✅ [${r.grade_band}] ${r.id} → "Invisible Ink"`)
}

console.log('\n✅ Done! Students should now see Invisible Ink content.')
await sql.end()
