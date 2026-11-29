/**
 * patch-speakup-w7.mjs
 *
 * Attaches W7 public-speaking sessions to the existing enrichment curriculum
 * for Week 7 (the one that already has coding/build/science days).
 *
 * Why a separate script instead of re-running seed-speakup.mjs?
 * ─ seed-speakup.mjs looks up curricula by week_start_date using WEEK_STARTS[8]
 *   = '2026-10-12', but seed-w7.mjs may have seeded W7 with a different start
 *   date (derived from W6 + 7 days). If those dates differ, seed-speakup.mjs
 *   creates a NEW speaking-only curriculum at Oct 12 — and the dashboard then
 *   shows that speaking-only week (no coding link!) because its date is more
 *   recent than the real enrichment week.
 *
 * This script:
 *   1. Finds the W7 enrichment curriculum by week_number = 7 (not by date).
 *   2. Checks whether seed-speakup.mjs created a conflicting speaking-only
 *      curriculum (week_number = 107) assigned to the same classroom — if so,
 *      removes the classroom_curriculum row so the dashboard no longer picks it.
 *   3. Upserts a public_speaking curriculum_day onto the real W7 curriculum.
 *   4. Upserts the content_item with the full session plan.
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

// ── G1-2 W7 Session ───────────────────────────────────────────────────────────
const G12_W7 = {
  title: 'SpeakUp! Week 7 — The Big Finish!',
  pillar: 'Mind',
  weekWord: 'Conclusion',
  weekWordDef: 'the final part of your speech — the last thing your audience remembers',
  tip: 'End with energy. The last thing you say is the thing they remember. Make it COUNT!',
  tipIcon: '🏁',
  objectives: [
    'Students understand the 3 parts of a G1-2 conclusion: echo hook, restate the topic, lasting impression',
    'Students avoid weak endings ("that\'s all", "the end", trailing off")',
    'Students practise delivering their final line with maximum impact',
  ],
  improvGame: {
    name: 'Stuck Landing',
    description: 'Students practise ending on their feet — hands down, chin up, hold the silence!',
    instructions: [
      'Students take turns saying one sentence ending a speech (any topic).',
      'Rule: after the last word, FREEZE. Hands at sides. Count to 3 silently.',
      'No fidgeting. No "um that\'s all." Just land it and own the silence.',
      'Audience claps only after the speaker unfreezes.',
      'Try 2-3 rounds each until the landing feels powerful.',
    ],
  },
  prompt: 'If you could add one new subject to school, what would it be?',
  timeLimit: 90,
  structure: [
    '🎣 Hook',
    '📌 Your new subject ("I would add...")',
    '💡 Why we need it ("We need it because...")',
    '🌍 How it would help ("Students would...")',
    '🏁 BIG FINISH: echo your hook + one lasting thought',
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🎭', title: 'Best Ending Ever',
      steps: [
        { time: '0:00', action: '"MIND pillar. Today: the last piece — THE BIG FINISH. And I\'m going to show you why it matters in 20 seconds." Give an example speech — any topic. End it by trailing off: "...and that\'s why I like dogs. Um. Yeah. That\'s all." Pause. "How did that feel?" (Awkward, like something\'s missing, anticlimactic.) "Now watch." Give the same speech but end with: "So next time you see a dog, remember — they\'re not just pets. They might be the most loyal thing in your life. Thank you." Pause. "What was different?"' },
        { time: '2:00', action: 'Run Best Ending Ever. Give students two endings for the same speech and ask which one feels MORE finished: Weak: "And that\'s all I have to say about dogs." vs. Strong: "So remember — they\'re not just pets. They\'re the best secret-keepers in the world. Thank you." Do 2-3 pairs. Each time ask: "What made the second one better?" List the answers on the board.' },
        { time: '5:00', action: 'Show the 3 steps of a Strong Ending on the board: (1) ECHO THE HOOK — say something that reminds people how you started. (2) REMIND YOUR POINTS — "So remember, I told you about..." (3) LASTING IMPRESSION — one sentence the audience will carry with them. "Notice: \'thank you\' is a sign-off, not a conclusion. The conclusion comes FIRST, then thank you."' },
        { time: '7:00', action: '"Write your Big Finish sentence for today\'s speech NOW — before prep time. Just the final line. One powerful sentence." Give 90 seconds. Walk around — help students who write "and that\'s all" replace it with something real.' },
      ],
    },
    {
      startMin: 8, endMin: 52, label: 'MAIN ACTIVITY', emoji: '🎤', title: 'New Subject Speeches',
      steps: [
        { time: '8:00', action: 'Write CONCLUSION on the board. "Word of the Day: CONCLUSION — the final part of your speech. The LAST thing you say is the thing they remember. Weak endings waste great speeches. Strong endings make people think." Point to the 3-step conclusion on board: Echo Hook → Remind Points → Lasting Impression.' },
        { time: '9:30', action: 'Model a full speech yourself about a new school subject you\'d add. Use all 5 parts (hook → 3 things → big finish), but when you reach the ending, deliver it three ways: (1) Weak — trail off, "and yeah, that\'s my idea." (2) Medium — "So those are my three reasons." (3) Strong — echo your hook + one lasting sentence. Ask the class to rate each 1-5 with their fingers. The contrast is what they\'ll remember.' },
        { time: '13:00', action: '"You already wrote your Big Finish sentence. Now build the rest of your speech around it: hook, 3 things, and that final line." Give 2 minutes to fill in their 5-box plan. Walk around — check that every student\'s speech has a real ending written, not just "the end."' },
        { time: '15:00', action: 'Speeches begin. Tell the audience: "Your ONE job while each person speaks is to listen for the landing. After each speech, hold up 1-5 fingers: how strong was the ending?" Speaker finishes. Class holds up fingers silently, 3 seconds. Then move on.' },
        { time: '16:30', action: 'After each speech, ONE comment about the ending specifically. Was there an echo of the hook? Was there a lasting thought? Avoid "that was great" — push for: "I noticed you brought back the opening question at the end — that made it feel complete." Keep pace at ~2 min per student.' },
      ],
    },
    {
      startMin: 52, endMin: 60, label: 'WRAP-UP', emoji: '🌟', title: 'Ending Wall',
      steps: [
        { time: '52:00', action: 'Ending Wall. Ask 4-5 volunteers to read ONLY their final line aloud — nothing else. Just the last sentence. Class rates the impact. "Which line will you still be thinking about when you leave today?" Write the best one on the board. "That\'s what a conclusion does."' },
        { time: '54:00', action: 'Star of the Day: best Big Finish — the student whose final sentence had the most impact. Read it aloud again. Be specific: "This line worked because it echoed the opening AND left us with something to think about."' },
        { time: '56:00', action: '"Next week: A WHOLE SPEECH — all 5 parts together for the first time. Hook → Thing 1 → Thing 2 → Thing 3 → Big Finish. You now know every piece. Next week you put them all in one speech."' },
        { time: '57:30', action: 'Closing ritual — but with a twist. Ask each student to deliver the send-off line ("I AM A SPEAKER!") as their own Big Finish: with a pause, with energy, and a freeze. Make it feel like an ending.' },
      ],
    },
  ],
  pictureCards: [
    { name: 'Three-Part Train', emoji: '🚂', use: 'Point to caboose (Big Finish car) — "the ending is as important as the engine"' },
    { name: 'Conclusion Checklist', emoji: '🏁', use: '3-box card: Echo Hook ✓ / Restate Topic ✓ / Lasting Impression ✓' },
  ],
}

// ── G3-4 W7 Session ───────────────────────────────────────────────────────────
const G34_W7 = {
  title: 'SpeakUp! Week 7 — The Conclusion',
  pillar: 'Mind',
  weekWord: 'Resolution',
  weekWordDef: 'the feeling that everything has come together and the journey is complete',
  tip: 'Weak endings waste great speeches. Your last line is the last thing they remember — make it unforgettable.',
  tipIcon: '🏁',
  objectives: [
    'Students master the 4-part conclusion: echo hook / restate point / remind plan / lasting impression',
    'Students practise ending with authority — no trailing off, no "um, yeah, that\'s it"',
    'Students critique weak vs. strong conclusions using specific criteria',
  ],
  improvGame: {
    name: 'Three Endings',
    description: 'Three conclusions for the same speech — class ranks them and explains why!',
    instructions: [
      '"In conclusion, I have discussed three points. Thank you." — Rank 3.',
      '"So those were my arguments about recycling." — Rank 2.',
      '"The choice is simple: keep watching plastic pile up, or demand mandatory recycling today. The ocean cannot wait — and neither can we." — Rank 1.',
      '"What does the strongest one do that the others don\'t?"',
      'Students identify: echoes the topic, creates urgency, ends with a challenge — no filler.',
    ],
  },
  prompt: 'Write and deliver a conclusion for a speech you\'ve given this semester. Make it unforgettable.',
  timeLimit: 90,
  structure: [
    '🔄 Echo the Hook — return to your opening. Close the loop.',
    '📌 Restate Your Point — rephrase it, do not repeat word for word.',
    '📋 Remind Your Plan — "We have seen that [P1], [P2], and [P3]."',
    '💥 Lasting Impression — a challenge, question, vision, or call to action.',
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🎭', title: 'Three Endings',
      steps: [
        { time: '0:00', action: '"MIND pillar. The last thing you say is the thing they remember. Treat it accordingly."' },
        { time: '1:30', action: 'Three Endings: read all 3 aloud, students rank them (fingers 1-3). Discuss: what does Rank 1 do? Common answers: creates urgency, echoes the topic, ends on a challenge, no filler.' },
        { time: '5:30', action: 'Write the 4-part conclusion formula: ECHO HOOK / RESTATE POINT / REMIND PLAN / LASTING IMPRESSION. Common mistakes: "In conclusion" is overused — try "So where does this leave us?"; never introduce new evidence; "Thank you" comes after the lasting impression, not instead of it.' },
        { time: '7:30', action: 'Students write their conclusion\'s last line first. "What\'s the one sentence you want them to carry home?"' },
      ],
    },
    {
      startMin: 8, endMin: 52, label: 'MAIN ACTIVITY', emoji: '🎤', title: 'Conclusion Workshop',
      steps: [
        { time: '8:00', action: 'Word of Day: RESOLUTION. "A conclusion is not just an ending — it is a resolution. The audience should feel everything has come together."' },
        { time: '9:30', action: 'Model: deliver 3 different conclusions for the same speech — weak, medium, strong. Class rates each 1-5. "What specific thing moved it from 3 to 5?"' },
        { time: '13:00', action: 'Students draft their 4-part conclusion. Partners check: (1) Does it echo the hook? (2) Is the Point restated (not repeated word-for-word)? (3) Does it feel FINISHED?' },
        { time: '17:00', action: 'Conclusions delivered — only the conclusion, no full speech. Audience rates how "finished" it feels 1-5. Push for: "What exactly made it feel finished or unfinished?"' },
      ],
    },
    {
      startMin: 52, endMin: 60, label: 'WRAP-UP', emoji: '🌟', title: 'Last Line Hall of Fame',
      steps: [
        { time: '52:00', action: 'Class votes: the best single last line of the session. Winner delivers it again — slowly, with maximum conviction.' },
        { time: '54:30', action: 'Deconstruct the winning line: which of the 4 conclusion elements does it use most powerfully? What makes it stick?' },
        { time: '56:30', action: '"Next week: FULL FORMAL SPEECH — Hook, Your Point, Your Plan, three PIE paragraphs, and your conclusion. Everything in one speech for the first time."' },
        { time: '58:00', action: 'Closing ritual.' },
      ],
    },
  ],
  pictureCards: [
    { name: 'Conclusion Formula Card', emoji: '🏁', use: '4-part formula: Echo Hook / Restate Point / Remind Plan / Lasting Impression — reference during workshop' },
    { name: 'Three-Part Train', emoji: '🚂', use: 'Point to the caboose — the conclusion ties the whole train together' },
  ],
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function run() {
  const classrooms = await sql`
    SELECT id, name, grade_band, access_code
    FROM classrooms WHERE access_code IN ('KEEN01','KEEN02')
  `
  const clG12 = classrooms.find(c => c.grade_band === 'g1-2')
  const clG34 = classrooms.find(c => c.grade_band === 'g3-4')
  console.log('Classrooms:', classrooms.map(c => `${c.access_code} (${c.grade_band})`).join(', '))

  for (const [s, classroom] of [[G12_W7, clG12], [G34_W7, clG34]]) {
    if (!classroom) { console.warn(`⚠  No classroom for ${s.title}`); continue }
    const gb = classroom.grade_band

    // ── Step 1: Find the real W7 enrichment curriculum ────────────────────────
    // Match by week_number = 7 and grade_band — avoids any date ambiguity.
    const [enrichRow] = await sql`
      SELECT c.id AS cur_id, cc.week_start_date
      FROM curriculum c
      JOIN classroom_curriculum cc ON cc.curriculum_id = c.id
      WHERE cc.classroom_id = ${classroom.id}
        AND c.week_number = 7
        AND c.grade_band = ${gb}
      LIMIT 1
    `
    if (!enrichRow) {
      console.warn(`⚠  No W7 enrichment curriculum found for ${gb} — run seed-w7.mjs first`)
      continue
    }
    const curId = enrichRow.cur_id
    // Normalize to YYYY-MM-DD string regardless of whether postgres returns a Date object or string
    const w7DateRaw = enrichRow.week_start_date
    const w7Date = w7DateRaw instanceof Date
      ? w7DateRaw.toISOString().slice(0, 10)
      : String(w7DateRaw).slice(0, 10)
    console.log(`\n${gb}: W7 enrichment curriculum ${curId} at ${w7Date}`)

    // ── Step 2: Remove any spurious speaking-only curriculum at a DIFFERENT date ──
    // seed-speakup.mjs uses WEEK_STARTS[8]='2026-10-12'. If that differs from
    // w7Date, it would have created week_number=107 at that date, stealing the
    // dashboard slot (dashboard picks most-recent week_start_date).
    const spuriousRows = await sql`
      SELECT cc.curriculum_id, cc.week_start_date, c.week_number
      FROM classroom_curriculum cc
      JOIN curriculum c ON c.id = cc.curriculum_id
      WHERE cc.classroom_id = ${classroom.id}
        AND c.week_number >= 100 AND c.week_number < 200
        AND cc.week_start_date != ${w7Date}
      ORDER BY cc.week_start_date DESC
    `
    for (const row of spuriousRows) {
      console.log(`  ⚠  Found speaking-only curriculum (w${row.week_number}) at ${row.week_start_date} — removing classroom_curriculum row`)
      await sql`
        DELETE FROM classroom_curriculum
        WHERE classroom_id = ${classroom.id} AND week_start_date = ${row.week_start_date}
          AND curriculum_id = ${row.curriculum_id}
      `
      // Clean up orphaned curriculum row if nothing else references it
      const [still] = await sql`SELECT 1 FROM classroom_curriculum WHERE curriculum_id = ${row.curriculum_id} LIMIT 1`
      if (!still) {
        // Must delete in FK order: curriculum_content → content_items → curriculum_days → curriculum
        const days = await sql`SELECT id FROM curriculum_days WHERE curriculum_id = ${row.curriculum_id}`
        for (const d of days) {
          const ccs = await sql`SELECT content_item_id FROM curriculum_content WHERE curriculum_day_id = ${d.id}`
          // Delete curriculum_content rows first (references both curriculum_days and content_items)
          await sql`DELETE FROM curriculum_content WHERE curriculum_day_id = ${d.id}`
          // Now safe to delete the content_items
          for (const cc2 of ccs) {
            await sql`DELETE FROM content_items WHERE id = ${cc2.content_item_id}`
          }
          await sql`DELETE FROM curriculum_days WHERE id = ${d.id}`
        }
        await sql`DELETE FROM curriculum WHERE id = ${row.curriculum_id}`
        console.log(`  ✓ Deleted orphaned speaking-only curriculum ${row.curriculum_id}`)
      }
    }

    // ── Step 3: Upsert public_speaking day on the real W7 curriculum ──────────
    const [existingDay] = await sql`
      SELECT id FROM curriculum_days
      WHERE curriculum_id = ${curId} AND subject = 'public_speaking'
    `
    let dayId = existingDay?.id
    if (!dayId) {
      const [day] = await sql`
        INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
        VALUES (${curId}, 3, 'public_speaking', ${s.title})
        RETURNING id
      `
      dayId = day.id
      console.log(`  ✓ Created public_speaking day ${dayId}`)
    } else {
      await sql`UPDATE curriculum_days SET theme = ${s.title} WHERE id = ${dayId}`
      console.log(`  ✓ Updated existing public_speaking day ${dayId}`)
    }

    // ── Step 4: Upsert content_item ───────────────────────────────────────────
    const meta = {
      pillar: s.pillar, objectives: s.objectives,
      weekWord: s.weekWord, weekWordDef: s.weekWordDef,
      tip: s.tip, tipIcon: s.tipIcon,
      improvGame: s.improvGame,
      prompt: s.prompt, timeLimit: s.timeLimit, structure: s.structure,
      sessionPlan: s.sessionPlan,
      pictureCards: s.pictureCards,
    }
    const [existingItem] = await sql`
      SELECT ci.id FROM curriculum_content cc2
      JOIN content_items ci ON ci.id = cc2.content_item_id
      WHERE cc2.curriculum_day_id = ${dayId}
    `
    let itemId = existingItem?.id
    if (!itemId) {
      const [item] = await sql`
        INSERT INTO content_items (subject, type, title, description, grade_band, duration_mins, step_count, metadata)
        VALUES ('public_speaking', 'illustrated-steps', ${s.title}, ${s.pillar + ' pillar — SpeakUp'}, ${gb}, 60, 3, ${sql.json(meta)})
        RETURNING id
      `
      itemId = item.id
      await sql`INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index) VALUES (${dayId}, ${itemId}, 0)`
      console.log(`  ✓ Created content_item ${itemId}`)
    } else {
      await sql`UPDATE content_items SET title = ${s.title}, metadata = ${sql.json(meta)} WHERE id = ${itemId}`
      console.log(`  ✓ Updated content_item ${itemId}`)
    }

    console.log(`  ✅ ${gb} W7: "${s.title}" attached to curriculum ${curId} (${w7Date})`)
  }

  // ── Summary: show what the dashboard will see for each classroom ───────────
  console.log('\n── Dashboard check (most-recent week per classroom) ──')
  const today = new Date().toISOString().slice(0, 10)
  for (const classroom of [clG12, clG34]) {
    if (!classroom) continue
    const [top] = await sql`
      SELECT c.week_number, cc.week_start_date,
             array_agg(cd.subject ORDER BY cd.subject) AS subjects
      FROM classroom_curriculum cc
      JOIN curriculum c ON c.id = cc.curriculum_id
      LEFT JOIN curriculum_days cd ON cd.curriculum_id = c.id
      WHERE cc.classroom_id = ${classroom.id} AND cc.week_start_date <= ${today}
      GROUP BY c.week_number, cc.week_start_date
      ORDER BY cc.week_start_date DESC
      LIMIT 1
    `
    if (top) {
      console.log(`  ${classroom.grade_band}: W${top.week_number} (${top.week_start_date}) — subjects: ${top.subjects.join(', ')}`)
    }
  }

  await sql.end()
  console.log('\n✅ Done! Run: vercel --prod')
}

run().catch(e => { console.error(e); process.exit(1) })
