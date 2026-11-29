/**
 * patch-speakup-w6.mjs
 * Seeds Week 6 SpeakUp content for both G1-2 and G3-4.
 *
 * G1-2 W6 — "The Three Things" (Mind pillar)
 *   Prompt: Tell us about your favourite day ever! What happened?
 *   90-sec speech: Hook → Thing 1 → Thing 2 → Thing 3 → Big Finish
 *
 * G3-4 W6 — "The Body: Three Points" (Mind pillar — PIE)
 *   Prompt: Build all three body paragraphs using PIE on last week's thesis.
 *   90-sec body delivery: 3 × PIE + transitions
 *
 * Run: node scripts/patch-speakup-w6.mjs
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

// ── G1-2 Week 6 — The Three Things ──────────────────────────────────────────
const g12W6 = {
  title: 'SpeakUp! Week 6 — The Three Things',
  pillar: 'Mind',
  weekWord: 'Structure',
  weekWordDef: 'the plan or shape of your speech — like a skeleton that holds everything up',
  tip: 'Three things is the magic number. Not two, not five — THREE. Our brains love threes!',
  tipIcon: '🚂',
  objectives: [
    'Students understand the G1-2 speech shape: Hook → 3 Things → Big Finish',
    'Students label their speeches using the Three-Part Train',
    'Students feel the difference between a structured speech and a ramble',
  ],
  improvGame: {
    name: 'Story Train',
    description: 'Build a story one sentence at a time — each person adds exactly ONE car to the train!',
    instructions: [
      'Teacher starts: "Once there was a dragon who loved pizza." (Engine 🚂)',
      'Next student adds one sentence. Next adds another. Keep going around the circle.',
      'Rule: your sentence must connect to the previous one.',
      'After 6–8 sentences, teacher says "Big Finish!" — next student must end the story.',
      'Debrief: did the story feel organised? Where did it go off the rails?',
    ],
  },
  prompt: 'Tell us about your favourite day ever! What happened?',
  timeLimit: 90,
  structure: [
    '🎣 Hook',
    '🚂 Thing 1 — what happened first',
    '🚃 Thing 2 — what happened next',
    '🚃 Thing 3 — the best part',
    '🏁 Big Finish ("That\'s why this was my favourite day!")',
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🎭', title: 'Transition Train',
      steps: [
        { time: '0:00', action: '"Today is MIND pillar — we\'re building the SKELETON of a speech." Hold up the Three-Part Train card. "See this train? Hook is the engine. Things 1, 2, 3 are the cars in the middle. Big Finish is the caboose. A speech without structure is a train with no tracks — it just crashes." Lay it out simply. Don\'t over-explain.' },
        { time: '1:30', action: 'Run Transition Train: practice moving between points using linking words. You start: "My first point is... I love the beach because the waves are huge." Point to next student: "My SECOND point is... you can find amazing shells." Next: "My THIRD point is... and the best part is the food trucks." "Notice the words I used: first, second, third. Those are transition words — they tell the audience where they are in the speech." Do 2-3 rounds with different silly topics.' },
        { time: '5:30', action: 'Write on board the Transition Words: FIRST... SECOND... THIRD... and the link words: ALSO... ANOTHER REASON... FINALLY... "Pick one set or the other. They all work. The key is: use SOMETHING between each point so the audience can follow." Students repeat the three transition options aloud together.' },
        { time: '7:30', action: '"Sketch 5 boxes right now: H / 1 / 2 / 3 / F. Write one word in each box for today\'s speech — your favourite day. Go." Give 90 seconds.' },
      ],
    },
    {
      startMin: 8, endMin: 52, label: 'MAIN ACTIVITY', emoji: '🎤', title: 'Favourite Day Speeches',
      steps: [
        { time: '8:00', action: 'Write STRUCTURE on the board. "Word of the Day: STRUCTURE — the plan or shape of your speech. A speech with no structure is like a story that just stops. Nobody knows if you\'re done." Draw the train on the board: Hook (engine) → Thing 1 → Thing 2 → Thing 3 → Big Finish (caboose). "Your job today: fill all 5 cars."' },
        { time: '9:30', action: 'Model a full speech yourself using the train. Say your hook first (question type: "What\'s the best day you\'ve ever had — not a birthday, not a holiday, a regular day that turned into something amazing?"). Then: Thing 1 (what happened first), Thing 2 (what happened next), Thing 3 (the best moment). Big Finish ("That\'s why [day] will always be my favourite"). Point to the train card as you hit each car. Then ask: "How many cars did I fill?" Class counts on fingers.' },
        { time: '12:00', action: '"You have 2 minutes to finish your 5-box plan. One keyword per box. If you can\'t think of Thing 3, think of the best single moment of your favourite day — that\'s your Thing 3." Walk around and check every student\'s plan. Nudge students who only have 2 things to add a third — even a tiny detail counts.' },
        { time: '14:00', action: 'Speeches begin. While each student speaks, the class silently holds up fingers: 1 when Thing 1 is delivered, 2 for Thing 2, 3 for Thing 3. This keeps the audience actively listening AND gives the speaker real-time feedback that the structure is landing. After the speech: "How many cars did they fill? Did we get all 5?"' },
        { time: '16:00', action: 'After each speech: ONE feedback comment about structure only. "Did they use transition words between points? Did I know when Thing 1 ended and Thing 2 began?" Model the feedback language: "I noticed you said \'also\' between each point — that made it easy to follow." Keep moving — pace is about 2 min per student.' },
      ],
    },
    {
      startMin: 52, endMin: 60, label: 'WRAP-UP', emoji: '🌟', title: 'Train Check',
      steps: [
        { time: '52:00', action: '"What are the 5 parts of today\'s speech?" Point to 5 students one by one: Hook / Thing 1 / Thing 2 / Thing 3 / Big Finish. Then say them together as a class. "That is the shape of a G1-2 speech from now on. Every single speech has these 5 parts."' },
        { time: '54:00', action: 'Star of the Day: the student with the clearest structure — the one where you always knew which car they were in. Ask them to say their 3 Things again (just the 3 point summaries). "That\'s structure in action."' },
        { time: '56:00', action: '"Next week: THE BIG FINISH — how to end your speech so powerfully that people think about it after you\'re done. Right now you know the engine and the middle cars. Next week we build the caboose."' },
        { time: '57:30', action: 'Closing ritual: say the full structure together ("Hook — Thing 1 — Thing 2 — Thing 3 — Big Finish!") in rhythm, then: "I AM A SPEAKER!"' },
      ],
    },
  ],
  pictureCards: [
    { name: 'Three-Part Train', emoji: '🚂', use: 'Keep visible all session — point to each car as speakers deliver their speech parts' },
    { name: 'Speech Skeleton', emoji: '🦴', use: 'Use as a planning template during 2-min prep time' },
  ],
}

// ── G3-4 Week 6 — The Body: Three Points (PIE) ──────────────────────────────
const g34W6 = {
  title: 'SpeakUp! Week 6 — The Body: Three Points',
  pillar: 'Mind',
  weekWord: 'Evidence',
  weekWordDef: 'the specific facts, stories, or examples that prove your point is true',
  tip: 'Making a point without evidence is just an opinion. Evidence is what turns your opinion into an argument.',
  tipIcon: '📊',
  objectives: [
    'Students build 3 full body paragraphs using PIE: Point, Illustrate, Explain',
    'Students distinguish making a point from illustrating it',
    'Students use transition language to connect paragraphs',
  ],
  improvGame: {
    name: 'PIE Relay',
    description: 'Three students build one PIE argument together — one does the Point, one Illustrates, one Explains!',
    instructions: [
      'Topic: "School uniforms reduce distraction."',
      'Student A: POINT — "Uniforms mean students don\'t spend mental energy on clothing choices."',
      'Student B: ILLUSTRATE — "At Lincoln Middle School after uniforms were introduced, peer-pressure incidents dropped by 40%."',
      'Student C: EXPLAIN — "This shows that when appearance is neutralised, students redirect attention to learning — which directly proves uniforms reduce distraction."',
      'Do 3 rounds with different topics and students. After each: "Which part felt hardest? Why?"',
    ],
  },
  prompt: 'Using Your Point from last week, build all three body paragraphs using PIE.',
  timeLimit: 90,
  structure: [
    '📌 Point 1 → Illustrate → Explain + transition out',
    '📌 Point 2 → Illustrate → Explain + transition out',
    '📌 Point 3 → Illustrate → Explain',
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🎭', title: 'PIE Relay',
      steps: [
        { time: '0:00', action: '"MIND pillar. Last week you built your introduction. Today you fill in the body — the part that actually PROVES your thesis." Write PIE on the board: Point / Illustrate / Explain.' },
        { time: '1:30', action: 'Run PIE Relay with 3 different topics. Three students per round — one for each PIE component. After each: check — did the Explain sentence connect back to the thesis?' },
        { time: '6:00', action: 'Review transition language. Write on the board (leave visible all session): "Let me begin with my first argument... / Building on that... / Most importantly... / Having looked at all three, it is clear that..."' },
        { time: '7:30', action: 'Students take out their Your Point from last week. "Today you\'re building THREE paragraphs on that foundation."' },
      ],
    },
    {
      startMin: 8, endMin: 52, label: 'MAIN ACTIVITY', emoji: '🎤', title: 'Body Builder Workshop',
      steps: [
        { time: '8:00', action: 'Write EVIDENCE on the board. "Word of the Day: EVIDENCE — the specific facts, stories, or examples that prove your point is true. Making a claim without evidence is an opinion. Evidence makes it an argument." Types: statistics, quotes, personal stories, examples.' },
        { time: '9:30', action: 'Model building all 3 PIE paragraphs on one topic from scratch. Point to the structure as you go. Show how each EXPLAIN sentence connects back to Your Point: "This matters because — and this is the key — it directly proves that [thesis]."' },
        { time: '13:00', action: 'Prep: 5 minutes. Students outline all 3 PIE paragraphs — P, I, E for each. Walk around. If a student\'s three Point sentences are too similar, prompt: "Are these truly three different arguments, or three ways of saying the same thing?"' },
        { time: '18:00', action: 'Workshop format: students deliver their 3-point body only (no intro or conclusion). After each: partner checks (1) Three distinct points? (2) Illustration specific, not general? (3) Explain closes the loop?' },
        { time: '22:00', action: 'Teacher feedback focus: the EXPLAIN sentence. This is where most students are weakest. "Your Explain should say \'this shows that [Your Point].\' Don\'t leave it implied."' },
      ],
    },
    {
      startMin: 52, endMin: 60, label: 'WRAP-UP', emoji: '🌟', title: 'PIE Check',
      steps: [
        { time: '52:00', action: '"Without notes — what does PIE stand for?" (Point / Illustrate / Explain.) "What is the EXPLAIN sentence\'s one job?" (Connect the illustration back to Your Point.)' },
        { time: '55:00', action: 'Star of the Day: the student whose EXPLAIN sentences most clearly connected each point to their overall thesis.' },
        { time: '57:00', action: '"Next week: THE CONCLUSION — the four-part ending that echoes your introduction and leaves a lasting impression."' },
        { time: '58:30', action: 'Closing ritual.' },
      ],
    },
  ],
  pictureCards: [
    { name: 'PIE Card', emoji: '🥧', use: 'Keep visible all session — P=claim, I=evidence, E=so what? Use after each speaker to reconstruct' },
    { name: 'Hook Types Card', emoji: '🎣', use: 'Illustration types reference: story / stat / quote / example' },
  ],
}

// ── DB update ─────────────────────────────────────────────────────────────────
async function run() {
  for (const [gradeBand, content] of [['g1-2', g12W6], ['g3-4', g34W6]]) {
    const [item] = await sql`
      SELECT ci.id, ci.metadata
      FROM content_items ci
      JOIN curriculum_content cc ON cc.content_item_id = ci.id
      JOIN curriculum_days cd    ON cd.id = cc.curriculum_day_id
      JOIN curriculum c          ON c.id  = cd.curriculum_id
      WHERE ci.subject    = 'public_speaking'
        AND ci.grade_band = ${gradeBand}
        AND c.week_number = 6
        AND c.grade_band  = ${gradeBand}
      ORDER BY ci.created_at DESC
      LIMIT 1
    `

    if (!item) {
      console.error(`❌ No ${gradeBand} W6 public_speaking content item found — has seed-speakup.mjs been run?`)
      continue
    }

    const updatedMeta = { ...item.metadata, ...content }

    await sql`
      UPDATE content_items
      SET metadata = ${updatedMeta}
      WHERE id = ${item.id}
    `

    console.log(`✓ Seeded ${gradeBand} W6: "${content.title}"`)
  }

  await sql.end()
  console.log('\n✅ Done — W6 speaking content live for both grades.')
}

run().catch(e => { console.error(e); process.exit(1) })
