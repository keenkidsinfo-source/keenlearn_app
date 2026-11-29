/**
 * patch-public-speaking-w8-full.mjs
 * Full teacher + student metadata for W8 public speaking
 *
 * Run: node scripts/patch-public-speaking-w8-full.mjs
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

const G12_ID = '816424a3-dd0e-4f8f-a61a-6cf14076dfd7'
const G34_ID = '1f421488-c202-4943-99d1-02b55d1be3a9'

// ── G1-2: A Whole Speech! ────────────────────────────────────────────────────
const g12Meta = {
  pillar: 'Mind',
  objectives: [
    'Students deliver a complete speech using picture scaffold cards',
    'Students give and receive kind feedback using the Feedback Sandwich',
    'Students experience the full Prepare → Practice → Perform cycle',
  ],
  weekWord: 'Conclude',
  weekWordDef: 'to bring something to an end with a strong final statement',
  timeLimit: 90,
  tip: 'Keep the mood celebratory — this is their first complete speech! Video with permission is powerful. Many students are surprised by how good they look.',
  tipIcon: '🎉',
  improvGame: {
    name: '🎪 Worst Sales Pitch Ever',
    description: 'Pick up any random object (eraser, water bottle, stapler). Each student has 15 seconds to give the WORST possible sales pitch for it. The goal is to be as unconvincing as possible. Gets everyone laughing, voices going, and nerves out of the way.',
    instructions: [
      'Pick up a random object — anything on the desk. Hold it up dramatically.',
      'Say: "You have 15 seconds. Sell this to me as BADLY as you possibly can. GO."',
      'Each student takes a turn. Crowd reacts. Award points for most unconvincing pitch.',
      'After the last student: "OK — you just spoke in front of the class and survived the worst pitch ever. Your real speech is going to be amazing by comparison."',
    ],
  },
  pictureCards: [
    { name: 'Pre-Speech Ritual Card', emoji: '✨', use: 'Project before each student speaks' },
    { name: 'Three-Part Train', emoji: '🚂', use: 'Remind students of Hook → 3 Points → Big Finish' },
    { name: 'Feedback Sandwich Card', emoji: '🥪', use: 'Show during feedback rounds' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 10, label: 'WARM-UP', emoji: '🎪',
      title: 'Worst Sales Pitch Ever',
      steps: [
        { time: '0', action: 'Pick up any random object — eraser, water bottle, stapller. Hold it up. "Everyone stand up."' },
        { time: '1', action: '"We are going to warm up your voice AND your nerves. Your job is to give the WORST possible sales pitch for this object. 15 seconds. As bad as you can. I will go first." — Model one yourself, be deliberately terrible. Get the laughs going.' },
        { time: '2', action: 'Go around the room. Each student gets 15 seconds. Say "GO" — start counting down on fingers. Crowd reacts. Clap after each one.' },
        { time: '8', action: '"That is the hardest part done — you just spoke in front of everyone. Your real speech? You know your topic, you prepared. It is already better than that."' },
        { time: '9', action: 'Quick Power Pose — all stand, hands on hips, chin up, 10 seconds. Then: "Brave breath — IN 2 3 4, HOLD 2 3 4, OUT 2 3 4 5 6." × 1 round. "First speaker — you\'re up."' },
      ],
    },
    {
      startMin: 8, endMin: 50, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'Speech Day!',
      steps: [
        { time: '8',  action: 'Each student picks a topic picture card from the bag — 5 minutes to arrange scaffold cards (Hook + 3 Point cards + Ending card).' },
        { time: '13', action: 'First student up. Project Pre-Speech Ritual Card. "Take a breath, plant your feet, begin when you\'re ready."' },
        { time: '14', action: 'Student speaks (1–2 minutes). Run the timer. Audience is silent and attentive.' },
        { time: '16', action: 'Feedback round — "1 star + 1 wish." Star first, always. Project the Feedback Sandwich Card. "I liked how you… and next time you could try…"' },
        { time: '18', action: 'Next student up. Repeat for each student.' },
      ],
    },
    {
      startMin: 50, endMin: 55, label: 'WRAP-UP', emoji: '⭐',
      title: 'Celebrate!',
      steps: [
        { time: '50', action: '"Read the \'one thing I will remember\' feedback aloud for each student — with permission. These are powerful."' },
        { time: '53', action: '"You all gave a COMPLETE speech today. Hook, points, finish. That is something most adults have never done. Be proud."' },
      ],
    },
  ],
  // Student-facing fields
  structure: [
    'Hook card — grab attention with a question or bold statement',
    'Point 1 card — your first idea with an example',
    'Point 2 card — your second idea with an example',
    'Point 3 card — your third idea with an example',
    'Ending card — conclude with a strong closing line',
  ],
  prompt: 'Your first complete speech! Use your scaffold cards: Hook → 3 Points → Big Finish.',
}

await sql`UPDATE content_items SET metadata = ${sql.json(g12Meta)}, title = 'Week 8 — A Whole Speech!' WHERE id = ${G12_ID}`
console.log('✅ G1-2 updated')

// ── G3-4: Full Formal Speech ─────────────────────────────────────────────────
const g34Meta = {
  pillar: 'Mind',
  objectives: [
    'Students deliver their first full formal speech (3–4 minutes)',
    'Students receive structured peer feedback using the C-R-C model',
    'Students identify their #1 proud moment and #1 growth goal',
  ],
  weekWord: 'Credibility',
  weekWordDef: 'the quality of being trusted and believed by your audience',
  prompt: 'Deliver your first full formal speech: Hook → Your Point → Your Plan → 3 PIE body paragraphs → Conclusion. Brief outline only — trust your preparation.',
  timeLimit: 210,
  structure: [
    'Hook — grab attention with a bold question, surprising fact, or short story',
    'Your Point — state your central argument in one clear sentence',
    'Your Plan — "Today I will show you three things: [1], [2], and [3]"',
    'PIE × 3 — each body point: Point → Illustrate → Explain',
    'Conclusion — echo the hook, restate your point, end with a memorable line',
  ],
  tip: 'Review every peer feedback form before returning — catch anything unkind. The "one thing I will remember" prompt is the most powerful part. Read them aloud at the end.',
  tipIcon: '📋',
  improvGame: {
    name: '🔥 Hot Take Round',
    description: 'Each student picks a card with a silly topic and gives a 20-second "hot take" — a bold, confident opinion. No prep. No notes. Just go. Gets everyone loose and laughing before the formal speeches.',
    instructions: [
      'Write 6–8 silly topics on slips of paper: "homework should be illegal," "pineapple belongs on pizza," "cats are better than dogs," "summer is overrated," "video games should be a school subject."',
      'Each student draws a slip, reads it aloud, then has 20 seconds to give their BOLDEST opinion on it. No "umm," no "I think maybe…" — just a strong take.',
      'Time it. Audience gives a 👏 or 👎 vote after each one.',
      'After the last student: "You just spoke with zero prep and survived. Your formal speech? You\'ve been preparing all week. You\'ve got this."',
    ],
  },
  pictureCards: [
    { name: 'Full Speech Map', emoji: '🗺', use: 'Project as reference during speeches' },
    { name: 'PIE Card', emoji: '🥧', use: 'Remind students of body paragraph structure' },
    { name: 'Conclusion Formula Card', emoji: '🏁', use: 'Show when wrapping up each speech' },
    { name: "C-R-C Model Card", emoji: '🥪', use: 'Show during peer feedback rounds' },
  ],
  sessionPlan: [
    {
      startMin: 0, endMin: 10, label: 'WARM-UP', emoji: '🔥',
      title: 'Hot Take Round',
      steps: [
        { time: '0', action: 'Have slips ready with silly topics. "Before your big speeches today — we are playing Hot Take Round. You get a topic, 20 seconds, give me your boldest opinion. No maybes. No umms. Just go."' },
        { time: '1', action: 'Model one yourself — pick a slip and deliver an exaggerated opinion. Ham it up. Get laughs.' },
        { time: '2', action: 'Each student draws a slip, reads it, then starts. Count down from 20 on your fingers. Audience gives 👏 or 👎 vote. Keep it fast and high-energy.' },
        { time: '8', action: '"That was zero prep, zero notes. You still spoke. Now you have an outline, a structure, and you have practiced. The hard part is already done." — Short pause. Let it land.' },
        { time: '9', action: 'Outline review — 1 silent minute. Students take out outlines and read quietly. "Know your structure cold." Then: "First speaker — you\'re up."' },
      ],
    },
    {
      startMin: 8, endMin: 50, label: 'MAIN ACTIVITY', emoji: '🎤',
      title: 'Speech Day — Full Formal',
      steps: [
        { time: '8',  action: 'Speaker walks up. Project Full Speech Map. "Brief outline only on the desk — no full script. Plant your feet. Begin when ready."' },
        { time: '9',  action: 'Student speaks (3–4 minutes). Run the 3:30 timer. Audience: attentive, silent, peer feedback forms ready.' },
        { time: '13', action: 'Peer feedback round — C-R-C model. Project C-R-C Card. Forms filled in, shared with speaker.' },
        { time: '16', action: 'Speaker self-reflection: "What was your #1 proud moment? What is your #1 goal for next time?" (30 seconds).' },
        { time: '17', action: 'Next speaker up. Repeat.' },
      ],
    },
    {
      startMin: 50, endMin: 55, label: 'WRAP-UP', emoji: '⭐',
      title: 'Reflect + Celebrate',
      steps: [
        { time: '50', action: 'Read "one thing I will remember" from each peer form aloud — with permission. Pause after each one.' },
        { time: '53', action: '"You just gave a complete formal speech. That is something most adults have never done. Remember what it felt like — that is your new floor."' },
      ],
    },
  ],
}

await sql`UPDATE content_items SET metadata = ${sql.json(g34Meta)}, title = 'Week 8 — Full Formal Speech' WHERE id = ${G34_ID}`
console.log('✅ G3-4 updated')

// ── Verify ───────────────────────────────────────────────────────────────────
for (const [label, id] of [['G1-2', G12_ID], ['G3-4', G34_ID]]) {
  const [row] = await sql`SELECT title, metadata FROM content_items WHERE id = ${id}`
  const m = row.metadata
  console.log(`\n${label}: ${row.title}`)
  console.log(`  pillar: ${m.pillar} | weekWord: ${m.weekWord} | timeLimit: ${m.timeLimit}s`)
  console.log(`  sessionPlan segments: ${m.sessionPlan?.length ?? 0}`)
  console.log(`  pictureCards: ${m.pictureCards?.length ?? 0}`)
  console.log(`  objectives: ${m.objectives?.length ?? 0}`)
}

await sql.end()
console.log('\n🎤 Done!')
