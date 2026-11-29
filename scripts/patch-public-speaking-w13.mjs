/**
 * patch-public-speaking-w13.mjs
 * W13 Public Speaking — Impromptu / Picture Topics
 * Nov 18, 2026
 *
 * G1-2: Heavy on improv games — low pressure, high energy, lots of laughs
 * G3-4: Impromptu speaking with picture prompts + structured 1-minute response
 *
 * Run: node scripts/patch-public-speaking-w13.mjs
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import postgres from 'postgres'

try {
  const lines = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8').split('\n')
  for (const line of lines) {
    const t = line.trim(); if (!t || t.startsWith('#')) continue
    const i = t.indexOf('='); if (i === -1) continue
    const k = t.slice(0, i).trim(); const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

const rows = await sql`
  SELECT c.grade_band, ci.id as content_item_id, ci.title
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.week_number = 12
    AND cd.subject = 'public_speaking'
  ORDER BY c.grade_band, cc.order_index
`

if (rows.length === 0) {
  console.error('❌ No W12 public_speaking content items found.')
  await sql.end()
  process.exit(1)
}

console.log('Found W13 public speaking items:')
for (const r of rows) console.log(`  ${r.grade_band}: ${r.content_item_id} — "${r.title}"`)

const g12Row = rows.find(r => r.grade_band === 'g1-2')
const g34Row = rows.find(r => r.grade_band === 'g3-4')

if (!g12Row || !g34Row) {
  console.error('❌ Missing one or both grade bands.')
  await sql.end()
  process.exit(1)
}

const G12_ID = g12Row.content_item_id
const G34_ID = g34Row.content_item_id

// ── G1-2: Improv Games Day ────────────────────────────────────────────────────
const g12Meta = {
  pillar: 'Mind',
  objectives: [
    'Students speak on the spot without freezing — just go, say something, keep going',
    'Students experience that talking about anything for 30 seconds is totally possible and fun',
    'Students laugh together and cheer each other on — the whole session is a game',
  ],
  weekWord: 'Impromptu',
  weekWordDef: 'speaking right now, on the spot, with no time to prepare — just go!',
  timeLimit: 30,
  tip: 'Today is a PLAY day. The goal is not perfect speeches — it\'s getting every single student to open their mouth and say something in front of the group without dread. Celebrate every attempt. If a student freezes, the class does a 3-second countdown together: "3… 2… 1… GO!" and whatever comes out first is perfect. Keep the energy like a game show — loud, fast, funny.',
  tipIcon: '🎲',
  improvGame: {
    name: '🖼️ What\'s In The Picture?',
    description: 'Teacher shows a funny/interesting picture. Student gets 5 seconds to look at it, then speaks about it for 30 seconds — anything goes: describe it, make up a story, ask questions about it, say why it\'s weird. No wrong answers.',
    instructions: [
      'Show a picture on screen or printed card — animals doing silly things, wild landscapes, funny situations, interesting objects.',
      'Give the student 5 seconds to look. Then: "GO!" They talk for 30 seconds — describe, invent, wonder aloud, anything.',
      'Class cheers at the end. No feedback, no critique — pure celebration.',
      'Rotate fast. Every student gets at least one picture.',
    ],
  },
  games: [
    {
      name: '🖼️ What\'s In The Picture?',
      duration: '10 min',
      instructions: [
        'Show a funny/interesting picture. Student gets 5 seconds to look, then talks for 30 seconds — describe it, make up a story, say why it\'s the strangest thing they\'ve ever seen.',
        'No wrong answers. Class counts down "3-2-1" if someone freezes, then cheers whatever comes out.',
        'Rotate through everyone quickly. Keep energy like a game show.',
      ],
    },
    {
      name: '🎲 Random Topic Spinner',
      duration: '8 min',
      instructions: [
        'Teacher calls out a random topic: "pizza toppings," "the worst superpower," "if dogs could drive," "why Mondays should be illegal."',
        'Point to a student — they talk for 20 seconds. Any direction, any opinion, any story. Just keep going.',
        'When time is up, class snaps their fingers if it was good. Next student, new topic.',
        'Topics that always work: worst food ever, funniest animal, something weird that happened at home, an invention you wish existed.',
      ],
    },
    {
      name: '🔗 Yes, And…',
      duration: '7 min',
      instructions: [
        'Two students stand up. Student A says one sentence starting a story: "I woke up this morning and there was a giraffe in my kitchen."',
        'Student B must start with "Yes, and…" and add to the story. Then A responds with "Yes, and…" and adds more. Back and forth for 30 seconds.',
        'Rule: you can NEVER say no, never correct the other person, always accept what they said and build on it.',
        'After 30 seconds, freeze — class votes on the most unexpected thing that happened in the story.',
        'Swap pairs every round. This game has zero failure mode — whatever they say is correct.',
      ],
    },
    {
      name: '🤥 Two Truths and a Lie',
      duration: '8 min',
      instructions: [
        'Each student says three things about themselves — two are true, one is made up. Class votes on which one is the lie.',
        'Rule: the lie has to be BELIEVABLE — no "I have 400 dogs." Make it something that could be true.',
        'After the vote, student reveals the lie. If nobody guessed it, they win. If everyone guessed it, they try again next round.',
        'The twist for public speaking: the student must say all three in full sentences with a straight face and confident voice — no giggling, no hints.',
      ],
    },
    {
      name: '🌀 Sentence Starters',
      duration: '5 min (wrap-up)',
      instructions: [
        'Go around the circle fast. Teacher gives a sentence starter, each student finishes it immediately — no pausing to think.',
        'Starters: "The weirdest thing I ever ate was…" / "If I had a robot it would…" / "The best day ever would be…" / "My superpower would be…" / "School would be better if…"',
        'Speed is the point — whatever comes out first is the answer. No editing allowed.',
      ],
    },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 10, label: 'GAME 1', emoji: '🖼️',
      title: 'What\'s In The Picture?',
      steps: [
        { time: '0', action: '"Today is an improv day. No notes, no prep, no wrong answers. We\'re going to play 4 games and you are going to talk — a LOT. First game: What\'s In The Picture?" Show first image.' },
        { time: '1', action: 'Point to first student: "5 seconds to look — GO!" Class counts: 5-4-3-2-1. Student talks for 30 seconds. If they freeze, whole class does the countdown together and they restart.' },
        { time: '3', action: 'Rotate fast — aim for every student to get one picture. Keep it moving: show image, countdown, talk, cheer, next person.' },
      ],
    },
    {
      startMin: 10, endMin: 18, label: 'GAME 2', emoji: '🎲',
      title: 'Random Topic Spinner',
      steps: [
        { time: '10', action: '"Game 2 — Random Topics. I call a topic, I point to you, you talk for 20 seconds. Any direction. Any opinion. Just don\'t stop." First topic: "the worst superpower you could have." Point immediately.' },
        { time: '11', action: 'Rapid rotation — new topic every 20 seconds. Topics: worst food ever, funniest animal, an invention you wish existed, if dogs could drive, why Mondays should be banned, your weirdest dream.' },
        { time: '17', action: 'Class snaps fingers for their favourite answer. No ranking — just celebrating the wildest ones.' },
      ],
    },
    {
      startMin: 18, endMin: 25, label: 'GAME 3', emoji: '🔗',
      title: 'Yes, And…',
      steps: [
        { time: '18', action: '"Game 3 — Yes, And. Two people, one story, 30 seconds. Rule: you MUST start every sentence with \'Yes, and…\' You can NEVER say no." Demo with a student: "I woke up and there was a giraffe in my kitchen." — "Yes, AND it was wearing my hat." — "Yes, AND it had eaten all my cereal." Class gets it immediately.' },
        { time: '20', action: 'Run 3–4 pairs. After each one: "What was the most unexpected thing that happened?" Class shouts answers. Pure chaos and laughter — that\'s the goal.' },
      ],
    },
    {
      startMin: 25, endMin: 33, label: 'GAME 4', emoji: '🤥',
      title: 'Two Truths and a Lie',
      steps: [
        { time: '25', action: '"Game 4 — Two Truths and a Lie. You say three things about yourself. Two are true. One is a lie. Class votes which one is the lie. The secret: say all three with the SAME confident voice — no giggling, no hints. Ready? Watch me." Model with your own three.' },
        { time: '27', action: 'Rotate students. After each one, class votes by raising hands for 1, 2, or 3. Student reveals the lie. If nobody guessed it: "You win — you fooled us all." That\'s the goal.' },
        { time: '31', action: 'Push the public speaking angle: "Notice how the best liars used a strong, calm voice for all three? That\'s the same voice you use when you give a speech — confident no matter what."' },
      ],
    },
    {
      startMin: 33, endMin: 40, label: 'WRAP-UP', emoji: '🌀',
      title: 'Sentence Starters',
      steps: [
        { time: '33', action: '"Last game — Sentence Starters. Around the circle, fast. I give you the start, you finish it instantly — whatever comes to your brain first. Ready?" Go around the full circle.' },
        { time: '35', action: 'Starters: "The weirdest thing I ever ate was…" / "If I had a robot it would…" / "My superpower would be…" / "School would be better if…" / "The best day ever would be…"' },
        { time: '38', action: '"Here\'s the secret: you just spoke in front of the whole class — FIVE TIMES — without preparing anything. That\'s what impromptu means. You can do it. You just proved it."' },
      ],
    },
  ],
  prompt: 'You\'re an improv speaker now — no prep, no notes, just go. Pick a picture and talk about it for 30 seconds. Anything goes!',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 13 — Improv Games Day' WHERE id = ${G12_ID}`
console.log('✅ G1-2 updated')

// ── G3-4: Picture Topics + Impromptu Structure ────────────────────────────────
const g34Meta = {
  pillar: 'Mind',
  objectives: [
    'Students deliver a structured 60-second impromptu response using PREP (Point, Reason, Example, Point)',
    'Students experience that the panic of "I don\'t know what to say" disappears with one simple framework',
    'Students have fun with picture topics and random prompts while building a real skill',
  ],
  weekWord: 'Impromptu',
  weekWordDef: 'speaking on the spot with no preparation — the skill that matters most in real life',
  timeLimit: 60,
  tip: 'The PREP framework is the secret weapon here — Point, Reason, Example, Point. It takes a student from "I have no idea what to say for 60 seconds" to "I have a structure." Model it yourself on a ridiculous topic first (pizza toppings, worst superpower) so they see it works on anything. Keep W13 fun and game-like — they\'ve been building technical skills for 12 weeks and they need a session that feels like play.',
  tipIcon: '🎲',
  improvGame: {
    name: '🖼️ Picture Topics',
    description: 'Students draw a picture card (animal, place, object, situation) and have 10 seconds to decide their angle. Then 60 seconds impromptu using PREP: make a point about the picture, give a reason, give an example or story, restate the point.',
    instructions: [
      'Shuffle picture cards face-down. Student draws one — 10 seconds to decide: "What\'s my POINT about this picture?"',
      'Timer starts. Student speaks for 60 seconds using PREP.',
      'Class identifies after: did they hit all 4 parts? Where was the strongest moment?',
    ],
  },
  games: [
    {
      name: '🖼️ Picture Topics (PREP Framework)',
      duration: '15 min',
      instructions: [
        'Student draws a picture card — animal doing something unexpected, a weird place, an unusual object.',
        '10 seconds to decide their angle. Then 60 seconds: Point (one opinion about the picture), Reason (why you think that), Example (a story or detail), Point again (wrap it up).',
        'Class feedback: "What was their Point? Did you hear the Reason? Where was the Example?"',
      ],
    },
    {
      name: '🎲 Random Topic Roulette',
      duration: '10 min',
      instructions: [
        'Teacher calls a topic — the more ridiculous the better: "Why homework should be replaced with naps," "The case for a school with no walls," "Why dogs are better than cats (or vice versa)."',
        'Student has 5 seconds, then 60 seconds using PREP. No choosing sides — whatever they say first, they defend.',
        'Class rates: did they convince you? Thumbs up/thumbs down.',
      ],
    },
    {
      name: '🔗 Yes, And… (G3-4 version)',
      duration: '8 min',
      instructions: [
        'Two students co-create a speech. Student A makes a point. Student B responds "Yes, and…" adding a reason or example. A adds more. Back and forth for 60 seconds.',
        'The constraint: you must each speak in complete sentences and build on what the previous person said — no tangents.',
        'After: class identifies the strongest point that emerged. Did it feel like a real argument by the end?',
      ],
    },
    {
      name: '⏱️ 30-Second Lightning Round',
      duration: '7 min',
      instructions: [
        'Half the time, half the pressure. Topic is called, student talks for 30 seconds — only Point + Example, no full PREP structure.',
        'Speed is the point: topic announced, GO. No freezing allowed — the first word out of your mouth starts the clock.',
        'Go around the whole room once. Pure volume and momentum.',
      ],
    },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'INTRO', emoji: '🎯',
      title: 'The PREP Framework',
      steps: [
        { time: '0', action: '"Today is improv day — no notes, no prep time, just you and a topic. But I\'m going to give you one secret weapon that makes this easy." Write on board: PREP — Point · Reason · Example · Point.' },
        { time: '1', action: '"Watch me use it on something ridiculous." Pick up an eraser. "POINT: This eraser is the most important object in education. REASON: Because making mistakes is how you learn — and you need something to erase them. EXAMPLE: Last week I wrote the wrong answer on the board in front of 30 people. This eraser saved my life. POINT: Never underestimate the eraser." Total time: 25 seconds. "That\'s PREP. Any topic. Anywhere. Let\'s practice."' },
        { time: '4', action: 'Quick whole-class practice: teacher gives a topic ("morning vs. night — which is better?"). Students think for 10 seconds, then ONE student tries PREP live. Class identifies the four parts as they hear them. One more student, same topic, different angle.' },
      ],
    },
    {
      startMin: 8, endMin: 23, label: 'GAME 1', emoji: '🖼️',
      title: 'Picture Topics',
      steps: [
        { time: '8', action: 'Shuffle picture cards face-down. Student draws one — 10 seconds to decide their Point. Timer starts: 60 seconds, PREP structure.' },
        { time: '10', action: 'After each student: class identifies "Point? Reason? Example? Point?" Quick show of hands for each — did you hear it? 60 seconds of feedback max, then next student.' },
        { time: '20', action: 'After 3–4 students: "Notice that the PREP structure works on ANYTHING — a photo of a penguin, a picture of a messy desk, a weird landscape. That\'s what makes it powerful. Same structure, any topic."' },
      ],
    },
    {
      startMin: 23, endMin: 33, label: 'GAME 2', emoji: '🎲',
      title: 'Random Topic Roulette',
      steps: [
        { time: '23', action: '"Game 2 — I give you a ridiculous topic, you have 5 seconds, then 60 seconds of PREP. The rule: whatever side of the argument comes out of your mouth first — you defend it. No switching." First topic: "Homework should be replaced with naps."' },
        { time: '25', action: 'Rapid rotation — 3–4 students, different topics. Keep topics fun: school with no walls, dogs vs. cats, pineapple on pizza, four-day school week. After each: thumbs up/down — were you convinced?' },
      ],
    },
    {
      startMin: 33, endMin: 41, label: 'GAME 3', emoji: '🔗',
      title: 'Yes, And…',
      steps: [
        { time: '33', action: '"Game 3 — co-built speech. Two people, one argument, 60 seconds. Student A makes a point. Student B: \'Yes, and…\' — adds a reason or example. Keep building. Complete sentences only." Demo with a volunteer.' },
        { time: '35', action: 'Run 2–3 pairs. After each: "What was the best point that emerged? Did it feel like a real argument by the end?" Celebrate collaborative thinking.' },
      ],
    },
    {
      startMin: 41, endMin: 45, label: 'WRAP-UP', emoji: '⚡',
      title: '30-Second Lightning Round',
      steps: [
        { time: '41', action: '"Final round — lightning. 30 seconds each, just Point + Example, no full PREP. Topic called, name called, GO." Go around the whole room once at speed.' },
        { time: '43', action: '"What you just did — picking a topic on the spot, organizing a thought, saying it out loud — that\'s the skill that matters most in job interviews, in class, in life. You\'ve been practicing it for the last 45 minutes without even realising it."' },
      ],
    },
  ],
  structure: [
    'P — Point: state your opinion or main idea in one sentence',
    'R — Reason: why do you think that?',
    'E — Example: a story, detail, or evidence that proves it',
    'P — Point again: restate your main idea to close strong',
  ],
  prompt: 'Draw a picture card. 10 seconds to find your Point. Then 60 seconds — PREP. Go.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 13 — Impromptu / Picture Topics' WHERE id = ${G34_ID}`
console.log('✅ G3-4 updated')

// ── Verify ────────────────────────────────────────────────────────────────────
for (const [label, id] of [['G1-2', G12_ID], ['G3-4', G34_ID]]) {
  const [row] = await sql`SELECT title, metadata FROM content_items WHERE id = ${id}`
  const m = row.metadata
  console.log(`\n${label}: ${row.title}`)
  console.log(`  weekWord: ${m.weekWord} | timeLimit: ${m.timeLimit}s`)
  console.log(`  games: ${m.games?.length ?? 0} | sessionPlan: ${m.sessionPlan?.length ?? 0}`)
}

await sql.end()
console.log('\n🎲 Done! W13 Improv / Picture Topics is live.')
