/**
 * emergency-patch-science.mjs
 * Follows the EXACT same DB query path as the student /science/lab page,
 * finds the content item that's actually being shown, and patches it to Invisible Ink.
 *
 * Run: cd ~/Documents/keenlearn_app && node scripts/emergency-patch-science.mjs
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

const today = new Date().toISOString().slice(0, 10)
console.log(`Today: ${today}`)

// Step 1: show all classrooms
const classrooms = await sql`
  SELECT id, name, grade_band FROM classrooms ORDER BY name
`
console.log('\nClassrooms:')
for (const c of classrooms) console.log(`  [${c.id}] ${c.name} (${c.grade_band})`)

// Step 2: for each classroom, follow exact student page query
for (const classroom of classrooms) {
  console.log(`\n--- ${classroom.name} (${classroom.grade_band}) ---`)

  // Exact query from student page
  const [cc] = await sql`
    SELECT cc.curriculum_id, cc.week_start_date, cur.week_number, cur.title AS cur_title
    FROM classroom_curriculum cc
    JOIN curriculum cur ON cur.id = cc.curriculum_id
    WHERE cc.classroom_id = ${classroom.id}
      AND cc.week_start_date <= ${today}
    ORDER BY cc.week_start_date DESC
    LIMIT 1
  `
  if (!cc) { console.log('  No curriculum found'); continue }
  console.log(`  Curriculum: W${cc.week_number} "${cc.cur_title}" (start: ${cc.week_start_date})`)

  const [day] = await sql`
    SELECT id, subject FROM curriculum_days
    WHERE curriculum_id = ${cc.curriculum_id}
      AND subject = 'science'
    LIMIT 1
  `
  if (!day) { console.log('  No science day found for this curriculum!'); continue }
  console.log(`  Science day: ${day.id}`)

  const [content] = await sql`
    SELECT cc2.content_item_id, ci.title, ci.subject, LEFT(ci.metadata::text, 200) AS meta_preview
    FROM curriculum_content cc2
    JOIN content_items ci ON ci.id = cc2.content_item_id
    WHERE cc2.curriculum_day_id = ${day.id}
    LIMIT 1
  `
  if (!content) { console.log('  No content item linked to science day!'); continue }
  console.log(`  Content item: [${content.content_item_id}] "${content.title}" (${content.subject})`)
  console.log(`  Meta preview: ${content.meta_preview}`)

  // Patch it to Invisible Ink
  const INVISIBLE_INK_META = {
    topic: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
    wowFactor: 'When paper goes from completely blank to bright brown text in seconds.',
    bigQuestion: "Why does lemon juice become visible when heated, and why doesn't the paper catch fire too?",
    prepInfo: 'Before class:\n1. Squeeze lemon juice into small cups — one per student or pair.\n2. Set up ONE candle at the front (teacher demo only).\n3. Have lighter/matches ready (adult use only).\n4. Keep water + paper towels nearby.\n5. Test the experiment yourself first.\n\n⚠️ Safety: Only teacher handles the candle.',
    materials: [
      'Fresh lemon juice (pre-squeezed into small cups)',
      'Cotton swabs or thin paintbrush (2–3 per student)',
      'White paper (1–2 sheets per student)',
      'A candle',
      'Lighter or matchbox (adult use only)',
      'Glass of water (safety)',
      'Paper towels',
    ],
    vocabulary: ['Substrate', 'Evaporation', 'Pyrolysis', 'Oxidation', 'Steganography'],
    steps: [
      {
        emoji: '🕵️',
        title: 'Hook: The Spy Story',
        text: "Tell students: \"During the Revolutionary War, Washington's spies wrote normal letters — but between the lines, in invisible ink, they hid TOP SECRET war plans. Today you'll discover the same trick!\"\n\nAsk: \"How do you think invisible ink works? What everyday ingredient could make it?\"",
        tip: "Don't reveal how it works yet — build the mystery. Let students guess freely.",
      },
      {
        emoji: '🍋',
        title: 'Write Your Secret Message',
        text: '1. Squeeze lemon juice into your small cup.\n2. Dip the cotton swab into the lemon juice.\n3. Write a secret word or draw a simple picture on white paper — press gently.\n4. Set the paper aside to dry for 3–5 minutes.\n\nWhile waiting: "What is happening to the lemon juice right now?" (The water is evaporating!)',
        tip: 'Think of your message BEFORE dipping — the swab dries quickly. Short words or simple shapes work best.',
      },
      {
        emoji: '🕯️',
        title: 'Reveal the Secret! (Teacher Demo)',
        text: '⚠️ TEACHER ONLY handles the candle. Students stay seated.\n\n1. Light the candle.\n2. Hold the paper a few cm above (NOT touching) the flame.\n3. Move in slow circles — heat reaches all parts.\n4. Watch: blank paper slowly turns BROWN where the lemon juice was!\n\nAsk: "What do you see? Why ONLY where the lemon juice was?"',
        tip: 'Do this slowly for maximum drama. The reveal is the WOW moment!',
      },
      {
        emoji: '💡',
        title: 'Explain the Science',
        text: 'Three things happened:\n\n💧 EVAPORATION — Water in lemon juice dried up, leaving citric acid hidden in the paper.\n\n🔥 PYROLYSIS — Heat broke the citric acid into carbon. Carbon is dark = brown marks!\n\n📊 COMBUSTION THRESHOLD — Lemon juice breaks down at a LOWER temperature than paper. So the ink revealed itself before the paper could burn.\n\nThis hiding trick is called STEGANOGRAPHY — the same technique real spies used!',
        tip: 'Write on board: EVAPORATION · PYROLYSIS · COMBUSTION THRESHOLD.',
      },
      {
        emoji: '✏️',
        title: 'Draw & Write',
        text: 'Draw 4 boxes:\n• Box 1: Writing with lemon juice (blank paper)\n• Box 2: Paper drying (still blank!)\n• Box 3: Paper near the candle\n• Box 4: Secret message appears brown!\n\nFill in: "I wrote with ___" / "The ___ evaporated." / "The message turned ___ because of ___"',
        tip: 'For G3-4, use all 5 words: substrate · evaporation · pyrolysis · oxidation · steganography',
      },
    ],
  }

  await sql`
    UPDATE content_items
    SET title = 'Invisible Ink',
        step_count = 5,
        metadata = ${sql.json(INVISIBLE_INK_META)}
    WHERE id = ${content.content_item_id}
  `
  console.log(`  ✅ PATCHED → "Invisible Ink"`)
}

console.log('\n✅ Done! Students should refresh their page.')
await sql.end()
