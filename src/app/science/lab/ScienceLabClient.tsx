'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { ScienceLab } from '@/lib/scienceLabs'

// ── Animated illustration: Fire Extinguisher ──────────────────────────────────
function FireAnimation() {
  return (
    <div className="relative w-full flex justify-center items-center" style={{ height: 200 }}>
      <style>{`
        @keyframes flicker {
          0%,100% { transform: scaleY(1) scaleX(1); opacity:1 }
          25% { transform: scaleY(1.12) scaleX(0.9); opacity:.9 }
          50% { transform: scaleY(0.88) scaleX(1.1); opacity:1 }
          75% { transform: scaleY(1.08) scaleX(0.95); opacity:.95 }
        }
        @keyframes bubble {
          0% { transform: translateY(0) scale(1); opacity:.8 }
          100% { transform: translateY(-40px) scale(1.4); opacity:0 }
        }
        @keyframes pour {
          0% { transform: rotate(0deg); }
          40% { transform: rotate(-55deg); }
          80% { transform: rotate(-55deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes co2 {
          0% { opacity:0; transform: scaleX(0.5) translateY(0); }
          30% { opacity:0.35; }
          70% { opacity:0.25; transform: scaleX(1.2) translateY(6px); }
          100% { opacity:0; transform: scaleX(1.4) translateY(12px); }
        }
        .flame { animation: flicker 0.7s ease-in-out infinite; transform-origin: bottom center; }
        .flame2 { animation: flicker 0.85s ease-in-out infinite 0.15s; transform-origin: bottom center; }
        .flame3 { animation: flicker 0.6s ease-in-out infinite 0.3s; transform-origin: bottom center; }
        .bubble1 { animation: bubble 1.4s ease-out infinite; }
        .bubble2 { animation: bubble 1.1s ease-out infinite 0.4s; }
        .bubble3 { animation: bubble 1.6s ease-out infinite 0.8s; }
        .pour-bowl { animation: pour 4s ease-in-out infinite 1s; transform-origin: right center; }
        .co2-cloud { animation: co2 4s ease-in-out infinite 1s; }
      `}</style>
      <svg viewBox="0 0 320 200" width="300" height="188" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="170" width="280" height="8" rx="4" fill="#d1d5db"/>
        <rect x="55" y="140" width="18" height="35" rx="3" fill="#fef3c7"/>
        <rect x="63" y="136" width="2" height="8" rx="1" fill="#6b7280"/>
        <g className="flame" style={{transformOrigin:'64px 136px'}}>
          <ellipse cx="64" cy="128" rx="6" ry="10" fill="#f97316" opacity="0.9"/>
          <ellipse cx="64" cy="131" rx="4" ry="6" fill="#fbbf24"/>
          <ellipse cx="64" cy="134" rx="2" ry="3" fill="#fef08a"/>
        </g>
        <rect x="100" y="145" width="18" height="30" rx="3" fill="#fce7f3"/>
        <rect x="108" y="141" width="2" height="8" rx="1" fill="#6b7280"/>
        <g className="flame2" style={{transformOrigin:'109px 141px'}}>
          <ellipse cx="109" cy="133" rx="6" ry="10" fill="#f97316" opacity="0.9"/>
          <ellipse cx="109" cy="136" rx="4" ry="6" fill="#fbbf24"/>
          <ellipse cx="109" cy="139" rx="2" ry="3" fill="#fef08a"/>
        </g>
        <rect x="145" y="138" width="18" height="37" rx="3" fill="#dbeafe"/>
        <rect x="153" y="134" width="2" height="8" rx="1" fill="#6b7280"/>
        <g className="flame3" style={{transformOrigin:'154px 134px'}}>
          <ellipse cx="154" cy="126" rx="6" ry="10" fill="#f97316" opacity="0.9"/>
          <ellipse cx="154" cy="129" rx="4" ry="6" fill="#fbbf24"/>
          <ellipse cx="154" cy="132" rx="2" ry="3" fill="#fef08a"/>
        </g>
        <g className="pour-bowl" style={{transformOrigin:'260px 145px'}}>
          <ellipse cx="255" cy="145" rx="38" ry="16" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="2"/>
          <rect x="217" y="130" width="76" height="18" rx="6" fill="#f3f4f6" stroke="#9ca3af" strokeWidth="2"/>
          <ellipse cx="255" cy="134" rx="28" ry="8" fill="#fef9c3" opacity="0.8"/>
          <circle cx="248" cy="132" r="3" fill="white" opacity="0.7" className="bubble1"/>
          <circle cx="258" cy="128" r="2.5" fill="white" opacity="0.8" className="bubble2"/>
          <circle cx="264" cy="133" r="2" fill="white" opacity="0.6" className="bubble3"/>
        </g>
        <ellipse cx="110" cy="162" rx="80" ry="12" fill="#93c5fd" opacity="0" className="co2-cloud"/>
        <text x="64" y="192" textAnchor="middle" fontSize="10" fill="#6b7280">candles</text>
        <text x="255" y="192" textAnchor="middle" fontSize="10" fill="#6b7280">mystery bowl</text>
      </svg>
    </div>
  )
}

// ── Animated illustration: Spinning Magnetic Pen ──────────────────────────────
function MagnetAnimation() {
  return (
    <div className="relative w-full flex justify-center items-center" style={{ height: 200 }}>
      <style>{`
        @keyframes spin { 0% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-8px) rotate(180deg); } 100% { transform: translateY(0px) rotate(360deg); } }
        @keyframes force-up { 0%,100% { opacity:0.3; transform: scaleY(1); } 50% { opacity:0.7; transform: scaleY(1.2); } }
        @keyframes force-down { 0%,100% { opacity:0.2; } 50% { opacity:0.5; } }
        .pen-group { animation: spin 3s linear infinite; transform-origin: 160px 100px; }
        .force-arrow-up { animation: force-up 1.5s ease-in-out infinite; transform-origin: center; }
        .force-arrow-down { animation: force-down 1.5s ease-in-out infinite 0.75s; transform-origin: center; }
      `}</style>
      <svg viewBox="0 0 320 200" width="300" height="188" xmlns="http://www.w3.org/2000/svg">
        <rect x="120" y="152" width="80" height="14" rx="5" fill="#9ca3af"/>
        <rect x="130" y="146" width="60" height="12" rx="5" fill="#3b82f6" opacity="0.85"/>
        <text x="160" y="156" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">N</text>
        <g className="force-arrow-up">
          <line x1="145" y1="140" x2="145" y2="118" stroke="#3b82f6" strokeWidth="2" strokeDasharray="3 2" opacity="0.5"/>
          <polygon points="145,112 141,120 149,120" fill="#3b82f6" opacity="0.5"/>
          <line x1="175" y1="140" x2="175" y2="118" stroke="#3b82f6" strokeWidth="2" strokeDasharray="3 2" opacity="0.5"/>
          <polygon points="175,112 171,120 179,120" fill="#3b82f6" opacity="0.5"/>
        </g>
        <g className="force-arrow-down">
          <line x1="160" y1="78" x2="160" y2="100" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 2" opacity="0.4"/>
          <polygon points="160,106 156,98 164,98" fill="#ef4444" opacity="0.4"/>
        </g>
        <g className="pen-group">
          <rect x="150" y="84" width="20" height="18" rx="3" fill="#7c3aed"/>
          <ellipse cx="160" cy="84" rx="5" ry="3" fill="#a78bfa"/>
          <text x="160" y="97" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">S</text>
        </g>
        <text x="212" y="108" fontSize="10" fill="#3b82f6">repel ↑</text>
        <text x="212" y="88" fontSize="10" fill="#ef4444">gravity ↓</text>
        <text x="160" y="190" textAnchor="middle" fontSize="9" fill="#6b7280">same poles push apart → pen floats!</text>
      </svg>
    </div>
  )
}

// ── Animated illustration: Water Balloon Over Flame ──────────────────────────
function WaterBalloonAnimation() {
  return (
    <div className="relative w-full flex justify-center items-center" style={{ height: 200 }}>
      <style>{`
        @keyframes flicker2 {
          0%,100% { transform: scaleY(1) scaleX(1); opacity:1 }
          25% { transform: scaleY(1.15) scaleX(0.88); opacity:.9 }
          50% { transform: scaleY(0.9) scaleX(1.1); opacity:1 }
          75% { transform: scaleY(1.1) scaleX(0.92); opacity:.95 }
        }
        @keyframes heatRise {
          0% { opacity:0; transform: translateY(0) scaleX(1); }
          40% { opacity:0.4; }
          100% { opacity:0; transform: translateY(-28px) scaleX(1.3); }
        }
        @keyframes sootGrow {
          0%,40% { opacity:0; }
          60%,100% { opacity:0.55; }
        }
        .balloon-flame { animation: flicker2 0.65s ease-in-out infinite; transform-origin: bottom center; }
        .heat-wave1 { animation: heatRise 1.2s ease-out infinite; }
        .heat-wave2 { animation: heatRise 1.2s ease-out infinite 0.4s; }
        .heat-wave3 { animation: heatRise 1.2s ease-out infinite 0.8s; }
        .soot { animation: sootGrow 3s ease-in-out infinite; }
      `}</style>
      <svg viewBox="0 0 320 200" width="300" height="188" xmlns="http://www.w3.org/2000/svg">
        {/* Table */}
        <rect x="20" y="172" width="280" height="7" rx="3" fill="#d1d5db"/>
        {/* Candle */}
        <rect x="148" y="148" width="24" height="26" rx="3" fill="#fef9c3" stroke="#e5e7eb" strokeWidth="1"/>
        <rect x="158" y="144" width="4" height="8" rx="1" fill="#9ca3af"/>
        {/* Candle flame */}
        <g className="balloon-flame" style={{transformOrigin:'160px 142px'}}>
          <ellipse cx="160" cy="134" rx="7" ry="11" fill="#f97316" opacity="0.9"/>
          <ellipse cx="160" cy="138" rx="4.5" ry="6" fill="#fbbf24"/>
          <ellipse cx="160" cy="141" rx="2.5" ry="3" fill="#fef08a"/>
        </g>
        {/* Heat waves rising */}
        <ellipse cx="155" cy="118" rx="4" ry="7" fill="#f97316" opacity="0" className="heat-wave1"/>
        <ellipse cx="163" cy="112" rx="3" ry="6" fill="#fb923c" opacity="0" className="heat-wave2"/>
        <ellipse cx="158" cy="108" rx="3.5" ry="5" fill="#fbbf24" opacity="0" className="heat-wave3"/>
        {/* Balloon — water inside */}
        <ellipse cx="160" cy="72" rx="42" ry="48" fill="#93c5fd" opacity="0.7" stroke="#3b82f6" strokeWidth="1.5"/>
        {/* Water fill inside balloon */}
        <ellipse cx="160" cy="88" rx="36" ry="26" fill="#60a5fa" opacity="0.5"/>
        {/* Balloon knot */}
        <rect x="156" y="118" width="8" height="6" rx="2" fill="#3b82f6"/>
        {/* Soot mark at bottom of balloon where flame touches */}
        <ellipse cx="160" cy="117" rx="10" ry="4" fill="#374151" opacity="0" className="soot"/>
        {/* Heat arrows going INTO water */}
        <text x="200" y="96" fontSize="9" fill="#ef4444" fontWeight="bold">🔥→💧</text>
        <text x="160" y="192" textAnchor="middle" fontSize="9" fill="#6b7280">water absorbs the heat — balloon survives!</text>
        {/* Labels */}
        <text x="90" y="75" fontSize="8" fill="#3b82f6">💧 water</text>
        <text x="90" y="88" fontSize="8" fill="#3b82f6">inside</text>
      </svg>
    </div>
  )
}

// ── Animated illustration: Upside-Down Water Bottle ───────────────────────────
function WaterBottleAnimation() {
  return (
    <div className="relative w-full flex justify-center items-center" style={{ height: 200 }}>
      <style>{`
        @keyframes drip {
          0% { opacity:0; transform: translateY(0); }
          20% { opacity:0.8; }
          100% { opacity:0; transform: translateY(30px); }
        }
        @keyframes toothpickFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes airPush {
          0%,100% { opacity:0.2; transform: scaleY(1); }
          50% { opacity:0.5; transform: scaleY(1.15); }
        }
        .drip1 { animation: drip 2.5s ease-in infinite 0.5s; }
        .drip2 { animation: drip 2.5s ease-in infinite 1.4s; }
        .toothpick-anim { animation: toothpickFloat 2s ease-in-out infinite; }
        .air-arrow { animation: airPush 1.8s ease-in-out infinite; }
      `}</style>
      <svg viewBox="0 0 320 200" width="300" height="188" xmlns="http://www.w3.org/2000/svg">
        {/* Table surface */}
        <rect x="20" y="175" width="280" height="8" rx="3" fill="#d1d5db"/>
        {/* Upside-down bottle body */}
        <rect x="118" y="55" width="64" height="90" rx="8" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="2" opacity="0.85"/>
        {/* Water fill inside bottle */}
        <rect x="120" y="57" width="60" height="85" rx="6" fill="#60a5fa" opacity="0.45"/>
        {/* Bottle neck (at bottom since upside-down) */}
        <rect x="133" y="143" width="34" height="18" rx="4" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2"/>
        {/* Mesh over neck */}
        <rect x="131" y="158" width="38" height="5" rx="2" fill="#6b7280" opacity="0.7"/>
        <line x1="135" y1="158" x2="135" y2="163" stroke="#9ca3af" strokeWidth="1"/>
        <line x1="142" y1="158" x2="142" y2="163" stroke="#9ca3af" strokeWidth="1"/>
        <line x1="149" y1="158" x2="149" y2="163" stroke="#9ca3af" strokeWidth="1"/>
        <line x1="156" y1="158" x2="156" y2="163" stroke="#9ca3af" strokeWidth="1"/>
        <line x1="163" y1="158" x2="163" y2="163" stroke="#9ca3af" strokeWidth="1"/>
        {/* Air pressure arrows pushing UP */}
        <g className="air-arrow">
          <line x1="100" y1="172" x2="100" y2="155" stroke="#10b981" strokeWidth="2" strokeDasharray="3 2"/>
          <polygon points="100,150 96,158 104,158" fill="#10b981"/>
          <line x1="220" y1="172" x2="220" y2="155" stroke="#10b981" strokeWidth="2" strokeDasharray="3 2"/>
          <polygon points="220,150 216,158 224,158" fill="#10b981"/>
        </g>
        {/* Toothpick floating UP toward bottle bottom */}
        <g className="toothpick-anim">
          <line x1="140" y1="100" x2="180" y2="88" stroke="#d97706" strokeWidth="3" strokeLinecap="round"/>
        </g>
        {/* Labels */}
        <text x="75" y="148" fontSize="8" fill="#10b981" fontWeight="bold">air pressure</text>
        <text x="160" y="48" textAnchor="middle" fontSize="9" fill="#3b82f6">water stays in! 🙃</text>
        <text x="160" y="194" textAnchor="middle" fontSize="9" fill="#6b7280">mesh + air pressure hold the water</text>
      </svg>
    </div>
  )
}

const colorMap: Record<string, string> = {
  blue:   'bg-blue-100 text-blue-800 border-blue-200',
  green:  'bg-green-100 text-green-800 border-green-200',
  orange: 'bg-orange-100 text-orange-800 border-orange-200',
  purple: 'bg-purple-100 text-purple-800 border-purple-200',
  red:    'bg-red-100 text-red-800 border-red-200',
}

// ── Phases of the lab session ─────────────────────────────────────────────────
type Phase = 'predict' | 'observe' | 'reflect'

export function ScienceLabClient({
  lab,
  contentItemId,
  gradeBand,
}: {
  lab: ScienceLab
  contentItemId: string | null
  gradeBand?: 'g1-2' | 'g3-4' | null
}) {
  const router = useRouter()
  const storageKey = `kk_science_${lab.id}`
  const isG12 = gradeBand === 'g1-2'

  const isFireLab      = lab.title.toLowerCase().includes('fire') || lab.title.toLowerCase().includes('extinguisher')
  const isWaterBalloon = lab.title.toLowerCase().includes('balloon')
  const isWaterBottle  = !isWaterBalloon && (lab.title.toLowerCase().includes('water') || lab.title.toLowerCase().includes('bottle'))
  const isRefraction   = lab.title.toLowerCase().includes('refraction') || lab.title.toLowerCase().includes('mystery')
  // any other lab falls through to magnet defaults

  // Load saved state from localStorage
  const [phase, setPhase]               = useState<Phase>('predict')
  const [vote, setVote]                 = useState<'up' | 'side' | 'down' | null>(null)
  const [predictReason, setPredictReason] = useState('')
  const [observations, setObservations] = useState('')
  // Session-only unlock flags — not persisted, so each visit requires going through the phases
  const [observeUnlocked, setObserveUnlocked] = useState(false)
  const [reflectUnlocked, setReflectUnlocked] = useState(false)
  const [whatHappened, setWhatHappened] = useState('')
  const [whatILearned, setWhatILearned] = useState('')
  const [expandedVocab, setExpandedVocab] = useState<number | null>(null)
  const [showExplain, setShowExplain]   = useState(false)
  const [wonder, setWonder]             = useState('')
  const [ownExplain, setOwnExplain]     = useState('')

  // On mount, clear any stale localStorage for this lab so device-sharing
  // doesn't leak one student's answers to the next student.
  // Server is the only authoritative restore source (it's per user account).
  useEffect(() => {
    try { localStorage.removeItem(storageKey) } catch {}
  }, [storageKey])

  // Sync from server (overwrites localStorage with server truth)
  useEffect(() => {
    if (!contentItemId) return
    fetch(`/api/v1/sessions/${contentItemId}`)
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        const data = res?.data?.sessionData
        if (!data) return
        // phase intentionally not restored — always start at predict
        if (data.vote)          setVote(data.vote)
        if (data.predictReason) setPredictReason(data.predictReason)
        if (data.observations)  setObservations(data.observations)
        if (data.whatHappened) setWhatHappened(data.whatHappened)
        if (data.whatILearned) setWhatILearned(data.whatILearned)
        if (data.wonder)       setWonder(data.wonder)
        if (data.ownExplain)   setOwnExplain(data.ownExplain)
        localStorage.setItem(storageKey, JSON.stringify(data))
      })
      .catch(() => {})
  }, [contentItemId, storageKey])

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function save(updates: Record<string, unknown>) {
    try {
      const existing = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
      const merged = { ...existing, ...updates }
      localStorage.setItem(storageKey, JSON.stringify(merged))

      if (contentItemId) {
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(() => {
          const latest = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
          fetch(`/api/v1/sessions/${contentItemId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              progressPct: latest.phase === 'reflect' ? 100 : latest.phase === 'observe' ? 50 : 10,
              completed: latest.phase === 'reflect' && !!latest.whatILearned,
              sessionData: latest,
            }),
          }).catch(() => {})
        }, 800)
      }
    } catch {}
  }

  function handleVote(v: 'up' | 'side' | 'down') { setVote(v); save({ vote: v }) }
  function handlePredictReason(val: string)       { setPredictReason(val); save({ predictReason: val }) }
  function handleObservations(val: string) { setObservations(val); save({ observations: val }) }
  function handleWhatHappened(val: string) { setWhatHappened(val); save({ whatHappened: val }) }
  function handleWhatILearned(val: string) { setWhatILearned(val); save({ whatILearned: val }) }
  function handleWonder(val: string)       { setWonder(val);       save({ wonder: val }) }
  function handleOwnExplain(val: string)   { setOwnExplain(val);   save({ ownExplain: val }) }
  function goToPhase(p: Phase) { setPhase(p); save({ phase: p }) }

  // ── Per-lab content (direct if/else — no object key lookup) ─────────────────
  let labAnimation: React.ReactNode
  let setupCaption: string
  let predictionQ: string
  let voteUp:   { emoji: string; label: string }
  let voteSide: { emoji: string; label: string }
  let voteDown: { emoji: string; label: string }
  let observePlaceholder: string
  let causePlaceholder: string
  let predictionCorrectIsDown = false   // for water bottle: "stays in" = down vote

  // Reflect prompts — questions kids can't answer by copying the explanation
  let reflectSurpriseQ: string   // G1-2: what surprised you?
  let reflectWonderQ:   string   // all: what question do you still have?
  let reflectOwnQ:      string   // G3-4: explain in your OWN words (before seeing explanation)
  let reflectApplyQ:    string   // G3-4: apply it to a new situation

  if (isFireLab) {
    labAnimation       = <FireAnimation />
    setupCaption       = 'The teacher will tilt the mystery bowl toward the lit candles. Watch carefully!'
    predictionQ        = isG12 ? 'What do you think will happen to the candles?' : 'When CO₂ gas pours over the candles, what will happen and why?'
    voteUp             = { emoji: '🔥', label: 'They stay lit!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '💨', label: 'They go out' }
    observePlaceholder = 'What did YOUR EYES see? Describe the exact moment — in your own words!'
    causePlaceholder   = 'What do YOU think made it happen? It\'s OK to guess!'
    reflectSurpriseQ   = 'What surprised you the MOST about the demo? 😲'
    reflectWonderQ     = 'What is ONE question you still have after the experiment?'
    reflectOwnQ        = 'In your own words, why did the candles go out? (Don\'t look it up — think it through!)'
    reflectApplyQ      = 'If you wanted to put out a campfire safely, what from today\'s lab would you use and why?'
  } else if (isWaterBalloon) {
    labAnimation       = <WaterBalloonAnimation />
    setupCaption       = 'The teacher will hold a water-filled balloon over a candle flame. Watch carefully — will it pop?'
    predictionQ        = isG12
      ? 'What will happen when the teacher holds the water balloon over the flame?'
      : 'Will the water balloon pop over the flame? What do you think will happen to the heat — where will it go?'
    voteUp             = { emoji: '💥', label: 'It will POP!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🎈', label: 'It stays whole!' }
    observePlaceholder = 'What did YOUR EYES see? Describe what happened — in your own words!'
    causePlaceholder   = 'What do YOU think stopped the balloon from popping?'
    reflectSurpriseQ   = 'What surprised you the most — and what made you think the opposite was going to happen? 🎈'
    reflectWonderQ     = 'What is ONE question you still have after this experiment?'
    reflectOwnQ        = 'Where did the heat go? Explain in your own words without peeking!'
    reflectApplyQ      = 'How could a firefighter use this idea about water and heat to stay safer?'
    predictionCorrectIsDown = true
  } else if (isWaterBottle) {
    labAnimation       = <WaterBottleAnimation />
    setupCaption       = isG12 ? 'Watch the teacher flip the water bottle upside down. Will the water fall out?' : 'The teacher will flip a bottle of water upside down with mesh over the opening. Predict what happens!'
    predictionQ        = isG12 ? 'What will happen when the teacher flips the bottle upside down?' : 'When the bottle is flipped, will the water fall out? What force do you think holds it in?'
    voteUp             = { emoji: '💧', label: 'Water falls out' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🙃', label: 'Water stays in!' }
    observePlaceholder = 'What did YOUR EYES see? Describe what happened — in your own words!'
    causePlaceholder   = 'What do YOU think is holding the water in?'
    reflectSurpriseQ   = 'On a scale of 1–10, how surprised were you? And what did you expect to happen instead? 😮'
    reflectWonderQ     = 'What is ONE question you still have after this experiment?'
    reflectOwnQ        = 'Explain in your own words why the water did not fall out. Try to use the word "pressure"!'
    reflectApplyQ      = 'Name one place in real life where you\'ve seen something held in place by air or pressure — not from today\'s class!'
    predictionCorrectIsDown = true
  } else if (isRefraction) {
    labAnimation       = null
    setupCaption       = 'Watch carefully as the teacher places each object behind the water container. Things are not what they seem!'
    predictionQ        = isG12
      ? 'Can water make a straight pencil look bent, or make an arrow change direction?'
      : 'When light travels from air into water, what do you predict will happen to the objects behind the container?'
    voteUp             = { emoji: '✅', label: 'Yes — objects will look different!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '❌', label: 'No — they will look the same' }
    observePlaceholder = 'Describe what you saw with each object — in your own words. What looked strange?'
    causePlaceholder   = 'Why do you think the objects looked different through water?'
    reflectSurpriseQ   = 'Which object surprised you the most — the arrow, the pencil, or your drawing? Why that one? 🔍'
    reflectWonderQ     = 'What is ONE question you still have about light and water?'
    reflectOwnQ        = 'Without reading the explanation — try to describe in your own words why the arrow appeared to flip direction.'
    reflectApplyQ      = 'Think of something in everyday life where light might be tricking your eyes. Describe it!'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('food') || lab.title.toLowerCase().includes('detective') || lab.title.toLowerCase().includes('dairy') || lab.title.toLowerCase().includes('cream')) {
    labAnimation       = null
    setupCaption       = 'Watch your teacher mix cookie cream and real dairy cream with water. Observe carefully!'
    predictionQ        = isG12
      ? 'Do you think cookie cream and dairy cream will behave the same way in water?'
      : 'If we put cookie cream and dairy cream into water, will they behave the same way? What evidence do you predict you will see?'
    voteUp             = { emoji: '👍', label: 'They will behave the same!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🔍', label: 'They will be different!' }
    observePlaceholder = 'What did YOU see in each cup? Describe the differences — in your own words!'
    causePlaceholder   = 'Why do you think they behaved differently?'
    reflectSurpriseQ   = 'Did anything look different from what you expected? Describe that moment! 🍪'
    reflectWonderQ     = 'What is ONE question you still have about food science?'
    reflectOwnQ        = 'In your own words — why do you think one cream mixed with water and the other didn\'t?'
    reflectApplyQ      = 'Next time you\'re at a grocery store, how could you use what you learned today to compare two products?'
    predictionCorrectIsDown = true
  } else if (lab.title.toLowerCase().includes('color') || lab.title.toLowerCase().includes('potion') || lab.title.toLowerCase().includes('acid') || lab.title.toLowerCase().includes('indicator')) {
    labAnimation       = null
    setupCaption       = 'The teacher will pour each mystery liquid into the color indicator. Watch what happens!'
    predictionQ        = isG12
      ? 'What color do you think the purple liquid will turn when we add vinegar to it?'
      : 'When an acid meets the indicator, what do you predict will happen? When a base meets it?'
    voteUp             = { emoji: '🩷', label: 'Pink or Red' }
    voteSide           = { emoji: '🟣', label: 'Stays purple' }
    voteDown           = { emoji: '🔵', label: 'Blue or Green' }
    observePlaceholder = 'What color did you ACTUALLY see for each liquid? Describe it exactly!'
    causePlaceholder   = 'Why do you think different liquids made different colors?'
    reflectSurpriseQ   = 'Which color change surprised you the most — and what did you expect instead? 🎨'
    reflectWonderQ     = 'What is ONE question you still have about acids and bases?'
    reflectOwnQ        = 'In your own words — why did vinegar turn the indicator a different color from baking soda? (Try to use the word "acid" or "base"!)'
    reflectApplyQ      = 'If you had a mystery liquid at home, how would you test whether it\'s an acid or a base? What would you use?'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('lava') || lab.title.toLowerCase().includes('density') || lab.title.toLowerCase().includes('immiscib')) {
    labAnimation       = null
    setupCaption       = 'The teacher will drop colored vinegar into oil — watch what happens when it hits the baking soda!'
    predictionQ        = isG12
      ? 'What do you think will happen when we drop colored vinegar into the oil?'
      : 'Will the colored vinegar mix with the oil, sink through it, or something else? What do you predict?'
    voteUp             = { emoji: '🔼', label: 'It will float on top' }
    voteSide           = { emoji: '🤔', label: 'It will mix in' }
    voteDown           = { emoji: '🔽', label: 'It will sink through' }
    observePlaceholder = 'Describe exactly what you saw — where did the colored vinegar go? What happened when it reached the bottom?'
    causePlaceholder   = 'Why do you think the colored blobs moved up and then came back down?'
    reflectSurpriseQ   = 'What surprised you the most about the lava lamp experiment? 🌋'
    reflectWonderQ     = 'What is ONE question you still have about density or immiscible liquids?'
    reflectOwnQ        = 'In your own words — why did the colored liquid go UP through the oil, and then come back DOWN?'
    reflectApplyQ      = 'Where else in real life have you seen oil and water (or oil and liquid) refuse to mix? Describe one example!'
    predictionCorrectIsDown = true
  } else if (lab.title.toLowerCase().includes('invisible') || lab.title.toLowerCase().includes('lemon') || lab.title.toLowerCase().includes('spy') || lab.id.includes('invisible-ink')) {
    labAnimation       = null
    setupCaption       = 'The teacher will heat a blank piece of paper — watch a secret message appear from nowhere!'
    predictionQ        = isG12
      ? 'Do you think we can write a message that stays invisible until we want to reveal it?'
      : 'When we heat the paper with lemon juice writing on it, what do you predict will happen? Will the whole paper change, or just certain parts?'
    voteUp             = { emoji: '🔥', label: 'A hidden message appears!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '📄', label: 'Paper stays blank' }
    observePlaceholder = 'What did YOUR EYES see when the paper was heated? Describe exactly what appeared and where!'
    causePlaceholder   = 'Why do you think the message only showed up where the lemon juice was — and not everywhere?'
    reflectSurpriseQ   = 'What surprised you the most about the invisible ink experiment? 🍋'
    reflectWonderQ     = 'What is ONE question you still have about how heat changes things?'
    reflectOwnQ        = 'In your own words — why did the lemon juice message appear when we added heat? Try to use the word "evaporation"!'
    reflectApplyQ      = 'If you wanted to send a secret message to a friend, what would you use as invisible ink — and how would they reveal it?'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('slime') || lab.title.toLowerCase().includes('thermochrom') || lab.title.toLowerCase().includes('color chang') || lab.id.includes('color-changing-slime')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher knead a ball of slime — the color changes just from the heat of bare hands!'
    predictionQ        = isG12
      ? 'Do you think squeezing slime in your hands can actually change its color — without adding any dye?'
      : 'When we knead the slime in our warm hands, what color do you predict it will turn?'
    voteUp             = { emoji: '🌡️', label: 'Yes — the color changes!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🎨', label: 'Nothing will change' }
    observePlaceholder = 'What did YOUR EYES see when you kneaded the slime? What color did it turn?'
    causePlaceholder   = 'Why do you think the slime changed color — what was different about the slime after kneading it?'
    reflectSurpriseQ   = 'What surprised you the most about the color-changing slime? 🌡️'
    reflectWonderQ     = 'What is ONE question you still have about how temperature can change things?'
    reflectOwnQ        = 'In your own words — why did the slime change color when you kneaded it? Try to use the word "thermochromism"!'
    reflectApplyQ      = 'Where else in real life have you seen something change because of temperature? Describe one example!'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('nail') || lab.title.toLowerCase().includes('screw') || lab.title.toLowerCase().includes('fastener') || lab.id.includes('nails-screws')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher hammer a nail AND twist in a screw — which one takes more effort to put in?'
    predictionQ        = isG12
      ? 'Which do you think will hold a heavy object better — a nail or a screw?'
      : 'When we hang a weight from a nail vs. a screw, which one will stay in longer? What is it about the screw\'s design that might make a difference?'
    voteUp             = { emoji: '🔨', label: 'The nail holds better!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🔩', label: 'The screw holds better!' }
    observePlaceholder = 'What did YOUR EYES see? Which fastener moved first? Describe exactly what happened!'
    causePlaceholder   = 'Why do you think the screw (or nail) held better? What is different about their designs?'
    reflectSurpriseQ   = 'What surprised you the most — was it the insertion, the grip test, or the removal? 🔩'
    reflectWonderQ     = 'What is ONE question you still have about fasteners or force?'
    reflectOwnQ        = 'In your own words — why does the thread on a screw make it grip better than a nail? Try to use the word "friction"!'
    reflectApplyQ      = 'Look around at home tonight — find ONE thing held together with a screw and explain WHY a screw was used instead of a nail for that job.'
    predictionCorrectIsDown = true
  } else if (lab.title.toLowerCase().includes('ramp') || lab.id.includes('ramp')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher roll a car down a LOW ramp, then a HIGH ramp — which one travels farther?'
    predictionQ        = isG12
      ? 'If we roll the same car down a HIGH ramp and a LOW ramp, which ramp do you think makes the car go farther?'
      : 'When we change the ramp from low to steep, what do you predict will happen to the car\'s speed and distance — and WHY?'
    voteUp             = { emoji: '📐', label: 'High ramp — farther!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '📏', label: 'Same distance either way' }
    observePlaceholder = 'What did YOUR EYES see? Which ramp made the car go farther — and by how much?'
    causePlaceholder   = 'Why do you think the high ramp made a difference? What do you think changed about the car\'s movement?'
    reflectSurpriseQ   = 'What surprised you the most about the ramp experiment? 🚗'
    reflectWonderQ     = 'What is ONE question you still have about ramps or force?'
    reflectOwnQ        = 'In your own words — why does a steeper ramp make the car go faster? Try to use the words "inclined plane" or "force"!'
    reflectApplyQ      = 'Find ONE ramp in your school or neighbourhood. Describe where it is and what job it does — moving things UP or DOWN?'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('gear') || lab.id.includes('gear')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher connect two paper cup gears and turn one — which way does the other spin?'
    predictionQ        = isG12
      ? 'If the teacher turns Gear A clockwise, which way do you think Gear B will turn?'
      : 'When a small gear drives a large gear, will the large gear turn faster or slower — and in which direction?'
    voteUp             = { emoji: '🔄', label: 'Same direction!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '↩️', label: 'Opposite direction!' }
    observePlaceholder = 'What did YOUR EYES see? Which way did each gear turn? Did the size of the gear change how fast it spun?'
    causePlaceholder   = 'Why do you think the gears turned in opposite directions? What do the TEETH have to do with it?'
    reflectSurpriseQ   = 'What surprised you the most about how gears work? ⚙️'
    reflectWonderQ     = 'What is ONE question you still have about gears or rotation?'
    reflectOwnQ        = isG12
      ? 'In your own words — why do two connected gears spin in opposite directions? Try to use the word "teeth"!'
      : 'In your own words — how does changing the SIZE of a gear change how fast it spins? Use the words "gear ratio" or "teeth"!'
    reflectApplyQ      = 'Find ONE machine in your home or school that uses gears or wheels. Describe where it is and what job the gears do!'
    predictionCorrectIsDown = true
  } else if (lab.title.toLowerCase().includes('instant ice') || lab.title.toLowerCase().includes('supercool') || lab.id.includes('instant-ice')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher take a bottle of water out of the freezer. It is colder than ice — but still liquid! What happens when it touches an ice cube?'
    predictionQ        = isG12
      ? 'The teacher pours very cold water, still liquid, onto an ice cube. What do you think will happen?'
      : 'Water below 32°F (0°C) is poured over an ice cube. Will it freeze immediately, freeze slowly, or stay liquid — and what do you think triggers it?'
    voteUp             = { emoji: '⚡', label: 'Freezes instantly!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '💧', label: 'Stays liquid / slow' }
    observePlaceholder = 'What did YOUR EYES see? What did the water look like before? What happened when it touched the ice, and how fast?'
    causePlaceholder   = 'Why do you think the water froze so fast? What gave it a starting point?'
    reflectSurpriseQ   = 'What surprised you the most about the instant ice? 🧊'
    reflectWonderQ     = 'What is ONE question you still have about freezing or ice crystals?'
    reflectOwnQ        = isG12
      ? 'In your own words — why did the water turn to ice when it touched the ice cube? Try the words "ice crystal" and "starting point"!'
      : 'In your own words — how can water be colder than freezing and still stay liquid, and what makes it freeze instantly? Use the words "supercooled" and "ice crystal"!'
    reflectApplyQ      = 'Where have you seen ice or frost start from one spot and spread? Describe it!'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('rises') || lab.title.toLowerCase().includes('convection') || lab.id.includes('hot-rises')) {
    labAnimation       = null
    setupCaption       = isG12
      ? 'Watch the teacher drop red food color in hot water and blue in cold water. Which spreads out faster?'
      : 'Watch the teacher lift hot red water into a straw, then dip it deep into cold blue water. Will the colors stay layered or mix?'
    predictionQ        = isG12
      ? 'The teacher drops food color into a cup of HOT water and a cup of COLD water — without stirring. Which one do you think will spread out faster?'
      : 'Hot red water is lifted into a straw, then the straw is lowered into cold blue water. Do the red and blue stay in layers or mix together — and why?'
    voteUp             = isG12
      ? { emoji: '🔥', label: 'Hot water — faster!' }
      : { emoji: '🥞', label: 'Stay in layers!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = isG12
      ? { emoji: '🧊', label: 'Cold water — faster!' }
      : { emoji: '🌀', label: 'They mix together!' }
    observePlaceholder = 'What did YOUR EYES see? Where did the red and blue water go? Did they stay separate or mix?'
    causePlaceholder   = 'Why do you think hot water behaves differently from cold water? Think about how the tiny molecules are moving!'
    reflectSurpriseQ   = 'What surprised you the most about the red and blue water? 🌡️'
    reflectWonderQ     = 'What is ONE question you still have about hot and cold water or air?'
    reflectOwnQ        = isG12
      ? 'In your own words — when the cold water was on top of the hot water, why did the colors mix? Try the words "rise" and "sink"!'
      : 'In your own words — why does hot water rise and cold water sink? Use the words "molecules" and "density"!'
    reflectApplyQ      = 'Think about an igloo, a house, or a hot air balloon. Where does the warm air go — and how do people use that? Describe it!'
    predictionCorrectIsDown = false
  } else if (lab.title.toLowerCase().includes('insulation') || lab.title.toLowerCase().includes('igloo') || lab.id.includes('insulation')) {
    labAnimation       = null
    setupCaption       = 'Watch the teacher put ice in a ceramic mug and a foam cup — then place both near a heater. Which ice melts first?'
    predictionQ        = isG12
      ? 'If the teacher puts ice in a ceramic mug and a foam cup near a heater, which cup do you think will melt the ice faster?'
      : 'The ceramic mug and foam cup both hold ice near a heater. Which melts faster — and what does that tell us about how heat moves through each material?'
    voteUp             = { emoji: '☕', label: 'Ceramic — melts faster!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '🧊', label: 'Foam — melts faster!' }
    observePlaceholder = 'What did YOUR EYES see? Which cup had more melted ice — and could you feel a difference on the outside of each cup?'
    causePlaceholder   = 'Why do you think the ceramic let heat in faster? What is INSIDE the foam that slows heat down?'
    reflectSurpriseQ   = 'What surprised you the most about the ice experiment? 🏔️'
    reflectWonderQ     = 'What is ONE question you still have about insulation or heat transfer?'
    reflectOwnQ        = isG12
      ? 'In your own words — why did one cup keep the ice colder than the other? What is INSIDE that cup that makes the difference?'
      : 'In your own words — how does an igloo made of ICE and SNOW actually keep people WARM inside? Use the words "air pockets" and "insulation"!'
    reflectApplyQ      = 'Find ONE thing at home that uses insulation to keep something warm or cold. Describe what it is and how it works!'
    predictionCorrectIsDown = false
  } else {
    // magnet / fallback
    labAnimation       = <MagnetAnimation />
    setupCaption       = 'The teacher will hold a pen between two ring magnets without touching. Watch closely!'
    predictionQ        = isG12 ? 'Can a pen really float in mid-air using only magnets?' : 'Can magnets repel strongly enough to overcome gravity? What would need to be true?'
    voteUp             = { emoji: '👍', label: 'Yes — it will float!' }
    voteSide           = { emoji: '🤔', label: "I'm not sure…" }
    voteDown           = { emoji: '👎', label: 'No, it will fall' }
    observePlaceholder = 'What did YOUR EYES see? Describe what happened — in your own words!'
    causePlaceholder   = 'What do YOU think is making this work?'
    reflectSurpriseQ   = 'What surprised you the most about this demo? 🧲'
    reflectWonderQ     = 'What is ONE question you still have about magnets?'
    reflectOwnQ        = 'In your own words — why does the pen stay floating? Try to use the word "force"!'
    reflectApplyQ      = 'Think of one place in real life where magnets are used in a surprising way. Describe it!'
  }

  const voteOptions = { up: voteUp, side: voteSide, down: voteDown }

  // G1-2 sees first 3 vocab words; G3-4 sees all
  const vocabToShow = isG12 ? lab.vocab.slice(0, 3) : lab.vocab
  // G1-2 sees first 2 discussion questions; G3-4 sees all
  const questionsToShow = isG12 ? lab.discussionQuestions.slice(0, 2) : lab.discussionQuestions

  return (
    <div className="min-h-screen bg-teal-50 flex flex-col">
      {/* Header */}
      <header className="bg-teal-600 text-white px-4 py-4 flex items-center gap-3 shrink-0">
        <button onClick={() => router.back()} className="text-teal-200 text-2xl">←</button>
        <div className="flex-1 min-w-0">
          <h1 className="font-black text-lg truncate">🔬 {lab.title}</h1>
          <p className="text-teal-200 text-xs">{lab.conceptShort}</p>
        </div>
        {gradeBand && (
          <span className="text-xs font-bold bg-teal-500 px-2 py-1 rounded-xl shrink-0">
            {gradeBand.toUpperCase()}
          </span>
        )}
      </header>

      {/* Phase tabs — sequentially unlocked */}
      <div className="flex bg-teal-700 px-4 gap-1 shrink-0">
        {([
          { id: 'predict', label: '🤔 Predict', unlocked: true },
          { id: 'observe', label: '👀 Observe', unlocked: observeUnlocked },
          { id: 'reflect', label: '💡 Reflect', unlocked: reflectUnlocked },
        ] as { id: Phase; label: string; unlocked: boolean }[]).map(tab => (
          <button
            key={tab.id}
            onClick={() => tab.unlocked && goToPhase(tab.id)}
            className={`flex-1 py-2.5 text-xs font-black rounded-t-xl transition-all
              ${phase === tab.id
                ? 'bg-teal-50 text-teal-700'
                : tab.unlocked
                  ? 'text-teal-300 hover:text-white'
                  : 'text-teal-800 cursor-not-allowed opacity-40'}`}
          >
            {tab.label}
            {!tab.unlocked && ' 🔒'}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5 flex flex-col gap-4 overflow-y-auto">

        {/* ── PREDICT phase ─────────────────────────────────────────────────── */}
        {phase === 'predict' && (
          <>
            {/* Animation preview */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 overflow-hidden">
              {labAnimation}
              <p className="text-xs text-center text-gray-500 pb-3 px-4">
                {setupCaption}
              </p>
            </div>

            {/* Prediction vote */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
              <p className="font-black text-gray-800 mb-1">Make your prediction!</p>
              <p className="text-sm text-gray-600 mb-4">{predictionQ}</p>
              <div className="flex gap-2">
                {(['up', 'side', 'down'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => handleVote(v)}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border-2 font-bold text-xs transition-all active:scale-95
                      ${vote === v
                        ? 'border-teal-500 bg-teal-50 text-teal-700 scale-105'
                        : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}
                  >
                    <span className="text-2xl">{voteOptions[v].emoji}</span>
                    <span className="leading-tight text-center px-1">{voteOptions[v].label}</span>
                  </button>
                ))}
              </div>
              {vote && (
                <div className="mt-4">
                  <p className="text-sm font-bold text-gray-700 mb-1">
                    Why do you think so? <span className="text-gray-400 font-normal">(write at least a few words to unlock the demo)</span>
                  </p>
                  <textarea
                    value={predictReason}
                    onChange={e => handlePredictReason(e.target.value)}
                    placeholder={isG12
                      ? 'Write your reason here — what made you choose that answer?'
                      : 'Explain your thinking — what do you know about these materials that led to your prediction?'}
                    rows={3}
                    className="w-full border-2 border-teal-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:border-teal-500"
                  />
                  {predictReason.trim().length >= 5
                    ? <p className="mt-1 text-xs text-teal-600 font-semibold">✅ Nice reasoning! Observe tab is now unlocked.</p>
                    : <p className="mt-1 text-xs text-gray-400">Keep writing — Observe unlocks once you&apos;ve explained your thinking.</p>
                  }
                </div>
              )}
            </div>

            {/* Vocab preview — G1-2 gets 3 words, G3-4 gets all */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
              <p className="font-black text-gray-800 mb-3">
                📚 {isG12 ? 'Science words' : 'Science words to know'}
              </p>
              <div className="flex flex-col gap-2">
                {vocabToShow.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => setExpandedVocab(expandedVocab === i ? null : i)}
                    className={`text-left rounded-xl border px-3 py-2.5 transition-all ${colorMap[v.color] ?? colorMap.blue}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{v.word}</span>
                      <span className="text-xs opacity-60">{expandedVocab === i ? '▲' : '▼'}</span>
                    </div>
                    {expandedVocab === i && (
                      <p className="text-xs mt-1 leading-relaxed opacity-80">{v.definition}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                if (vote && predictReason.trim().length >= 5) {
                  setObserveUnlocked(true)
                  goToPhase('observe')
                }
              }}
              disabled={!vote || predictReason.trim().length < 5}
              className={`text-white font-black py-4 rounded-2xl text-lg transition-all shadow
                ${vote && predictReason.trim().length >= 5
                  ? 'bg-teal-600 active:scale-95'
                  : 'bg-gray-300 cursor-not-allowed'}`}
            >
              {!vote ? 'Make your prediction first ☝️' : predictReason.trim().length < 5 ? 'Explain your thinking to continue ✍️' : 'Ready for the demo! 👀'}
            </button>
          </>
        )}

        {/* ── OBSERVE phase ─────────────────────────────────────────────────── */}
        {phase === 'observe' && (
          <>
            <div className="bg-teal-100 border border-teal-300 rounded-2xl px-4 py-3">
              <p className="text-teal-800 text-sm font-bold">
                {isG12 ? '👀 Watch and tell us what you see!' : '👀 Watch the demo carefully — then fill this in!'}
              </p>
              {vote && (
                <p className="text-teal-700 text-xs mt-1">
                  Your prediction: {voteOptions[vote].emoji} {voteOptions[vote].label}
                </p>
              )}
            </div>

            {/* Observation notes */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
              <label className="block font-black text-gray-800 mb-2">
                🔭 {isG12 ? 'What did you see?' : 'What did you see happen?'}
              </label>
              {!isG12 && (
                <p className="text-xs text-gray-500 mb-2">Write down exactly what you observed — even the small details!</p>
              )}
              <textarea
                value={observations}
                onChange={e => handleObservations(e.target.value)}
                placeholder={observePlaceholder}
                rows={isG12 ? 3 : 4}
                className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
              />
            </div>

            {/* What caused it — G3-4 only gets the deeper "why" prompt */}
            {!isG12 && (
              <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                <label className="block font-black text-gray-800 mb-2">
                  🤔 What do you think caused it?
                </label>
                <p className="text-xs text-gray-500 mb-2">Try to explain in your own words — it&apos;s OK if you&apos;re not sure yet!</p>
                <textarea
                  value={whatHappened}
                  onChange={e => handleWhatHappened(e.target.value)}
                  placeholder={causePlaceholder}
                  rows={4}
                  className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            )}

            {/* G1-2 gets a simpler "why" prompt */}
            {isG12 && (
              <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                <label className="block font-black text-gray-800 mb-2">
                  🤔 Why do you think that happened?
                </label>
                <textarea
                  value={whatHappened}
                  onChange={e => handleWhatHappened(e.target.value)}
                  placeholder={causePlaceholder}
                  rows={3}
                  className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            )}

            <button
              onClick={() => {
                if (observations.trim().length >= 10) {
                  setReflectUnlocked(true)
                  goToPhase('reflect')
                }
              }}
              disabled={observations.trim().length < 10}
              className={`text-white font-black py-4 rounded-2xl text-lg transition-all shadow
                ${observations.trim().length >= 10
                  ? 'bg-teal-600 active:scale-95'
                  : 'bg-gray-300 cursor-not-allowed'}`}
            >
              {observations.trim().length < 10 ? 'Write what you observed to continue ✍️' : 'See the explanation 💡'}
            </button>
          </>
        )}

        {/* ── REFLECT phase ─────────────────────────────────────────────────── */}
        {phase === 'reflect' && (
          <>
            {/* Prediction result */}
            {vote && (
              <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                <p className="font-black text-gray-800 mb-2">🎯 Your prediction</p>
                <div className={`rounded-xl px-4 py-3 border-2 ${
                  (predictionCorrectIsDown ? vote === 'down' : vote === 'up')
                    ? 'bg-green-50 border-green-300 text-green-800'
                    : vote === 'side'
                    ? 'bg-yellow-50 border-yellow-300 text-yellow-800'
                    : 'bg-orange-50 border-orange-300 text-orange-800'
                }`}>
                  <p className="font-bold text-sm">{voteOptions[vote].emoji} {voteOptions[vote].label}</p>
                  <p className="text-xs mt-1">
                    {(predictionCorrectIsDown ? vote === 'down' : vote === 'up')
                      ? '✅ You were right! Great scientific instincts.'
                      : vote === 'side'
                      ? '🙌 You kept an open mind — that\'s what scientists do!'
                      : '🤩 It surprised you! That\'s science — it doesn\'t always do what we expect.'}
                  </p>
                </div>
              </div>
            )}

            {/* ── YOUR OWN THINKING — must come BEFORE seeing the explanation ── */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
              <p className="text-amber-800 text-sm font-bold">
                ✍️ Answer these questions in your own words — BEFORE reading the explanation below!
              </p>
              <p className="text-amber-700 text-xs mt-1">
                There are no wrong answers here. Just think for yourself!
              </p>
            </div>

            {/* Surprise question — both grades */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
              <label className="block font-black text-gray-800 mb-2">
                {reflectSurpriseQ}
              </label>
              <textarea
                value={whatILearned}
                onChange={e => handleWhatILearned(e.target.value)}
                placeholder="Write what YOU noticed — not what you think the answer should be!"
                rows={isG12 ? 2 : 3}
                className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
              />
            </div>

            {/* G3-4: own explanation — before seeing the science */}
            {!isG12 && (
              <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                <label className="block font-black text-gray-800 mb-1">
                  🧠 {reflectOwnQ}
                </label>
                <p className="text-xs text-gray-400 mb-2">Don&apos;t peek at the explanation yet — use what you saw and what you already know!</p>
                <textarea
                  value={ownExplain}
                  onChange={e => handleOwnExplain(e.target.value)}
                  placeholder="My thinking: …"
                  rows={4}
                  className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            )}

            {/* Wonder question — both grades */}
            <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
              <label className="block font-black text-gray-800 mb-2">
                🌟 {reflectWonderQ}
              </label>
              <textarea
                value={wonder}
                onChange={e => handleWonder(e.target.value)}
                placeholder="I still wonder about…"
                rows={2}
                className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
              />
            </div>

            {/* Unlock explanation — gated until they've written something */}
            {!showExplain ? (
              <button
                onClick={() => setShowExplain(true)}
                disabled={(whatILearned.trim().length + wonder.trim().length) < 15}
                className="w-full bg-teal-600 disabled:bg-teal-200 disabled:text-teal-400 text-white font-black py-4 rounded-2xl text-base active:scale-95 transition-all shadow"
              >
                {(whatILearned.trim().length + wonder.trim().length) < 15
                  ? '✏️ Write your answers above first…'
                  : '🔬 Now see the science explanation →'}
              </button>
            ) : (
              <>
                {/* The science explanation */}
                <div className="bg-white rounded-2xl shadow-sm border border-teal-200 overflow-hidden">
                  <div className="bg-teal-600 px-5 py-3">
                    <p className="text-white font-black">{isG12 ? '🧠 What really happened?' : '🧠 The Science Explained'}</p>
                    <p className="text-teal-200 text-xs mt-0.5">Now compare this to what you wrote above!</p>
                  </div>
                  <div className="px-5 pb-5 pt-4">
                    <p className="text-gray-700 text-sm leading-relaxed">{lab.kidExplanation}</p>
                    <div className="mt-4 flex flex-col gap-2">
                      {lab.realWorld.map((r, i) => (
                        <div key={i} className="text-sm text-gray-600 bg-teal-50 rounded-xl px-3 py-2">{r}</div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* G3-4: apply it question — AFTER seeing the explanation */}
                {!isG12 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                    <label className="block font-black text-gray-800 mb-1">
                      🚀 {reflectApplyQ}
                    </label>
                    <p className="text-xs text-gray-400 mb-2">Use what you just read to answer a NEW situation!</p>
                    <textarea
                      value={whatHappened}
                      onChange={e => handleWhatHappened(e.target.value)}
                      placeholder="My answer: …"
                      rows={3}
                      className="w-full border-2 border-teal-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-teal-500 resize-none"
                    />
                  </div>
                )}

                {/* Discussion questions */}
                {questionsToShow.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-teal-100 p-5">
                    <p className="font-black text-gray-800 mb-3">💬 {isG12 ? 'Talk about this with a friend!' : 'Discussion questions'}</p>
                    <div className="flex flex-col gap-2">
                      {questionsToShow.map((q, i) => (
                        <div key={i} className="bg-teal-50 border border-teal-100 rounded-xl px-3 py-2.5">
                          <p className="text-sm text-gray-700 font-semibold">{i + 1}. {q.question}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => router.push('/dashboard')}
                  className="bg-teal-600 text-white font-black py-4 rounded-2xl text-lg active:scale-95 transition-all shadow"
                >
                  ← Back to Dashboard
                </button>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
