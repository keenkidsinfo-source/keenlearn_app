/**
 * seed-build-w6.mjs
 * Seeds Week 6 build content — Skeleton Strength (same for G1-2 and G3-4)
 *
 * Science concept: Structures, forces, strength, engineering design
 * Main idea: The shape of a structure affects how much force it can handle.
 *
 * Run: node scripts/seed-build-w6.mjs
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
    emoji: '📦',
    title: 'Get Your Materials',
    text: 'Check you have everything before you start: 2 sheets of paper, up to 4 straws, tape (as much as needed), scissors, and a ruler. Rules: bone must be at least 20 cm long, hold weight for 10 seconds, and NO solid balls or piles of material. Use SHAPE to get strong — not more material!',
    tip: 'Take a moment to gather all materials before starting the paper test. Having everything ready saves time during the build!',
  },
  {
    emoji: '📄',
    title: 'Paper Test — Try It Yourself!',
    text: 'Test A: Lay one sheet of paper flat across two book stacks. Stack pennies/marbles on the centre — count how many before it bends. Test B: Roll the other sheet into a tight tube, tape the seam, and balance it across the same two books. Stack pennies/marbles again. Record both results. Which won? Same paper. Same amount. Different SHAPE = different strength!',
    tip: 'Students record their penny/marble counts for both tests. The tube will win every time — this sets up their design thinking for the build ahead.',
  },
  {
    emoji: '🏗️',
    title: 'Your Challenge — Engineer a Monster Bone!',
    text: 'You are engineers designing a bone for a monster! Rules: (1) Use only 2 sheets of paper. (2) Use up to 4 straws. (3) Tape is allowed. (4) Bone must be at least 20 cm long. (5) Must hold weight for 10 seconds. (6) No solid balls or piles of material. The goal: hold as many pennies/marbles as possible using SHAPE, not more material.',
    tip: 'Tell students: "The key isn\'t making it bigger — it\'s figuring out how to make the shape STRONGER."',
  },
  {
    emoji: '💡',
    title: '4 Design Ideas to Consider',
    text: 'Show students these four options before they build: (1) FLAT — easy but bends easily under load. (2) FOLDED/ACCORDION \/\/\/\/ — ridges resist bending, much stronger. (3) TUBE ◯ — roll paper tightly, hollow cylinder resists bending best. (4) TRIANGULAR SUPPORTS △△△ — triangles distribute forces through the structure. Students can combine ideas — e.g. straws inside a tube.',
    tip: 'Real bones use ALL of these: hollow tube outer shell + spongy interior + microscopic triangular lattice inside. Nature is an amazing engineer!',
  },
  {
    emoji: '🔨',
    title: 'Build It!',
    text: 'Pick a design and build. Tips: For TUBE — roll paper tightly around a straw, tape the seam, remove the straw. For ACCORDION — make even folds, tighter folds = more ridges = stronger. Use remaining straws as internal supports or side frames. Measure your bone — must be 20 cm minimum before testing.',
    tip: 'Give students ~15 minutes to build. Encourage them to try one thing, test it quickly, then improve. Real engineering is iterative!',
  },
  {
    emoji: '🏆',
    title: 'Test with Pennies/Marbles + Record Results',
    text: 'Place your bone across two equal stacks of books. Set a small book flat on top of the bone — this gives a stable surface for stacking pennies/marbles. Add pennies/marbles one at a time to the centre of the book. Count how many it holds for 10 seconds. Record on the class chart: your name, design type used (Flat / Folded / Tube / Triangle / Combo), and count. Discuss: Which design held the most? How did changing shape change strength?',
    tip: 'The small book keeps pennies/marbles from toppling or rolling off uneven bone shapes like tubes or accordion folds. Science words to review: FORCE · LOAD · COMPRESSION · STRUCTURE · ENGINEERING DESIGN.',
  },
]

// Same content for both grade bands
const builds = ['g1-2', 'g3-4'].map(gradeBand => ({
  gradeBand,
  weekNumber: 6,
  title: 'Skeleton Strength',
  tagline: 'Engineer a bone for a monster — stronger shape beats more material every time!',
  resultFields: {
    a:               { label: '≥ 20 cm long',              key: 'meetsLength',       type: 'boolean' },
    b:               { label: 'Pennies/marbles carried',            key: 'weightCarried'                     },
    c:               { label: 'Pennies/marbles after modifications', key: 'weightAfterMods'                  },
    unit:            'pennies/marbles',
    leaderboard:     'more',
    showLeaderboard: true,
  },
  steps,
}))

async function run() {
  console.log('\n── Build content items in DB (Week 6) ──')
  const existing = await sql`
    SELECT ci.id, ci.title, ci.grade_band, c.week_number,
           EXISTS (SELECT 1 FROM classroom_curriculum ccl WHERE ccl.curriculum_id = c.id) as is_assigned
    FROM content_items ci
    JOIN curriculum_content cc ON cc.content_item_id = ci.id
    JOIN curriculum_days cd ON cd.id = cc.curriculum_day_id
    JOIN curriculum c ON c.id = cd.curriculum_id
    WHERE ci.subject = 'build' AND c.week_number = 6
    ORDER BY ci.grade_band, ci.created_at DESC
  `
  if (existing.length === 0) {
    console.log('  No build content items for Week 6 yet — will update via seed-w6 rows.')
  } else {
    for (const r of existing) {
      console.log(`  ${r.grade_band} W6 | ${r.is_assigned ? '✅ ASSIGNED' : '  orphan  '} | "${r.title}"`)
    }
  }

  for (const build of builds) {
    const stepsWithImages = build.steps.map((step, i) => ({
      ...step,
      image: `/images/build/skeleton-strength/step-${String(i + 1).padStart(2, '0')}.svg`,
    }))

    const metadata = {
      tagline:      build.tagline,
      resultFields: build.resultFields,
      steps:        stepsWithImages,
    }
    const stepCount = stepsWithImages.length

    // Find assigned build content item for this week + grade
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
      console.warn(`⚠  No build content item found for ${build.gradeBand} W6 — run seed-w6.mjs first`)
      continue
    }

    for (const item of items) {
      await sql`
        UPDATE content_items
        SET title = ${build.title}, metadata = ${metadata}, step_count = ${stepCount}
        WHERE id = ${item.id}
      `
      console.log(`✅ ${build.gradeBand} W6: "${build.title}" — ${stepCount} steps (was: "${item.title}")`)
    }
  }

  await sql.end()
  console.log('\n✅ Done! Skeleton Strength seeded for W6 (G1-2 + G3-4).')
}

run().catch(e => { console.error(e); process.exit(1) })
