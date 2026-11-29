/**
 * patch-public-speaking-w10.mjs
 * W10 Public Speaking — The Funny Speech (G1-2) / The Humorous Speech (G3-4)
 * Finds W10 content item IDs dynamically and patches both grade bands.
 *
 * Run: node scripts/patch-public-speaking-w10.mjs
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

// ── Find W10 public_speaking content items ────────────────────────────────────
const rows = await sql`
  SELECT c.grade_band, ci.id as content_item_id, ci.title
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.week_number = 10
    AND cd.subject = 'public_speaking'
  ORDER BY c.grade_band, cc.order_index
`

if (rows.length === 0) {
  console.error('❌ No W10 public_speaking content items found. Has W10 been seeded?')
  await sql.end()
  process.exit(1)
}

console.log('Found W10 public speaking items:')
for (const r of rows) console.log(`  ${r.grade_band}: ${r.content_item_id} — "${r.title}"`)

const g12Row = rows.find(r => r.grade_band === 'g1-2')
const g34Row = rows.find(r => r.grade_band === 'g3-4')

if (!g12Row || !g34Row) {
  console.error('❌ Missing one or both grade bands. Check your DB seed.')
  await sql.end()
  process.exit(1)
}

const G12_ID = g12Row.content_item_id
const G34_ID = g34Row.content_item_id

// ── G1-2: Make 'Em Laugh! ────────────────────────────────────────────────────
const g12Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand that comedy is a skill you can learn — surprise, exaggeration, and the Rule of 3',
    'Students tell a 1-minute funny story using at least one exaggeration and one pause',
    'Students experience that laughing WITH someone (not AT them) is what makes an audience love a speaker',
  ],
  weekWord: 'Exaggerate',
  weekWordDef: 'to make something sound bigger, funnier, or more dramatic than it really is — on PURPOSE, to make people laugh',
  timeLimit: 60,
  tip: 'Comedy is about confidence and surprise. The biggest mistake young speakers make is rushing through the funny part — push them to slow down and let the audience catch up. The Pause is the most powerful tool they will use today. Model it yourself: say something funny, then wait silently for 3 full seconds. The room will explode.',
  tipIcon: '😂',
  improvGame: {
    name: '🚀 The Exaggeration Machine',
    description: 'Students take a totally boring sentence and pass it around the circle, each person making it MORE exaggerated than the last. Zero prep, zero materials, maximum energy. By the end, "I had cereal for breakfast" has become "I ate 400 bowls of cereal, three school buses, and the principal\'s hat while doing a backflip." Kids learn exaggeration as a tool — not an accident — and they can\'t stop laughing long enough to be nervous.',
    instructions: [
      'Sit or stand in a circle. Teacher starts with the most boring possible statement: "This morning… I woke up. And then… I put on my shoes."',
      'Point to the first student: "Make it MORE exaggerated — same story, but BIGGER." They repeat the story with one or two things exaggerated. ("This morning I woke up and put on FIFTY shoes.")',
      'Next student: even MORE exaggerated. Each person must top the person before. ("This morning I woke up and put on fifty shoes — and they were ALL on the wrong feet — and I was 100 feet tall.")',
      'No repeating what the previous person said — you must ADD to it. If you get stuck, you have 5 seconds and then you shout "EXAGGERATE!" and the next person saves you.',
      'Keep going until it\'s completely ridiculous (usually 6-8 students). Then start fresh with a new boring sentence: "I saw a dog." — repeat the whole chain.',
      'Bridge to the lesson: "What you just did is exactly what comedians do. They take a real thing that happened — and make it BIGGER. That\'s the first technique we\'re learning today."',
    ],
  },
  pictureCards: [
    { name: 'Comedic Techniques Card', emoji: '🎭', use: 'Show when introducing the three techniques — keep it visible all session for reference' },
    { name: 'Pause Power Card', emoji: '🤫', use: 'Hold this up silently when a student rushes through the funny part — no words needed, they\'ll get it' },
    { name: 'Rule of 3 Card', emoji: '3️⃣', use: 'Flash when students are building their story — helps them spot where to add a third item for the punchline' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🚀',
      title: 'The Exaggeration Machine',
      steps: [
        { time: '0', action: 'Get everyone in a circle or facing front. No chairs, no desks if possible — energy is everything. "We are going to take the most boring sentence in the world and turn it into something ridiculous. I\'ll show you."' },
        { time: '1', action: 'Teacher delivers the starter with maximum deadpan: "This morning… I woke up. …And then… I put on my shoes." Long pause. Stare at the class. "Your turn — make it BIGGER."' },
        { time: '2', action: 'Point to the first student. They repeat and exaggerate. Keep the energy fast — if someone freezes after 5 seconds, start a countdown: 5-4-3-2-EXAGGERATE! The class shouts it and saves them. Never let the energy drop.' },
        { time: '5', action: 'After the first chain crashes into absurdity, celebrate: "YES. That\'s comedy." New starter: "I saw a dog." Let a new chain build. If time allows, one more: "My lunch was a sandwich." Each chain gets more ridiculous than the last.' },
        { time: '7', action: '"Here\'s the magic: everything you just said was an EXAGGERATION. That\'s one of the secret tools comedians use. Today you\'re going to use it in YOUR funny speech. Let\'s learn all three tools."' },
      ],
    },
    {
      startMin: 8, endMin: 20, label: 'MINI LESSON', emoji: '🎭',
      title: 'The 3 Comedy Tricks',
      steps: [
        { time: '8', action: 'Show The 3 Comedy Tricks Card. "Three tricks. That\'s all it takes to make people laugh. Trick 1: EXAGGERATION — you already know this one."' },
        { time: '9', action: '"Trick 2: THE RULE OF 3. Comedy comes in threes. Not twos, not fours — THREES. Listen to this: I had a terrible day. I forgot my lunch. I tripped on the stairs. …And then I sat in gum." — pause. "See? The first two set it up. The THIRD one is the funny one. It has to be unexpected."' },
        { time: '11', action: 'Practice Rule of 3 together: teacher gives a setup ("At recess today…"), students help fill in three things — the class chooses which third ending is funniest. Do two rounds. Keep it fast and playful.' },
        { time: '13', action: '"Trick 3: THE PAUSE." Demonstrate WITHOUT explaining — say something funny, then stop. Wait. 3 full seconds of silence while staring at the class. The room will laugh or squirm. Then: "THAT is the pause. The silence after the funny part is WHERE the laugh happens. If you rush past it, you kill the joke."' },
        { time: '15', action: '"Your funny story today needs ONE exaggeration, ONE rule of 3 OR one pause. That\'s it. 60 seconds. Here\'s your prompt." Read prompt aloud. "Think of your funniest real-life fail or disaster — small or big. 3 minutes to plan."' },
        { time: '17', action: 'Students plan silently — a few words on paper or in their heads. Teacher circulates: "What\'s your exaggeration? Where are you going to pause?" Flash Rule of 3 Examples Card at students who are stuck.' },
      ],
    },
    {
      startMin: 20, endMin: 40, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'The Funny Story (1 minute)',
      steps: [
        { time: '20', action: '"Rules for the audience: NO laughing out of politeness — only laugh if something is actually funny. Genuine laughs only. Speakers — if the room laughs, WAIT. Hold the pause. Let them catch up. That\'s a gift, not a problem."' },
        { time: '21', action: 'First student up. Teacher holds up The Pause Card silently if they rush. Run the 60-second timer. After: class identifies the FUNNIEST moment — point to it. What made it funny — surprise? Exaggeration? The Pause?' },
        { time: '23', action: 'Keep rotation fast — 90 seconds total per student (60 story + 30 audience response). Celebrate any moment where the room genuinely laughed.' },
        { time: '38', action: 'If time left: "One student — go again. Try adding THE PAUSE after your funniest line and see what happens." Let the class feel the difference between rushing and pausing.' },
      ],
    },
    {
      startMin: 40, endMin: 45, label: 'WRAP-UP', emoji: '⭐',
      title: 'The Funniest Moment Award + The Pause-Off',
      steps: [
        { time: '40', action: 'Class votes: which speech had the best exaggeration? Which had the best pause? Read the winning lines back in your best comedy delivery.' },
        { time: '42', action: '"Here\'s the secret: funny speakers aren\'t luckier than you. They\'re BRAVER. They set up the joke, they pause, and they trust that the laugh will come. That bravery is what you practiced today."' },
        { time: '43', action: 'Speed-round Pause-Off: teacher says one slightly funny sentence, points to 3 students — who can hold the pause the longest AFTER the punchline? Class judges. Wild applause for the longest pause.' },
      ],
    },
  ],
  structure: [
    'Opening — Start with what actually happened (the real, true thing)',
    'Exaggeration — Make ONE part bigger, more dramatic, or more ridiculous than it was',
    'Rule of 3 — Build in a list of three things, make the third one unexpected',
    'The Pause — After your funniest line, stop. Wait. Let the laugh come.',
    'Ending — Bring it back to real life: what actually happened, what you learned, or just the punchline',
  ],
  prompt: 'Tell a 1-minute funny story about a real "epic fail" — something that went hilariously wrong. Use at least ONE exaggeration and ONE pause.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 10 — The Funny Speech' WHERE id = ${G12_ID}`
console.log('✅ G1-2 updated')

// ── G3-4: The Humorous Speech ─────────────────────────────────────────────────
const g34Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand and apply four comedy techniques: Rule of 3, The Pause, The Callback, and self-deprecation',
    'Students deliver a 90-second humorous speech with at least one Rule of 3, one pause, and one exaggeration',
    'Students understand that the best comedy comes from real, relatable moments — not trying to be "funny"',
  ],
  weekWord: 'Punchline',
  weekWordDef: 'the last line of a joke or funny story — the unexpected twist that makes it land',
  timeLimit: 90,
  tip: 'The biggest mistake G3-4 students make with humor is ANNOUNCING that they\'re going to be funny ("OK here\'s the funny part…"). Push them to let the technique do the work — set it up, trust the Rule of 3 or the Callback, and then pause. Also watch for self-deprecation that becomes self-criticism — it should sound confident, like they\'re in on the joke, not embarrassed. Model this yourself: tell your own story with The Callback built in so they hear what it sounds like.',
  tipIcon: '😂',
  improvGame: {
    name: '🎪 Worst Possible Advice',
    description: 'Teacher describes a mundane problem. Students compete to give the most absurdly terrible advice — delivered in the most confident, deadpan, helpful-sounding voice possible. This game teaches comic timing, the power of confidence in delivery, and the comedy principle that unexpected = funny. It also quietly builds the skill they\'ll need for self-deprecation: speaking about something embarrassing with zero shame, like it\'s completely normal.',
    instructions: [
      'Teacher describes a situation: "My shoe came untied during my big presentation. What should I do?"',
      'Students raise hands to give advice — but it must be the WORST possible advice, delivered as if it\'s completely reasonable and helpful. No sarcasm voice, no giggling. Deadpan only. Example: "Have you tried never wearing shoes again? Shoes are honestly overrated and I think you\'ll be happier without them."',
      'Go through 3–4 responses per situation. Class rates them on the Confidence-o-meter (1-5 fingers) — the most confident delivery wins, not the most extreme advice.',
      'New situations: "My dog ate my homework." / "I accidentally called my teacher Mom in front of the whole class." / "I sneezed so hard my hat flew off during a speech."',
      'After each round, point out the technique: "Notice how [student] paused before the last word? That\'s not an accident — that\'s where the punchline landed. The pause IS the delivery."',
      'Bridge to lesson: "The funniest advice you gave was not the craziest thing — it was the most confidently delivered. Comedy is 90% delivery. Today we\'re going to learn FOUR specific tools to make your delivery land every time."',
    ],
  },
  pictureCards: [
    { name: 'Comedy Toolkit Card', emoji: '🧰', use: 'Show at the start of the mini lesson — keep visible throughout the session' },
    { name: 'The Callback Card', emoji: '🔄', use: 'Flash when introducing The Callback — helps students spot where to plant and retrieve a joke' },
    { name: 'Pause Power Card', emoji: '⏸️', use: 'Hold up after a student\'s punchline if they rushed it — tap it silently to signal: hold the pause' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🎪',
      title: 'Worst Possible Advice',
      steps: [
        { time: '0', action: '"I need your help. I have a problem, and I need advice. But here\'s the rule: your advice must be absolutely terrible. HOWEVER — you must deliver it like it is the most brilliant, helpful, obviously correct advice in human history. Deadpan. Serious. No giggling."' },
        { time: '1', action: 'First situation: "My shoe came untied during my big presentation in front of 200 people. What should I do?" Take 4 responses. After each one, give a brief "Confidence-o-meter" score with your fingers — the audience rates delivery, not the idea.' },
        { time: '3', action: 'New situation: "I accidentally called my teacher \'Mom\' in front of the whole class and then tried to cover it up by calling everyone else \'Mom\' too." — pause for effect before taking answers. 3-4 responses, same scoring.' },
        { time: '5', action: 'Third situation: "I sneezed so hard my hat flew off during my speech and landed on the principal\'s head. I had 45 more seconds left to go." — again 3-4 responses. Watch for and celebrate any student who lands a natural pause before their punchline.' },
        { time: '7', action: '"The best advice you gave was not the WEIRDEST advice. It was the most CONFIDENTLY delivered. Notice how [student] paused right before the last word? That pause is what we\'re studying today. It has a name. Let\'s go."' },
      ],
    },
    {
      startMin: 8, endMin: 23, label: 'MINI LESSON', emoji: '🧰',
      title: 'The Comedian\'s Toolkit: 4 Techniques',
      steps: [
        { time: '8', action: 'Show The Comedian\'s Toolkit Card. "Four tools. Use any two in your speech today and you will get a genuine laugh. Here they are."' },
        { time: '9', action: '"TOOL 1: RULE OF 3. Comedy comes in threes — always. First two set the pattern, the third breaks it." Write on board: "I forgot my lunch. I forgot my homework. I forgot my own NAME." Read it aloud with a slight pause before "name." "The third one is the punchline. It must be unexpected."' },
        { time: '11', action: '"TOOL 2: EXAGGERATION. Make one detail bigger than life. Not \'I tripped\' — \'I didn\'t just trip, I somehow tripped UP the stairs while standing still, fell into a table, and knocked over three chairs that weren\'t near me.\' The more specific the exaggeration, the funnier."' },
        { time: '12', action: '"TOOL 3: THE PAUSE." — stop. Say nothing. 3 full seconds of complete silence while staring at the class. Then continue: "That was The Pause. It lives AFTER the punchline. Not before. Never before. After. The silence is where the laugh happens. Rush it and you kill it."' },
        { time: '14', action: '"TOOL 4: THE CALLBACK." Show Callback Trigger Card. "Plant a joke early. Then bring it back unexpectedly at the end. Example: at the START of my story I say my shoe was untied. At the END I say — and I never did tie that shoe. It\'s still untied. I am wearing it right now." The callback is the most advanced technique — it makes an audience feel like they\'re in on a secret."' },
        { time: '16', action: '"BONUS: SELF-DEPRECATION. Laugh at yourself first — before anyone else can. \'I know what you\'re thinking: how does someone trip up stairs? I ask myself that question every single morning.\' — but here\'s the rule: you sound CONFIDENT. Not embarrassed. Like you\'re in on the joke. If it sounds sad, it\'s not comedy — it\'s just sad."' },
        { time: '18', action: 'Students plan their story — 3-4 minutes. Circulate: "Where\'s your Rule of 3? Where\'s your pause? Can you plant one detail early that you can call back at the end?" Flash Callback Trigger Card at students who are building a good setup.' },
      ],
    },
    {
      startMin: 23, endMin: 44, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'The Humorous Speech (90 seconds)',
      steps: [
        { time: '23', action: '"Audience rules: laugh when it\'s actually funny. Identify the technique after each speech — Rule of 3, Exaggeration, Pause, or Callback? If you can name it, the speaker did their job. Speakers: after your punchline, stop. Wait for the laugh or the silence. Either way, it\'s working."' },
        { time: '24', action: 'First student up. Teacher holds Pause Meter Card at "0 seconds" to remind them. Run 90-second timer. After: class identifies the technique used. "What was the punchline? What tool did they use? Did they hold the pause?" 2-3 fast responses, then next student.' },
        { time: '27', action: 'Continue rotation — 3 minutes per student total (90s speech + 90s audience debrief). Keep energy up: celebrate Callbacks especially ("That was a Callback! Did everyone hear it come back?").' },
        { time: '42', action: 'If time allows: one student re-delivers their speech but adds ONE Callback they didn\'t have the first time. Class votes: did it make it funnier?' },
      ],
    },
    {
      startMin: 44, endMin: 50, label: 'WRAP-UP', emoji: '⭐',
      title: 'The Comedy Debrief',
      steps: [
        { time: '44', action: '"Best Rule of 3 of the day? Best pause? Best Callback?" Class nominates. Read winning moments back in your best stand-up comic delivery.' },
        { time: '46', action: '"Here\'s what professional comedians know that most people don\'t: funny is a SKILL, not a personality type. The funniest people you\'ve ever met are not luckier than you — they\'ve practiced these exact four tools so many times they look effortless. Today you practiced them. You can get better."' },
        { time: '48', action: '"This week: watch one YouTube clip of a stand-up comedian — anyone you like. Spot the Rule of 3. Spot the Pause. See if you can find the Callback. If you find one, bring it back next week."' },
      ],
    },
  ],
  structure: [
    'Opening — The real thing that happened (1–2 sentences, plant your Callback detail here)',
    'Build — Exaggerate at least one part; use Rule of 3 for the best setup',
    'Punchline — The unexpected twist; this is where you pause',
    'THE PAUSE — Stop. Wait. Let them laugh or absorb. 3 full seconds minimum.',
    'Callback — Optional but powerful: bring back something from your opening',
    'Closing — One line: what this says about you, or just the punchline again, slightly different',
  ],
  prompt: 'Tell a 90-second humorous story — a real moment from your life that went hilariously wrong. Required: one Rule of 3, one pause, and one exaggeration. Bonus: plant a Callback.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 10 — The Humorous Speech' WHERE id = ${G34_ID}`
console.log('✅ G3-4 updated')

// ── Verify ────────────────────────────────────────────────────────────────────
for (const [label, id] of [['G1-2', G12_ID], ['G3-4', G34_ID]]) {
  const [row] = await sql`SELECT title, metadata FROM content_items WHERE id = ${id}`
  const m = row.metadata
  console.log(`\n${label}: ${row.title}`)
  console.log(`  weekWord: ${m.weekWord} | timeLimit: ${m.timeLimit}s`)
  console.log(`  sessionPlan segments: ${m.sessionPlan?.length ?? 0}`)
  console.log(`  objectives: ${m.objectives?.length ?? 0}`)
  console.log(`  improvGame: ${m.improvGame?.name}`)
}

await sql.end()
console.log('\n😂 Done! W10 Funny/Humorous Speech is live.')
