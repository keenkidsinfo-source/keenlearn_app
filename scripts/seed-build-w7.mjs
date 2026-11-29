/**
 * seed-build-w7.mjs
 * Seeds Week 7 build content — The Science of Spider Webs (same for G1-2 and G3-4)
 *
 * Science concept: Structural engineering, tensile strength, web geometry
 * Main idea: Spider webs are engineered structures — shape and spacing matter more than density.
 *
 * Run: node scripts/seed-build-w7.mjs
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    const k = t.slice(0, i).trim()
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const steps = [
  {
    emoji: '🕷️',
    title: 'Get Your Materials',
    text: 'Each team of 2 gets: 4 straws (paper or plastic), tape, about 4 feet of string, and scissors if needed. Read the challenge before you start building: you will be placing 10 wood chips or kidney beans on your web and lifting it — so your web needs to hold weight!',
    tip: 'Set up one station per team before class. Cut string into ~4-foot lengths in advance. Have extra string ready — teams can ask for more. Paper straws are easier to tape; plastic straws give a sturdier frame.',
  },
  {
    emoji: '🔲',
    title: 'Step 1: Build the Frame',
    text: 'Tape the corners of your 4 straws together to make a frame. You can choose any shape: square, triangle (use 3 straws), or rhombus (diamond). Press the tape down firmly at each corner so the frame holds its shape. This is the outer structure your web will stretch across.',
    tip: 'Encourage kids to try different shapes — a square is easiest, a triangle is the strongest shape in engineering. Ask: "Why do you think bridges use triangles?" (triangles distribute force evenly and don\'t collapse like squares can.)',
  },
  {
    emoji: '🕸️',
    title: 'Step 2: Weave Your Web',
    text: 'Tape or tie one end of the string to your frame. Now weave your web: wrap, interlace, go over and under. Try to cover the middle of the frame with your web. Important rules: do NOT make it too wide-open (beans will fall through) but also do NOT make it too dense — we\'re building a web, not knitting a sweater! Ask for more string if you need it.',
    tip: 'Demonstrate the difference between "too sparse" (5 lines with huge gaps) and "too dense" (packed like fabric). The sweet spot is a web where strings criss-cross without blocking each other completely. Encourage interlacing (over-under) rather than just spiraling.',
  },
  {
    emoji: '🫘',
    title: 'Step 3: Load and Lift',
    text: 'Place 10 wood chips or kidney beans on your web — spread them out, don\'t pile them up. Then, with your partner, carefully lift the frame. Hold it level! Count how many beans stay on. Write down your score: "We kept ___ out of 10 beans." If some fell, notice WHERE the gaps were — that tells you what to fix.',
    tip: 'Have teams count and record before they start improving. Ask: "Where did the beans fall from?" This is the engineering feedback loop — observe → identify the weak point → improve. Walk around and prompt: "Which part of your web is too open?"',
  },
  {
    emoji: '🔬',
    title: 'Step 4: The Science — Why Webs Are So Strong',
    text: 'Spider silk is one of the strongest materials in nature — stronger than steel by weight! A real spider web works because: (1) The spiral threads are stretchy and absorb energy. (2) The radial threads (spokes) spread the force outward. (3) If one part breaks, the rest of the web holds. Your web works the same way — interlacing distributes the weight across many strings instead of one.',
    tip: 'G3-4 extension: "Spider webs use two types of silk — dry dragline silk for the spokes (strong, not sticky) and wet capture silk for the spiral (sticky and stretchy). Only the spiral threads catch prey." Real-world connections: suspension bridges use radial cable patterns; bulletproof vests use woven fibers to spread impact.',
  },
  {
    emoji: '🏆',
    title: 'Final Challenge: Keep All 10!',
    text: 'Now improve your web until it can hold all 10 beans when lifted. Look at where the gaps are and add more string there. Test → improve → test again. Once your web holds all 10, try the bonus: can it hold 15? Which team in the class kept the most beans? What made the winning web different?',
    tip: 'G3-4 extension: "Why do you think the shape of the frame mattered? What would happen if the frame was a circle instead of a square?" Main takeaway: "Structure and spacing — not thickness or density — are what make a web strong."',
  },
]

const builds = ['g1-2', 'g3-4'].map(gradeBand => ({
  gradeBand,
  weekNumber: 7,
  title: 'Spider Web Challenge',
  tagline: 'Build a string spider web on a straw frame — then test how many beans it can hold when lifted!',
  resultFields: {
    a:               { label: 'Beans held (first try)',   key: 'beansFirst'                    },
    b:               { label: 'Beans held (best try)',    key: 'beansBest'                     },
    c:               { label: 'Held all 10 beans',        key: 'heldAll10', type: 'boolean'    },
    unit:            'beans',
    leaderboard:     'more',
    showLeaderboard: true,
  },
  steps,
}))

async function run() {
  console.log('\n── Build content items in DB (Week 7) ──')
  const existing = await sql`
    SELECT ci.id, ci.title, ci.grade_band, c.week_number,
           EXISTS (SELECT 1 FROM classroom_curriculum ccl WHERE ccl.curriculum_id = c.id) as is_assigned
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE ci.subject = 'build' AND c.week_number = 7
    ORDER BY ci.grade_band, ci.created_at DESC
  `
  if (existing.length === 0) {
    console.log('  No build content items for Week 7 yet — run seed-w7.mjs first')
  } else {
    for (const r of existing) {
      console.log(`  ${r.grade_band} W7 | ${r.is_assigned ? '✅ ASSIGNED' : '  orphan  '} | "${r.title}"`)
    }
  }

  for (const build of builds) {
    const stepsWithImages = build.steps.map((step, i) => ({
      ...step,
      image: `/images/build/spider-web/step-${String(i + 1).padStart(2, '0')}.svg`,
    }))

    const metadata = {
      tagline:      build.tagline,
      resultFields: build.resultFields,
      steps:        stepsWithImages,
    }
    const stepCount = stepsWithImages.length

    const items = await sql`
      SELECT ci.id, ci.title, ci.created_at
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
      console.warn(`⚠  No build content item found for ${build.gradeBand} W7 — run seed-w7.mjs first`)
      continue
    }

    for (const item of items) {
      await sql`
        UPDATE content_items
        SET title = ${build.title}, metadata = ${metadata}, step_count = ${stepCount}
        WHERE id = ${item.id}
      `
      console.log(`✅ ${build.gradeBand} W7: "${build.title}" — ${stepCount} steps (was: "${item.title}")`)
    }
  }

  await sql.end()
  console.log('\n✅ Done! Spider Web Challenge seeded for W7 (G1-2 + G3-4).')
  console.log('   Next: add SVG images to public/images/build/spider-web/step-01.svg … step-06.svg')
}

run().catch(e => { console.error(e); process.exit(1) })
