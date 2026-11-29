/**
 * patch-public-speaking-w12.mjs
 * W12 Public Speaking — The How-To Speech (G1-2) / The Demonstration Speech (G3-4)
 * Finds W12 content item IDs dynamically and patches both grade bands.
 *
 * Run: node scripts/patch-public-speaking-w12.mjs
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

// ── Find W12 public_speaking content items ────────────────────────────────────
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
  console.error('❌ No W12 public_speaking content items found. Has W12 been seeded?')
  await sql.end()
  process.exit(1)
}

console.log('Found W12 public speaking items:')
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

// ── G1-2: The How-To Speech ───────────────────────────────────────────────────
const g12Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand that clear sequence (first, next, then, finally) is the backbone of any how-to speech',
    'Students deliver a 60-second how-to speech with at least 3 numbered steps that an audience member could actually follow',
    'Students experience that the best how-to speakers use their BODY — they show AND tell at the same time',
  ],
  weekWord: 'Sequence',
  weekWordDef: 'the order that steps happen in — change the order and the whole thing falls apart!',
  timeLimit: 60,
  tip: 'The biggest mistake young speakers make with how-to speeches is starting with "OK so first you…" and then describing things instead of showing them. Push every student to demonstrate — if they\'re explaining how to make a sandwich, have them mime slicing and spreading. If they\'re explaining how to build a Rube Goldberg step, have them use their hands. The speech becomes 10x more memorable when the body is involved. Watch for students who rush their steps — slow them down by counting the steps on your fingers AS they speak so the audience can track.',
  tipIcon: '📋',
  improvGame: {
    name: '🤖 The Robot Instructor',
    description: 'Students must give instructions SO precise that the teacher (playing a confused robot) can follow them exactly — literally. This game teaches students that vague instructions ("then you do the thing") fail completely, while specific, sequenced steps ("pick up the pencil with your right hand, hold it at the bottom, move it LEFT") actually work. It\'s hilarious, it\'s physical, and it makes the lesson about clear sequencing completely unforgettable.',
    instructions: [
      'Teacher announces: "I am a robot. I follow instructions EXACTLY as given — nothing more, nothing less. I cannot guess what you mean. I will do EXACTLY what you say." Set up a simple task: a pencil and a piece of paper on a desk.',
      'Ask for a volunteer to instruct the robot to pick up the pencil. When they say "pick up the pencil" — freeze. "Which pencil? There are many pencils in the world. I need a location." Wait for them to specify. Then: "Pick up it how? With which part of my body? In which direction?"',
      'Follow instructions hilariously literally — if they say "grab the pencil" grab the air above it. If they say "move right" take a step to the right instead of moving the pencil. Never be mean — be confused and helpful-sounding. "I am trying to follow your instructions. I need more precision."',
      'After 3–4 rounds (usually 2 minutes of chaos), flip: "Now YOU give me instructions to draw a circle. But this time — use the words FIRST, NEXT, THEN, FINALLY. Ready? Go." It suddenly works perfectly.',
      'Bridge: "What changed? The sequence words. When you used FIRST, NEXT, THEN, FINALLY — I knew exactly where I was in the steps. That is the secret of every great how-to speech. Today we\'re going to build one."',
    ],
  },
  pictureCards: [
    { name: 'Step Sequence Card', emoji: '1️⃣2️⃣3️⃣', use: 'Show during planning — students use it to number their steps and check the order makes sense' },
    { name: 'Show AND Tell Card', emoji: '🤲', use: 'Hold up when a student is describing instead of demonstrating — a silent reminder to use their hands' },
    { name: 'Transition Words Card', emoji: '➡️', use: 'Keep visible all session — point to it when students forget to use FIRST, NEXT, THEN, FINALLY' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🤖',
      title: 'The Robot Instructor',
      steps: [
        { time: '0', action: '"I am a robot. I do EXACTLY what you say — no guessing, no assuming. Watch." Set a pencil on the desk. Ask for a volunteer to instruct you to pick it up. Play the confused robot — follow instructions hilariously literally.' },
        { time: '3', action: 'After 2 rounds of robot chaos, flip: "Now give me instructions using FIRST, NEXT, THEN, FINALLY." Watch it suddenly work. Celebrate: "THAT is the power of sequence."' },
        { time: '5', action: '"Here\'s the connection: today you are building a how-to speech. And YOUR audience is going to be a robot. They need steps so clear that even I could follow them. That\'s our goal."' },
        { time: '7', action: 'Quick class brainstorm: "What do you know HOW to do? Name something — doesn\'t have to be school stuff. Can be making a snack, playing a game, feeding your dog, building something." Take 6–8 fast answers. Write them on the board.' },
      ],
    },
    {
      startMin: 8, endMin: 20, label: 'MINI LESSON', emoji: '📋',
      title: 'The 4-Part How-To Structure',
      steps: [
        { time: '8', action: 'Show the Step Sequence Card. "Every great how-to speech has four parts. Part 1: THE HOOK — why does this matter or why is it fun? One sentence. Part 2: THE MATERIALS — what do you need? List them fast." Model: "To make a perfect peanut butter sandwich, you need bread, peanut butter, a knife, and very steady hands."' },
        { time: '10', action: '"Part 3: THE STEPS — this is the heart. FIRST… NEXT… THEN… FINALLY. At least 3 steps. Numbered. And here is the secret —" hold up Show AND Tell Card — "your body goes with every step. You SHOW while you TELL. Watch." Demonstrate making the sandwich with full mime while narrating. The class will laugh. Good.' },
        { time: '13', action: '"Part 4: THE CLOSE — what happens when you do it right? What goes wrong if you skip a step?" Model: "If you forget the peanut butter — which I did once — you just have bread with an air filling. 0/10 do not recommend."' },
        { time: '15', action: 'Students choose their topic from the board or their own idea. 4 minutes to plan 3–5 steps. Circulate: "Which step is the most important? What do you need to SHOW, not just say? What goes wrong if you skip it?"' },
      ],
    },
    {
      startMin: 20, endMin: 40, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'The How-To Speech (60 seconds)',
      steps: [
        { time: '20', action: '"Audience job: you are robots. Listen for the sequence words: FIRST, NEXT, THEN, FINALLY. Hold up a finger each time you hear one. At the end, your job is to tell the speaker which step was most confusing — if any."' },
        { time: '21', action: 'First student up. Teacher holds up Show AND Tell Card if they stop demonstrating. Run 60-second timer. After: "Robots — which step needed more detail? Could you actually do this at home with just those instructions?"' },
        { time: '23', action: 'Continue rotation — 90 seconds total per student (60s speech + 30s robot feedback). Keep audience engaged: they\'re counting sequence words, not just watching.' },
        { time: '38', action: 'If time allows: one student re-delivers their FASTEST step — but this time in SLOW MOTION with exaggerated mime. Class laughs. Point: "The more you show, the more they understand — AND the funnier it is."' },
      ],
    },
    {
      startMin: 40, endMin: 45, label: 'WRAP-UP', emoji: '⭐',
      title: 'The Clearest Step Award',
      steps: [
        { time: '40', action: 'Class votes: which speech had the clearest sequence? Which step was most satisfying to watch demonstrated? Read that step back yourself with full robot-following mime.' },
        { time: '42', action: '"Here\'s what you learned today: words tell, but bodies SHOW. The speakers who used their hands made it twice as easy to follow — and twice as fun to watch. That is a skill you can use in every subject, every year, forever."' },
        { time: '43', action: 'Speed challenge: one student, 15 seconds, explain ONE step of their how-to with zero words — mime only. Class guesses the step. Then one more student. Pure energy closer.' },
      ],
    },
  ],
  structure: [
    'Hook — Why is this worth learning? One punchy sentence.',
    'Materials — List everything you need, fast.',
    'Steps — FIRST… NEXT… THEN… FINALLY. At least 3. Show AND tell each one.',
    'The Disaster — What goes wrong if you skip a step? (Makes it memorable.)',
    'Close — One line: what happens when you do it right.',
  ],
  prompt: 'Give a 60-second how-to speech teaching the class how to do something you\'re good at. Use FIRST, NEXT, THEN, FINALLY — and show every step with your hands.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 12 — The How-To Speech' WHERE id = ${G12_ID}`
console.log('✅ G1-2 updated')

// ── G3-4: The Demonstration Speech ───────────────────────────────────────────
const g34Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand the difference between describing a process and demonstrating it — and why demonstration always wins',
    'Students deliver a 90-second demonstration speech with a clear 4-part structure, using transition language and physical demonstration',
    'Students give and receive specific, actionable feedback on clarity of steps and audience engagement',
  ],
  weekWord: 'Precision',
  weekWordDef: 'being exact and specific — a precise instruction leaves no room for confusion',
  timeLimit: 90,
  tip: 'G3-4 students often over-explain the CONCEPT instead of demonstrating the STEPS. Push them to get physical: "Stop telling me what happens — show me what your hands do." The best demonstration speeches are almost like watching a silent film with narration: every word matches a physical action. Watch for students who use vague sequence language ("and then you kind of do the thing") — have them restate with precise verbs: "grip, twist, slide, press." Also watch for students who make it too complicated — if the audience can\'t follow the first time, the speech failed. Simplify.',
  tipIcon: '🎯',
  improvGame: {
    name: '🔬 Alien Anthropologist',
    description: 'Students must explain a completely ordinary object or activity to an alien who has never seen Earth before — using only precise, physical descriptions with zero assumed knowledge. No "you just know" or "obviously." This game builds the core skill of the demonstration speech: assuming your audience knows NOTHING and walking them through every detail. It also teaches students to notice what they normally take for granted — which is exactly what expert demonstrators do.',
    instructions: [
      'Teacher sets up: "You are an alien anthropologist. You have just arrived on Earth. You have never seen a pencil, a staircase, a handshake, or a school bag. I am going to show you an object and you must explain what it IS, what it DOES, and how a human uses it — with zero assumed knowledge."',
      'Show a pencil. Take 3–4 student explanations. Push for precision: "You said \'you write with it\' — but HOW? Show me the exact grip. What part touches the paper? What makes the mark? What happens if you push harder?" Each push forces more precision.',
      'Round 2: show a staircase (describe it or draw one). How does a human use stairs? Every step — weight transfer, foot placement, handrail use. It sounds absurd but students realise they\'ve never actually described this.',
      'Round 3: a handshake. What is a handshake? Why do humans do it? Walk through it step by step. Watch students realise they don\'t actually know HOW to describe what they do automatically.',
      'Bridge: "Notice what happened? The more you assumed your audience knew, the more confused the alien got. The best demonstration speeches assume the audience knows NOTHING — and explain everything precisely. That\'s what we\'re building today."',
    ],
  },
  pictureCards: [
    { name: 'Precision Verbs Card', emoji: '🎯', use: 'Display during planning — students pick 3+ verbs from the card to use in their steps (grip, fold, press, align, rotate…)' },
    { name: 'Assumption Detector Card', emoji: '👽', use: 'Hold up when a student says "you just know" or "obviously" — replace with a precise instruction' },
    { name: 'Feedback Framework Card', emoji: '💬', use: 'Used during peer feedback — students rate Clarity, Precision, and Demonstration on a 1-3 scale' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🔬',
      title: 'Alien Anthropologist',
      steps: [
        { time: '0', action: '"You are an alien anthropologist. You have just arrived on Earth. I will show you an object and you must explain it with ZERO assumed knowledge — no \'you just know,\' no \'obviously.\' Everything must be described precisely." Hold up a pencil.' },
        { time: '1', action: 'Take 3–4 explanations. After each one, ask the alien follow-up: "You said \'you hold it\' — WHERE exactly? With which fingers? What is the angle? What pressure do you use?" Push for precision every time.' },
        { time: '4', action: 'Round 2: stairs. Describe how a human uses a staircase step by step. This always produces surprising precision moments — celebrate them. "That\'s a precision verb: weight transfer. Excellent."' },
        { time: '7', action: '"Here\'s the lesson: everything you \'just know\' how to do is a demonstration speech waiting to happen. And the more precisely you explain it, the clearer you become as a speaker. That\'s what we\'re building today."' },
      ],
    },
    {
      startMin: 8, endMin: 23, label: 'MINI LESSON', emoji: '🎯',
      title: 'The Demonstration Speech Framework',
      steps: [
        { time: '8', action: 'Show Precision Verbs Card. "Before we build the speech, we need verbs. Demonstration speeches live and die on VERBS — not nouns, not adjectives. Verbs: grip, fold, press, align, rotate, slide, connect, check, adjust, release. Pick three you\'ll use in your speech today."' },
        { time: '10', action: '"The framework: Part 1 — CONTEXT (10 seconds). Why does this matter? What problem does it solve or what does it make possible? Not a full story — one sentence. Part 2 — MATERIALS (15 seconds). List everything needed. Fast. Specific." Model briefly.' },
        { time: '12', action: '"Part 3 — THE STEPS (60 seconds). This is 70% of your speech. Each step needs: a transition word (first, next, then, finally), a PRECISION VERB, and a physical demonstration. Watch." Demonstrate one step of folding paper — narrating and showing simultaneously, with exaggerated precision.' },
        { time: '15', action: '"Part 4 — THE CHECK (15 seconds). How do you know you\'ve done it right? What does success look like? What does failure look like — and how do you fix it?" Model: "You\'ll know the fold is correct when the edges align perfectly. If they don\'t — unfold, restart from step 2, not step 1."' },
        { time: '17', action: 'Students choose topic and plan — 5 minutes. Circulate with Assumption Detector Card: "What are you assuming your audience already knows? Say it out loud — now make it precise."' },
      ],
    },
    {
      startMin: 23, endMin: 44, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'The Demonstration Speech (90 seconds)',
      steps: [
        { time: '23', action: '"Audience role: you are following this speech as if you\'ve never seen it before. Use the Feedback Framework Card after each speaker — rate Clarity (1-3), Precision (1-3), and Demonstration (1-3). Be specific: \'Step 2 was unclear because you said \'do it quickly\' without saying what.\'" Distribute cards.' },
        { time: '24', action: 'First student up. Teacher holds Assumption Detector Card if vague language appears. Run 90-second timer. After: one round of feedback using the framework — clarity, precision, demo. 60 seconds max per student debrief.' },
        { time: '27', action: 'Continue rotation — 3 minutes total per student (90s speech + 90s feedback). Watch especially for precision verbs — celebrate them out loud when you hear one: "Did you hear that? ALIGN. That\'s a precision verb. That\'s how you do it."' },
        { time: '42', action: 'If time: one student picks their weakest step and redoes just that step with improved precision. Class votes: clearer? Why?' },
      ],
    },
    {
      startMin: 44, endMin: 50, label: 'WRAP-UP', emoji: '⭐',
      title: 'The Precision Award + Transfer',
      steps: [
        { time: '44', action: '"Best precision verb of the day? Best demonstration moment? Best check / failure-prevention tip?" Class nominates. Replay the moment with exaggerated precision yourself.' },
        { time: '46', action: '"Here\'s the truth about precision: vague instructions fail. Every time. In a kitchen, in a lab, in a speech. The speakers who scored highest today weren\'t the ones who knew the most — they were the ones who explained it most precisely. That is a learnable skill, and you just practiced it."' },
        { time: '48', action: '"This week: watch one how-to video on YouTube — anything you\'re curious about. Count the precision verbs. Notice where the demonstrator assumes too much and loses you. Bring one example back."' },
      ],
    },
  ],
  structure: [
    'Context — Why does this matter? One sentence. (10 seconds)',
    'Materials — Everything needed, listed fast and specifically. (15 seconds)',
    'Steps — Transition word + precision verb + physical demo. At least 4 steps. (60 seconds)',
    'The Check — What does success look like? What does failure look like — and how do you fix it? (15 seconds)',
  ],
  prompt: 'Give a 90-second demonstration speech teaching the class how to do something you know well. Use precision verbs, demonstrate every step physically, and end with a check: how do you know you\'ve done it right?',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 12 — The Demonstration Speech' WHERE id = ${G34_ID}`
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
console.log('\n🎤 Done! W12 How-To / Demonstration Speech is live.')
