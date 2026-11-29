/**
 * seed-build-w10.mjs
 * Seeds Week 10 build content — Paper Circuit Flashlight
 *
 * Science concepts: Closed circuits · Conductors & insulators ·
 *                   Energy conversion · LED polarity · Light diffusion
 *
 * Run: node scripts/seed-build-w10.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim()
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// ── Shared steps (G1-2 and G3-4 use same steps, tips differ) ─────────────────
const sharedSteps = [
  {
    emoji: '🎒',
    title: 'Collect Your Materials',
    text: 'Grab everything you need before you start!\n\n✅ 1 sheet of white cardstock (your card base)\n✅ 1 small piece of tissue paper or translucent paper (the light diffuser)\n✅ Copper tape (conductive foil tape) — about 30–40 cm\n✅ 1 × 3V coin cell battery (CR2032)\n✅ 1 × 5mm LED bulb\n✅ Regular tape or small sticky notes\n✅ Markers, colored pencils, or crayons\n✅ Scissors\n\nRead ALL the steps before you start building — knowing where you are going makes each step easier!',
    tip: 'Pre-cut the copper tape into strips before class — about 15 cm each. Keep the LED legs slightly bent outward so they make good contact with the tape. Have a few spare LEDs in case one is placed backward.',
  },
  {
    emoji: '✂️',
    title: 'Step 1 — Fold, Draw & Cut',
    text: 'Fold your cardstock in half to make a greeting-card shape.\n\nOn the FRONT of the card, draw a flashlight — make it big and colorful! Use markers or colored pencils to add details: colored stripes on the handle, a bright yellow beam.\n\nNow carefully cut out a WINDOW shape where the flashlight beam comes out. This is where the light will shine through — so make it match the shape of your flashlight beam.\n\n⚠️ Cut only through the FRONT half of the card. Do not cut the back half.',
    tip: 'Demonstrate the fold and cut on a scrap piece first. For G1-2: draw a simple triangle beam shape — easier to cut. For G3-4: encourage them to design an interesting beam shape (oval, fan, star). The cleaner the cut, the better the final glow effect.',
  },
  {
    emoji: '💡',
    title: 'Step 2 — Add the Light Diffuser',
    text: 'Open your card. On the INSIDE of the front panel, tape a piece of tissue paper (or translucent paper) directly behind the window you just cut.\n\nMake sure the tissue paper covers the entire window with a little overlap on all sides — tape all four edges down firmly.\n\nClose the card and hold it up to a light. You should see the window glow softly. That tissue paper is your diffuser — it scatters the harsh LED light and turns it into a soft, even glow across the whole beam shape.\n\nLook through the window: can you see through it clearly? (You should not — translucent, not transparent!)',
    tip: 'White tissue paper from gift bags works perfectly. Wax paper also works and is sturdier. If light shows through too brightly and looks harsh, add a second layer. If it is too dim, try just one layer.',
  },
  {
    emoji: '🔶',
    title: 'Step 3 — Map the Circuit Traces',
    text: 'Open the card and look at the INSIDE right panel — this is where you will build your circuit.\n\nUsing copper tape, create TWO separate lines (traces) from the battery position to the LED position. Leave a gap between them — the two traces must NOT touch each other!\n\nTrace 1 goes from the POSITIVE side of the battery spot → to the LONG leg of the LED (anode +)\nTrace 2 goes from the NEGATIVE side of the battery spot → to the SHORT leg of the LED (cathode −)\n\n⚠️ IMPORTANT: Press the copper tape down firmly with your fingernail as you go. Any gap or tear = broken circuit = no light. If you need to turn a corner, fold the tape neatly at 90°.',
    tip: 'Sketch the circuit path in pencil first before laying copper tape — it helps students see where the traces need to go. Show the class what a "gap" in the tape looks like vs. a clean run. Corners are the most common failure point — practice the 90° fold on a scrap first.',
  },
  {
    emoji: '🔋',
    title: 'Step 4 — Install the Battery & LED',
    text: 'BATTERY: Place the CR2032 coin cell battery flat on the copper tape at the battery position. The SMOOTH SIDE (+) faces up. Use a small folded paper flap or a sticky note over the battery to hold it in place — the copper tape from the positive trace should press against the smooth (+) top, and the negative trace should connect to the rim/edge of the battery.\n\nLED: Spread the two legs of the LED apart. Press the LONG leg (anode +) onto the positive copper trace and the SHORT leg (cathode −) onto the negative trace. Tape both legs down firmly with regular tape or a small piece of copper tape.\n\n🔴 TEST TIME: Close the circuit by pressing down on the battery. Does the LED light up?\n✅ YES → amazing! Move to Step 5.\n❌ NO → check Step 5 for troubleshooting.',
    tip: 'The most common issue is reversed LED polarity. If it does not light up, flip the LED 180° and try again. Second most common: a gap in the copper tape. Third: battery not making solid contact with both traces. Show students how to use their finger to press firmly on the battery while testing.',
  },
  {
    emoji: '✨',
    title: 'Step 5 — Close, Test & Decorate!',
    text: 'If your LED lights up — close the card so the LED shines through the tissue paper window on the front.\n\nYou have built a working paper circuit flashlight! 🎉\n\nNow decorate the outside of your card:\n• Add a name or message around the flashlight\n• Color in the flashlight body with bright colors\n• Add lightning bolt effects around the beam\n\n🔬 SCIENCE CHALLENGE (finish fast?):\n• What happens if you cut one copper trace? (open circuit — LED goes out)\n• Can you add a paper "switch" — a small strip that touches both traces when pressed?\n• If you flip the LED the other way — what happens and why?\n\nShare your glowing card with the class!',
    tip: 'For the switch challenge: cut a small strip of copper tape and lay it loosely so it only touches both traces when you press it down with your finger. This is a pressure switch — the same concept used in buttons and keyboards. Great extension for G3-4 who finish early.',
  },
]

// ── Result fields ─────────────────────────────────────────────────────────────
const resultFields = {
  a:               { label: 'Circuit works — LED lights up (0–10)', key: 'circuitScore' },
  b:               { label: 'Design & craft quality (0–10)',         key: 'designScore'  },
  c:               { label: 'Total score (0–20)',                     key: 'totalScore'   },
  unit:            'points',
  leaderboard:     'more',
  showLeaderboard: true,
}

// ── Build entries ─────────────────────────────────────────────────────────────
const builds = [
  {
    gradeBand:  'g1-2',
    weekNumber: 10,
    title:      'Paper Circuit Flashlight',
    tagline:    'Build a paper greeting card with a real working LED circuit inside — make your flashlight glow!',
    resultFields,
    steps:      sharedSteps,
  },
  {
    gradeBand:  'g3-4',
    weekNumber: 10,
    title:      'Paper Circuit Flashlight',
    tagline:    'Engineer a paper circuit using copper tape, a coin cell battery, and an LED — then add a paper switch!',
    resultFields,
    steps:      sharedSteps,
  },
]

// ── Seed loop ─────────────────────────────────────────────────────────────────
async function run() {
  for (const build of builds) {
    const stepsWithImages = build.steps.map((step, i) => ({
      ...step,
      image: `/images/build/paper-circuit/step-${String(i + 1).padStart(2, '0')}.svg`,
    }))

    const metadata = {
      tagline:      build.tagline,
      resultFields: build.resultFields,
      steps:        stepsWithImages,
      theory: {
        closedCircuit:    'Electricity needs a continuous, unbroken loop to flow. A gap anywhere in the copper tape = open circuit = no light.',
        conductors:       'Copper tape is a conductor — electricity flows through it easily. Paper and regular tape are insulators that keep the current in the tracks.',
        energyConversion: 'The coin cell battery stores electrical energy. The closed circuit converts that energy into light via the LED.',
        polarity:         'LEDs only work in one direction. Long leg (+) must connect to the positive battery terminal. Flip it and it blocks the flow.',
        diffusion:        'Tissue paper scatters the sharp LED light into a soft, even glow — the same idea as a lamp shade.',
      },
      vocab: [
        { word: 'Circuit',     definition: 'A complete loop that electricity travels along' },
        { word: 'Conductor',   definition: 'A material that lets electricity flow through it easily (e.g. copper)' },
        { word: 'Insulator',   definition: 'A material that blocks electricity (e.g. paper, rubber)' },
        { word: 'Terminal',    definition: 'The + or − end of a battery where electricity enters or exits' },
        { word: 'LED',         definition: 'A tiny bulb that glows when electricity passes through it the right way' },
        { word: 'Diffuser',    definition: 'A material that scatters light so it looks soft and spreads out' },
        { word: 'Translucent', definition: 'Lets some light through but is not fully clear' },
        { word: 'Polarity',    definition: 'Having a + and − side — like a battery or an LED' },
      ],
      learningObjectives: [
        'Define what a closed circuit is and explain why an unbroken path is necessary for electricity to flow',
        'Differentiate between electrical conductors (copper tape) and insulators (paper)',
        'Construct a working paper-based electrical circuit to power an LED light',
      ],
      materials: [
        'White cardstock (1 sheet per student)',
        'Tissue paper or translucent paper (diffuser)',
        'Copper tape — ~30–40 cm per student',
        '3V coin cell battery CR2032 (1 per student)',
        '5mm LED bulb (1–2 per student)',
        'Regular tape or sticky notes',
        'Markers and colored pencils',
        'Scissors',
      ],
    }

    const items = await sql`
      SELECT ci.id, ci.title
      FROM content_items ci
      JOIN curriculum_content cc ON cc.content_item_id = ci.id
      JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
      JOIN curriculum c ON c.id = cd.curriculum_id
      WHERE ci.subject = 'build'
        AND ci.grade_band  = ${build.gradeBand}
        AND c.week_number  = ${build.weekNumber}
        AND c.grade_band   = ${build.gradeBand}
      ORDER BY ci.created_at DESC
    `

    if (items.length === 0) {
      console.warn(`⚠  No build content item for ${build.gradeBand} W10 — has W10 been seeded in curriculum?`)
      continue
    }

    for (const item of items) {
      await sql`
        UPDATE content_items
        SET title      = ${build.title},
            metadata   = ${JSON.stringify(metadata)}::jsonb,
            step_count = ${stepsWithImages.length}
        WHERE id = ${item.id}
      `
      console.log(`✅ ${build.gradeBand} W10: "${build.title}" — ${stepsWithImages.length} steps (was: "${item.title}")`)
    }
  }

  await sql.end()
  console.log('\n✅ Paper Circuit Flashlight seeded for W10 (G1-2 + G3-4).')
}

run().catch(e => { console.error(e); process.exit(1) })
