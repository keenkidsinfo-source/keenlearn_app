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

const INVISIBLE_INK_META = {
  topic: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
  wowFactor: 'When paper goes from completely blank to bright brown text in seconds.',
  bigQuestion: "Why does lemon juice become visible when heated, and why doesn't the paper catch fire too?",
  prepInfo: 'Before class:\n1. Squeeze lemon juice into small cups — one per student or pair.\n2. Set up ONE candle at the front (teacher demo only).\n3. Have lighter/matches ready (adult use only).\n4. Keep water + paper towels nearby.\n\n⚠️ Safety: Only teacher handles the candle.',
  materials: ['Fresh lemon juice','Cotton swabs','White paper','A candle','Lighter (adult only)','Glass of water'],
  vocabulary: ['Substrate', 'Evaporation', 'Pyrolysis', 'Oxidation', 'Steganography'],
  steps: [
    { emoji: '🕵️', title: 'Hook: The Spy Story', text: "Tell students: \"During the Revolutionary War, Washington's spies wrote normal letters — but between the lines, in invisible ink, they hid TOP SECRET war plans. Today you'll discover the same trick!\"\n\nAsk: \"How do you think invisible ink works?\"", tip: "Build the mystery — don't reveal how it works yet." },
    { emoji: '🍋', title: 'Write Your Secret Message', text: '1. Dip a cotton swab in lemon juice.\n2. Write a secret word or draw a picture on white paper.\n3. Set aside to dry for 3–5 minutes.\n\n"What is happening to the lemon juice right now?" (Water is evaporating!)', tip: 'Think of your message BEFORE dipping — the swab dries fast.' },
    { emoji: '🕯️', title: 'Reveal the Secret! (Teacher Demo)', text: '⚠️ TEACHER ONLY handles the candle.\n\n1. Light the candle.\n2. Hold paper a few cm above the flame — move in slow circles.\n3. Watch: the paper turns BROWN where lemon juice was!\n\n"Why ONLY where the lemon juice was?"', tip: 'Do this slowly — the reveal is the WOW moment!' },
    { emoji: '💡', title: 'Explain the Science', text: '💧 EVAPORATION — Water dried up, leaving citric acid hidden in paper.\n🔥 PYROLYSIS — Heat broke citric acid into carbon (carbon = brown!).\n📊 COMBUSTION THRESHOLD — Lemon juice burns at a LOWER temperature than paper.\n\nThis is called STEGANOGRAPHY — hiding secret messages!', tip: 'Write on board: EVAPORATION · PYROLYSIS · COMBUSTION THRESHOLD' },
    { emoji: '✏️', title: 'Draw & Write', text: 'Draw 4 boxes:\n• Box 1: Writing with lemon juice (blank paper)\n• Box 2: Paper drying\n• Box 3: Paper near the candle\n• Box 4: Message appears brown!\n\nFill in: "I wrote with ___ " / "The ___ evaporated." / "The message turned ___ because of ___"', tip: 'G3-4: use all 5 words — substrate, evaporation, pyrolysis, oxidation, steganography' },
  ],
}

// Find ALL science content items that show magnetic pen content and patch them
const rows = await sql`
  SELECT id, title, grade_band
  FROM content_items
  WHERE subject = 'science'
    AND (
      title ILIKE '%magnetic%'
      OR title ILIKE '%pen%'
      OR metadata::text ILIKE '%magnetic%'
      OR metadata::text ILIKE '%ring magnet%'
    )
`

console.log(`Found ${rows.length} magnetic pen content items:`)
for (const r of rows) {
  console.log(`  [${r.id}] "${r.title}" (${r.grade_band})`)
  await sql`
    UPDATE content_items
    SET title = 'Invisible Ink', step_count = 5, metadata = ${sql.json(INVISIBLE_INK_META)}
    WHERE id = ${r.id}
  `
  console.log(`  ✅ Patched to Invisible Ink`)
}

if (rows.length === 0) {
  console.log('No magnetic pen items found by name. Checking all g1-2 science items...')
  const all = await sql`
    SELECT id, title, grade_band, LEFT(metadata::text, 100) AS m
    FROM content_items WHERE subject = 'science' ORDER BY grade_band, title
  `
  for (const r of all) console.log(`  [${r.id}] "${r.title}" (${r.grade_band}): ${r.m}`)
}

console.log('\n✅ Done — students refresh now.')
await sql.end()
