/**
 * seed-build-w8.mjs
 * Seeds Week 8 build content — Shadow Theater (same build for G1-2 and G3-4, tips differ)
 *
 * Science concept: Light travels in straight lines; shadows form when opaque objects block light.
 * 3 STEAM Missions: Giant Monster Effect · Ghostly Glow · Shadow Shapeshifter
 *
 * Run: node scripts/seed-build-w8.mjs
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

const sharedSteps = [
  {
    emoji: '🎒',
    title: 'Collect Your Materials',
    text: 'Work in pairs! You need: 2 cardstock sheets, 4–6 cardstock strips (~4 cm wide), 1 sheet of parchment/tissue paper (your screen), 1 black paper sheet (your puppet), 2 wooden skewers, scissors, a hole punch, tape, and a flashlight. Read all 3 missions before you start!',
    tip: 'Pre-cut the cardstock strips before class. Have extra parchment paper and black paper at each station. Encourage pairs to plan their puppet design before cutting — it gives much better Mission 2 results.',
  },
  {
    emoji: '🖼️',
    title: 'Step 1 — Build Your Theater',
    text: 'Choose your build style!\n\n⭐ OPTION A — Flat Frame (simpler): Take ONE cardstock, cut a large window in the middle, tape parchment paper tightly over it. Stand upright with books. One partner holds the frame, one holds the puppet.\n\n⭐ OPTION B — Shadow Box (challenge!): Front panel — cut a window in one cardstock, tape parchment over it. Back panel — cut a circle for the flashlight nose in the second cardstock. Join the two panels with cardstock strips on the TOP, BOTTOM, and RIGHT edges (leave the LEFT SIDE OPEN for your hand). Box depth: ~20 cm.',
    tip: 'Option B gives much crisper shadows because it blocks ambient classroom light. The open left side is where the student reaches in to hold and move the puppet. Flashlight pokes through the back hole. Strips must be taped firmly on both panels.',
  },
  {
    emoji: '🦇',
    title: 'Step 2 — Make Your Shadow Puppet',
    text: 'Draw a Halloween silhouette on black paper — bat, ghost, spider, pumpkin, or witch hat. Cut it out. Now use a hole punch or scissors to make small holes INSIDE your shape (eyes, mouth, wing spots). Important: holes must be fully INSIDE the silhouette — not on the edges! Tape a wooden skewer to the back. Challenge: can you make your holes form a recognisable pattern — a constellation, smiley face, or your initials?',
    tip: 'Demonstrate hole-punching on a scrap piece first — kids often punch on the edge of the shape by mistake. The holes need to be surrounded by black paper so light shines through as a glowing spot rather than just making the edge jagged.',
  },
  {
    emoji: '👾',
    title: 'Mission 1 — The Giant Monster Effect',
    text: 'Hold the puppet CLOSE to the parchment screen. What size is the shadow? Now slowly move the puppet BACK toward the flashlight. The shadow GROWS! Can you make it giant enough to fill the whole screen? Then move it forward again — watch it shrink. Record what you notice: "When the puppet moves closer to the flashlight, the shadow gets ______."',
    tip: 'Science: light rays spread outward from the source. Puppet closer to the light catches more spreading rays = bigger shadow. Puppet closer to the screen catches fewer rays = smaller shadow. Box builders: move the puppet between the front and back panels to see the effect.',
  },
  {
    emoji: '👻',
    title: 'Mission 2 — The Ghostly Glow Effect',
    text: 'Hold the puppet between the flashlight and the screen. Look at the shadow — can you see BRIGHT GLOWING SPOTS inside the dark silhouette? Those are the holes! Light travels in a straight line through each hole and hits the screen. Cover one hole with your finger — that glowing spot disappears instantly. Try adding more holes with scissors. Does light pass through the black paper itself, or only through the holes?',
    tip: 'Answer: only through the holes. Black paper is OPAQUE — it blocks all light. Holes let light pass straight through. Box builders get especially crisp glow spots because no room light interferes. Real-world connection: lanterns, stained glass windows, and constellation projectors all use this same principle.',
  },
  {
    emoji: '🌀',
    title: 'Mission 3 — The Shadow Shapeshifter',
    text: 'Hold your puppet so you see a clear wide shadow on the screen. Now slowly TWIST the skewer handle between your fingers. The shadow gets thinner and thinner until it almost DISAPPEARS! Twist the other way and it grows wide again. You are turning the flat puppet edge-on to the light — it shows a smaller and smaller cross-section each time. Why does a coin look thin when you hold it sideways?',
    tip: 'A shadow shows only the 2D outline of the cross-section facing the light. Flat puppet face-on = wide shadow. Same puppet edge-on = thin line. Challenge question: "Would a ball ever disappear this way?" No — a sphere always shows a circle no matter how you rotate it.',
  },
]

const g12Steps = sharedSteps

const g34Steps = sharedSteps

const resultFields = {
  a:               { label: 'Missions 1+2 score (0–20)', key: 'missions12Score' },
  b:               { label: 'Mission 3 + Bonus (0–20)',  key: 'missions3bScore' },
  c:               { label: 'Total score (0–40)',         key: 'totalScore'     },
  unit:            'points',
  leaderboard:     'more',
  showLeaderboard: true,
}

const builds = [
  {
    gradeBand: 'g1-2',
    weekNumber: 8,
    title: 'Shadow Theater',
    tagline: 'Build a tissue-paper screen and shadow puppets — then complete 3 light science missions!',
    resultFields,
    steps: g12Steps,
  },
  {
    gradeBand: 'g3-4',
    weekNumber: 8,
    title: 'Shadow Theater',
    tagline: 'Engineer a shadow theater and use optics to complete 3 missions: scaling, transmission, and rotation!',
    resultFields,
    steps: g34Steps,
  },
]

async function run() {
  for (const build of builds) {
    const stepsWithImages = build.steps.map((step, i) => ({
      ...step,
      image: `/images/build/shadow-theater/step-${String(i + 1).padStart(2, '0')}.svg`,
    }))

    const metadata = {
      tagline:      build.tagline,
      resultFields: build.resultFields,
      steps:        stepsWithImages,
    }

    const items = await sql`
      SELECT ci.id, ci.title
      FROM content_items ci
      JOIN curriculum_content cc ON cc.content_item_id = ci.id
      JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
      JOIN curriculum c ON c.id = cd.curriculum_id
      WHERE ci.subject = 'build'
        AND ci.grade_band = ${build.gradeBand}
        AND c.week_number = ${build.weekNumber}
        AND c.grade_band  = ${build.gradeBand}
      ORDER BY ci.created_at DESC
    `

    if (items.length === 0) {
      console.warn(`⚠  No build content item for ${build.gradeBand} W8 — run seed-w8.mjs first`)
      continue
    }

    for (const item of items) {
      await sql`
        UPDATE content_items
        SET title    = ${build.title},
            metadata = ${JSON.stringify(metadata)}::jsonb,
            step_count = ${stepsWithImages.length}
        WHERE id = ${item.id}
      `
      console.log(`✅ ${build.gradeBand} W8: "${build.title}" — ${stepsWithImages.length} steps`)
    }
  }

  await sql.end()
  console.log('\n✅ Shadow Theater seeded for W8 (G1-2 + G3-4).')
  console.log('   Add SVGs to: public/images/build/shadow-theater/step-01.svg … step-06.svg')
}

run().catch(e => { console.error(e); process.exit(1) })
