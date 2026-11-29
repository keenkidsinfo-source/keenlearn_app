/**
 * patch-public-speaking-w9.mjs
 * W9 Public Speaking — Storytelling
 * Finds W9 content item IDs dynamically and patches both grade bands.
 *
 * Run: node scripts/patch-public-speaking-w9.mjs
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

// ── Find W9 public_speaking content items ────────────────────────────────────
const rows = await sql`
  SELECT c.grade_band, ci.id as content_item_id, ci.title
  FROM curriculum c
  JOIN curriculum_days cd ON cd.curriculum_id = c.id
  JOIN curriculum_content cc ON cc.curriculum_day_id = cd.id
  JOIN content_items ci ON ci.id = cc.content_item_id
  WHERE c.week_number = 9
    AND cd.subject = 'public_speaking'
  ORDER BY c.grade_band, cc.order_index
`

if (rows.length === 0) {
  console.error('❌ No W9 public_speaking content items found. Has W9 been seeded?')
  await sql.end()
  process.exit(1)
}

console.log('Found W9 public speaking items:')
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

// ── G1-2: Story Time! ────────────────────────────────────────────────────────
const g12Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand that a story has a beginning, middle, and end',
    'Students tell a short personal story using the Story Mountain scaffold',
    'Students add ONE vivid detail to make their story come alive',
  ],
  weekWord: 'Vivid',
  weekWordDef: 'so clear and detailed that you can almost see, hear, or feel it in your mind',
  timeLimit: 60,
  tip: 'Storytelling is the emotional heart of public speaking. Push students to add ONE specific detail — not "I was scared" but "my hands were shaking so much I dropped my lunch tray." That specificity is what storytelling is all about.',
  tipIcon: '📖',
  improvGame: {
    name: '🍀 Fortunately / Unfortunately',
    description: 'Students build a story that keeps flipping between good and bad luck — alternating between "Fortunately…" and "Unfortunately…" One sentence each, no prep, no skipping. Hilarious, fast-paced, and teaches narrative tension without ever using the word "tension." By the time the game ends every student has spoken in front of the class and no one noticed they were nervous.',
    instructions: [
      'Teacher starts with an Unfortunately: "Unfortunately, this morning I woke up and discovered my cat had eaten my homework, my lunch, AND my car keys."',
      'Point to the first student: "Fortunately…" — they add one sentence. Then the next student: "Unfortunately…" — and so on, alternating around the room.',
      'Rules: exactly one sentence, must follow from the previous line, no "I don\'t know" — first thing that comes out of your mouth. Keep it fast, 10 seconds max per person.',
      'After one full round: read the whole story back to them dramatically. Let them lose it laughing.',
      'Bridge to the lesson: "That story had a beginning, rising action, and an ending — and we built it in under 5 minutes. A great story always bounces between good and bad moments. YOUR personal story today has that same shape. Let\'s learn how to build it."',
    ],
  },
  pictureCards: [
    { name: 'Story Mountain Card', emoji: '⛰️', use: 'Show when introducing story structure (Beginning → Uh-oh Moment → Fix It → End)' },
    { name: 'Vivid Detail Spark Card', emoji: '✨', use: 'Flash this when a student says something generic — prompt them to make it vivid' },
    { name: 'Star Story Sentence Starters', emoji: '🌟', use: 'Project for students who need a starter: "One day…", "I will never forget the time…", "Something funny happened when…"' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🍀',
      title: 'Fortunately / Unfortunately',
      steps: [
        { time: '0', action: 'No setup needed. "Everyone listen up — we are building a story together, but this story is CURSED. Every good thing that happens is immediately followed by something terrible. I\'ll start."' },
        { time: '1', action: 'Teacher starts: "Unfortunately, this morning I woke up and discovered my cat had eaten my homework, my lunch, AND my car keys." — pause for dramatic effect, then point to a student — "FORTUNATELY…"' },
        { time: '2', action: 'Go fast around the room — one sentence each, alternating Fortunately/Unfortunately. No skipping, no "umm, I don\'t know." Teacher counts down silently on fingers if a student stalls (10 seconds max). Clap and cheer after surprising sentences.' },
        { time: '6', action: 'After one full round (or when the story reaches a natural peak), stop. Read the whole story back dramatically, narrating it like a bedtime story. Let the class react.' },
        { time: '7', action: '"That story had a shape — good moment, bad moment, tension, surprise, and an ending. Your personal story today has that same shape. The \'Unfortunately\' moment is actually what makes a story interesting. Let\'s learn why."' },
      ],
    },
    {
      startMin: 8, endMin: 20, label: 'MINI LESSON', emoji: '⛰️',
      title: 'The Story Mountain',
      steps: [
        { time: '8', action: 'Draw a mountain shape on the board (or show Story Mountain Card). Label it: BEGINNING → UH-OH MOMENT → FIX IT → END.' },
        { time: '9', action: '"Every great story has these four parts. Let me show you with a story from MY life." — Tell a quick 90-second true story following the mountain (make it funny or embarrassing).' },
        { time: '11', action: 'Ask: "What was the Uh-Oh Moment in my story? What was the Fix It? What was the lesson?" Students call out answers.' },
        { time: '13', action: '"Now it\'s your turn. Think of something real that happened to you — something funny, scary, exciting, or embarrassing. You have 2 minutes to sketch your mountain."' },
        { time: '15', action: 'Students fill in their Story Mountain card silently — just a few words in each section. Teacher circulates: "What\'s your Uh-Oh Moment? Make that vivid — what did it feel like?"' },
        { time: '18', action: 'Flash Vivid Detail Spark Card. "Your story needs ONE moment that is so specific your audience can almost feel it. Turn to your partner — tell them your Uh-Oh Moment and make it vivid."' },
      ],
    },
    {
      startMin: 20, endMin: 40, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'Tell Your Story (1 minute)',
      steps: [
        { time: '20', action: 'Show story sentence starters on Star Story Sentence Starters Card. "Begin with one of these OR your own opening — the only rule is you cannot start with Um or So."' },
        { time: '21', action: 'First student up. "You have 60 seconds. Story Mountain is in front of you. Start whenever you\'re ready." Run the 60-second timer.' },
        { time: '22', action: 'After the story: "One kind thing you noticed — what was vivid? What could you picture?" 1 piece of feedback, then next student.' },
        { time: '23', action: 'Continue through students. Keep each turn to about 90 seconds total (60 story + 30 feedback).' },
        { time: '38', action: 'If time allows: "Can anyone add ONE more vivid detail to their story now? Give it another shot."' },
      ],
    },
    {
      startMin: 40, endMin: 45, label: 'WRAP-UP', emoji: '⭐',
      title: 'The Vivid Detail Award',
      steps: [
        { time: '40', action: '"Storytelling is not about big fancy words — it\'s about ONE moment so specific your audience can feel it. Who had the most vivid moment today? Class vote."' },
        { time: '42', action: 'Class votes. Teacher reads that student\'s vivid moment back to them. "That detail — that\'s what great storytellers do. You made us SEE it."' },
        { time: '43', action: '"Next time you hear a great story — notice the vivid moment. What one detail made you feel like you were there?"' },
      ],
    },
  ],
  structure: [
    'Beginning — Set the scene: when, where, who',
    'Uh-Oh Moment — Something went wrong, got scary, or was surprising',
    'Fix It — What happened next? How did you deal with it?',
    'Ending + Lesson — How did it turn out? What did you learn?',
  ],
  prompt: 'Tell a true story from your own life. Use your Story Mountain: Beginning → Uh-Oh Moment → Fix It → End. 60 seconds.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 9 — Storytelling' WHERE id = ${G12_ID}`
console.log('✅ G1-2 updated')

// ── G3-4: The Art of Storytelling ────────────────────────────────────────────
const g34Meta = {
  pillar: 'Mind',
  objectives: [
    'Students understand the Story Arc (exposition → rising action → climax → resolution)',
    'Students deliver a 90-second personal story with a clear arc and a vivid moment',
    'Students identify the storytelling techniques that make a story land: specificity, pacing, sensory detail',
  ],
  weekWord: 'Narrative',
  weekWordDef: 'a story — especially one told to make a point or create a feeling',
  timeLimit: 90,
  tip: 'G3-4 students can handle the full story arc. Push them to name the EXACT feeling at the climax — not "I was nervous" but "my stomach felt like it was falling through the floor." The best storytelling practice is re-telling the same story twice, the second time with more specifics.',
  tipIcon: '📖',
  improvGame: {
    name: '🍀 Fortunately / Unfortunately — Speed Round',
    description: 'Same game as G1-2 but faster and with higher stakes. Students alternate Fortunately/Unfortunately sentences to build a wild collaborative story. For G3-4, add the rule: your sentence must logically follow from the one before it AND raise the stakes. No random non-sequiturs. This builds the storytelling instinct that the best stories constantly escalate tension.',
    instructions: [
      'Teacher starts: "Unfortunately, the school roof just caved in and trapped us all inside with a very confused flamingo."',
      'Go around — one sentence each, strict Fortunately/Unfortunately alternation. Rule for G3-4: "Your sentence must RAISE THE STAKES. Make things better OR worse than the sentence before — not the same level."',
      'Keep it fast — 8 seconds max per person. Teacher calls out "Fortunately!" or "Unfortunately!" so students know their word before it\'s their turn. No freezing allowed.',
      'After one round: recap the story, then ask "Where was the CLIMAX — the highest-stakes moment in our story? Who set it up?" Point out the moment.',
      'Bridge to lesson: "Every story has a climax — the moment everything peaks. In YOUR story today, that\'s the moment you need to slow down and make vivid. Let\'s learn how."',
    ],
  },
  pictureCards: [
    { name: 'Story Arc Card', emoji: '📈', use: 'Show when introducing the arc — draw the curve as you explain each stage' },
    { name: '"Show Don\'t Tell" Card', emoji: '🎬', use: 'Flash when a student says a generic emotion — prompt them to show it instead of naming it' },
    { name: 'Pacing Dial Card', emoji: '⏩', use: 'Show when a student rushes through the climax — slow down for the most important moment' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 8, label: 'WARM-UP', emoji: '🍀',
      title: 'Fortunately / Unfortunately — Speed Round',
      steps: [
        { time: '0', action: '"Fortunately/Unfortunately — Speed Round. I start. We alternate. Your sentence must RAISE the stakes — worse than before, OR somehow better. You have 8 seconds. I will call your word before it\'s your turn so you\'re already thinking. Ready?"' },
        { time: '1', action: 'Teacher starts: "Unfortunately, the school roof just caved in and trapped us all inside with a very confused flamingo." — immediately point and call out "Fortunately!" to the first student. Keep calling the next word as the previous student speaks.' },
        { time: '2', action: 'Move FAST around the room — 8 seconds hard limit. Keep calling "Fortunately!" or "Unfortunately!" one step ahead. Students who freeze get a 3-second countdown and then move on. No mercy, high laughs.' },
        { time: '6', action: 'Recap the whole story back in your best documentary narrator voice. Then: "Where was the CLIMAX? Who set up the highest-stakes moment?" Point out the sentence. Celebrate that student.' },
        { time: '7', action: '"Your personal story today has a climax just like that. The moment everything peaked. That\'s the moment you\'re going to slow WAY down and make vivid. Let\'s talk about how."' },
      ],
    },
    {
      startMin: 8, endMin: 22, label: 'MINI LESSON', emoji: '📈',
      title: 'The Story Arc + "Show Don\'t Tell"',
      steps: [
        { time: '8', action: 'Show Story Arc Card. Draw the curve on the board: Exposition → Rising Action → Climax → Resolution. Label each stage.' },
        { time: '9', action: '"Exposition: who, where, when — in ONE sentence. Don\'t spend 2 minutes on setup." — demonstrate an overly long setup, get laughs.' },
        { time: '10', action: '"Rising Action: things build. Stakes get higher. The audience starts to wonder — WHAT IS GOING TO HAPPEN?" Model with energy.' },
        { time: '11', action: '"Climax: the moment everything peaks. This is where you SLOW DOWN. Take a breath. Let the audience feel it." — Demo slowing your voice.' },
        { time: '12', action: '"Resolution: what happened. What did you take away. One clear sentence." — End your example story here.' },
        { time: '13', action: 'Show "Show Don\'t Tell" Card. "Never say \'I was scared.\' SHOW me scared: my palms were sweating, my voice came out as a whisper, I forgot my own name." Write these side-by-side on the board.' },
        { time: '15', action: '"3 minutes — sketch your Story Arc on paper. Label each stage. Put a star at the climax moment — that is where your best vivid detail goes." Teacher circulates.' },
        { time: '19', action: 'Pair share: "Tell your partner your climax in 30 seconds. Use show-don\'t-tell. Partner gives one suggestion to make the detail more specific."' },
      ],
    },
    {
      startMin: 22, endMin: 43, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'Story Delivery (90 seconds)',
      steps: [
        { time: '22', action: '"You have 90 seconds. Walk us through the arc. Slow down at your climax. One vivid show-don\'t-tell detail. Brief notes OK — but don\'t read."' },
        { time: '23', action: 'First student up. Run the 90-second timer. Rest of class listens for: (a) where the arc peaks, (b) the best vivid detail.' },
        { time: '25', action: 'After the story: "What was the best detail — the moment you could FEEL? Where on the arc did the story peak?" 2–3 class responses, then next student.' },
        { time: '27', action: 'Continue for each student. 3 minutes per student total (90s story + 90s feedback).' },
        { time: '42', action: 'If time allows: "One student — tell your story again, same arc, but one more specific detail at the climax. Let\'s see the difference."' },
      ],
    },
    {
      startMin: 43, endMin: 50, label: 'WRAP-UP', emoji: '⭐',
      title: 'Storytelling Takeaway',
      steps: [
        { time: '43', action: '"The best storytellers do three things: they slow down at the climax, they SHOW instead of tell, and they make you feel like you were there. Which story did that best today?"' },
        { time: '45', action: 'Class identifies the top vivid detail of the day. Teacher reads it back. "THAT is a line from a great storyteller. Write your own like that."' },
        { time: '47', action: '"This week — notice when someone tells a story that makes you FEEL something. Ask yourself: what did they do that worked? That\'s your homework — just observe."' },
      ],
    },
  ],
  structure: [
    'Exposition — One sentence: who, where, when',
    'Rising Action — Stakes build: what was getting harder, scarier, or more exciting',
    'Climax — The peak moment: SLOW DOWN here, use your best vivid detail',
    'Resolution — What happened: brief, clear, honest',
    'Takeaway — What you walked away with (optional — often the most powerful line)',
  ],
  prompt: 'Tell a true story from your own life using the Story Arc. 90 seconds. Slow down at the climax and use one show-don\'t-tell detail.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 9 — The Art of Storytelling' WHERE id = ${G34_ID}`
console.log('✅ G3-4 updated')

// ── Verify ────────────────────────────────────────────────────────────────────
for (const [label, id] of [['G1-2', G12_ID], ['G3-4', G34_ID]]) {
  const [row] = await sql`SELECT title, metadata FROM content_items WHERE id = ${id}`
  const m = row.metadata
  console.log(`\n${label}: ${row.title}`)
  console.log(`  weekWord: ${m.weekWord} | timeLimit: ${m.timeLimit}s`)
  console.log(`  sessionPlan segments: ${m.sessionPlan?.length ?? 0}`)
  console.log(`  objectives: ${m.objectives?.length ?? 0}`)
}

await sql.end()
console.log('\n🎤 Done! W9 Storytelling is live.')
