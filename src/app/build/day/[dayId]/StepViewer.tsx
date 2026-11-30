'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { GradeBand } from '@/lib/db/schema'

export interface StepData {
  emoji: string
  title: string
  text: string
  tip?: string
}

interface Props {
  contentItemId: string
  dayId: string
  title: string
  theme: string
  stepUrls: string[]
  steps?: StepData[]
  initialStep: number
  completed: boolean
  gradeBand: GradeBand | null
  startWithSetup?: boolean
  backHref?: string
}

// Renders step text with proper alignment for numbered lists, checkboxes, and paragraphs
function StepText({ text, isG12 }: { text: string; isG12: boolean }) {
  const sz = isG12 ? 'text-base' : 'text-sm'
  const lines = text.split('\n')

  return (
    <div className={`${sz} text-gray-700 leading-relaxed flex flex-col gap-1.5`}>
      {lines.map((line, i) => {
        // Blank line → visible paragraph gap
        if (!line.trim()) return <div key={i} className="h-2" />

        // Numbered list item: "1. ..." or "2. ..."
        const numMatch = line.match(/^(\d+\.)\s*(.*)$/)
        if (numMatch) {
          return (
            <div key={i} className="flex gap-2 items-start">
              <span className="flex-shrink-0 font-bold text-orange-500 w-5 text-right mt-px">{numMatch[1]}</span>
              <span className="flex-1">{numMatch[2]}</span>
            </div>
          )
        }

        // Checkbox: "□ ..."
        if (line.startsWith('□')) {
          return (
            <div key={i} className="flex gap-2 items-start pl-7">
              <span className="flex-shrink-0 mt-px">□</span>
              <span className="flex-1">{line.slice(1).trim()}</span>
            </div>
          )
        }

        // Section header: first word is ALL-CAPS (3+ letters) and line contains : or —
        const firstWord = line.split(/[\s:—]/)[0]
        if (firstWord.length >= 3 && firstWord === firstWord.toUpperCase() && /[A-Z]{3}/.test(firstWord) && /[:—]/.test(line)) {
          return <p key={i} className="font-bold text-gray-900 mt-2 mb-0.5">{line}</p>
        }

        return <p key={i}>{line}</p>
      })}
    </div>
  )
}

// Instructor prep data keyed by title keyword
const PREP_INFO: Record<string, { image?: string; steps: string[]; warning: string }> = {
  'Cable Car': {
    image: '/images/build/cable-car/zipline_setup.png',
    warning: '⚠️ Set up zip lines BEFORE kids arrive. String must be pulled TIGHT — no sag!',
    steps: [
      'Set up 2 zip lines. HIGH end: tie string to the very top of the tall brown dining chair back.',
      'LOW end: tie string to the seat of the small pink kids chair. Big height difference is essential.',
      'Pull string TIGHT — no sag at all. A saggy line = cups that stop halfway.',
      'Thread 7 wide straws onto EACH line BEFORE tying the far end.',
      'Test with rocks: add one at a time until cup slides all the way. Note the minimum count as your class threshold.',
      'Have your demo cable car built and ready. 2 groups of 6–7 kids per zip line.',
    ],
  },
  'Well Pulley': {
    image: '/images/build/well-pulley/setup.svg',
    warning: '⚠️ Pre-cut ALL materials before kids arrive — cutting cardboard mid-class kills momentum!',
    steps: [
      'Cut 2 large corrugated cardboard pieces (~20×30 cm) per group of 2–3 students.',
      'Cut 1 flat cardboard square (~15×15 cm) per group for the base.',
      'Cut string to 40 cm per group. Cut crank strips: 2 cm × 15 cm from cardstock.',
      'Cut small corrugated pieces (~8×12 cm) for the bucket, one per group.',
      'Bag materials per group and place on desks. Have pennies, tape & scissors accessible.',
      'Build one complete demo well yourself so you can troubleshoot (skewer must spin freely!).',
      'Write a 2-column crank-count chart on the board: "Empty" and "3 Pennies" columns.',
    ],
  },
  'Seesaw': {
    image: '/images/build/seesaw/step-01.svg',
    warning: '⚠️ Pre-score and pre-cut ALL cardstock pieces before class — folding scored lines is fast, cutting mid-class is not!',
    steps: [
      'Pre-cut: 1 beam (30×5 cm), 1 triangle fulcrum with scored base tab, 1 base (20×15 cm), 2 seat squares (5×5 cm) per group.',
      'Mark the CENTRE of the beam clearly with a pencil line — the fulcrum must sit exactly at the centre mark.',
      'Have pennies, coins, erasers, and small rocks ready as test weights.',
      'Place materials in a small bag or pile per group. Tape and scissors at each station.',
      'Build your own demo seesaw and test it — confirm it tips left/right freely before kids arrive.',
      'Write on the board: BEAM | FULCRUM | LOAD — so kids have the vocabulary as they build.',
    ],
  },
  'Balance Scale': {
    image: '/images/build/balance-scale/step-01.svg',
    warning: '⚠️ Pre-cut all materials and strings to EQUAL lengths — unequal strings mean one pan always hangs lower and every measurement is wrong!',
    steps: [
      'Pre-cut 1 cardstock base rectangle (~20 × 15 cm) per kid — the stable platform the uprights sit on.',
      'Pre-cut 6 string pieces (15 cm each) per kid — 3 per pan, 2 pans. All strings MUST be the same length.',
      'Pre-cut 2 cardstock circle pans per kid — both pans must be the same size and material.',
      'Have 3 popsicle sticks per kid: 2 uprights (taped side-by-side at base centre, tiny gap between them) and 1 horizontal beam.',
      'Build your own demo balance scale and verify: beam pivots freely in the gap between the uprights, empty pans hang level.',
      'Write on the board: BEAM | FULCRUM | PIVOT | PRECISION — for vocabulary reference.',
    ],
  },
  'Paper Fan': {
    warning: '⚠️ Pre-cut all materials before class. Test that the skewer spins freely inside the cup before kids start!',
    steps: [
      'Per student: 1 sheet of paper (for fan blade), 1 bamboo skewer, 1 paper cup, 1 strip of paper (~2 cm wide), string (~30 cm), tape, scissors.',
      'Pre-draw the fan blade shape on paper for G1-2 kids so they just need to cut it out.',
      'Test that the skewer pokes cleanly through the paper cup top without splitting — use a sharp point.',
      'Cut string to 30 cm per student and pre-tie a loop at one end.',
      'Have a completed demo fan ready so kids can see the finished product and how it spins.',
    ],
  },
  'Marble Run': {
    warning: '⚠️ Build your demo marble run the night before and test it at least 5 times. Know every failure point before class starts!',
    steps: [
      'Per kid (G1-2): 4 cardstock sheets, 3 pre-cut cardboard strips (~3 cm wide), 1 paper cup, scissors, tape, 1 marble.',
      'Per kid (G3-4): 4 cardstock sheets, 1 corrugated paper strip, 1 paper cup, 2 straws, 1 ice cream stick, scissors, tape, 1 marble.',
      'Pre-cut cardboard shelf strips to 3 cm wide — one per shelf. Pre-cut wall strips from Sheet 3 for G1-2.',
      'Test all marbles before class — a misshapen marble will stop on every ramp.',
      'Build your own demo: G1-2 box with 3 alternating shelves + catcher. G3-4 winding run with curve, obstacle, and catcher.',
      'Set up a class chart on the board — G1-2: Name | Reached catcher? | After fix? G3-4: Name | Req. met? | Time (seconds).',
      'COLLECT ALL MARBLES before clean-up — marbles on the floor are a serious slip hazard.',
    ],
  },
  'Catapult': {
    warning: '⚠️ A tennis ball is heavy — it can sting. Never allow students to aim at people. Set a clear launch line before class!',
    steps: [
      'Per student: 8 popsicle sticks, 3 rubber bands, 1 bottle cap, 1 turkey tennis ball (tennis ball with felt feathers attached), tape. 4 sticks make the criss-cross base, 4 make the criss-cross top (same way). Prep a few spare sticks in case of breakage.',
      'Check the felt feathers are glued or taped firmly on every turkey tennis ball so they stay on in flight.',
      'Set up 3 paper cups per kid as targets — closest cup 1 point, middle cup 2 points, farthest cup 3 points. Put a cardboard box behind the cups as a backstop to catch misses.',
      'Mark a tape launch line on the floor — all students must stay behind it for every launch.',
      'Build your own demo catapult and test it with a turkey tennis ball. Know the approximate pull-back for the cup targets.',
      'Have a completed demo catapult ready so kids can see the finished product and how it launches.',
      'For the challenge: who can score the most points in 5 launches? Closest cup 1 point, middle cup 2 points, farthest cup 3 points. Kids can press more or less to tune the launch.',
    ],
  },
}

export function StepViewer({ contentItemId, dayId, title, theme, stepUrls, steps, initialStep, completed, gradeBand, startWithSetup = true, backHref = '/teacher' }: Props) {
  const router = useRouter()
  const [step, setStep]         = useState(Math.max(0, initialStep))
  const [isDone, setIsDone]     = useState(completed)
  const [saving, setSaving]     = useState(false)
  // Detect if this build has instructor prep
  const prepKey = Object.keys(PREP_INFO).find(k => title.includes(k))
  const prep = prepKey ? PREP_INFO[prepKey] : null

  // Auto-open setup panel only when explicitly requested (Setup sidebar item)
  const [showPrep, setShowPrep] = useState(!!(prep && startWithSetup))

  const totalSteps = steps?.length ?? stepUrls.length

  const saveProgress = useCallback(async (stepIndex: number, done: boolean) => {
    setSaving(true)
    try {
      await fetch(`/api/v1/sessions/${contentItemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lastStepIndex: stepIndex,
          progressPct: Math.round((stepIndex / Math.max(totalSteps - 1, 1)) * 100),
          completed: done,
        }),
      })
    } finally {
      setSaving(false)
    }
  }, [contentItemId, totalSteps])

  async function goNext() {
    if (step < totalSteps - 1) {
      const next = step + 1
      setStep(next)
      await saveProgress(next, false)
    } else {
      setIsDone(true)
      await saveProgress(step, true)
    }
  }

  async function goPrev() {
    if (step > 0) {
      const prev = step - 1
      setStep(prev)
      await saveProgress(prev, false)
    }
  }

  async function startOver() {
    setStep(0)
    setIsDone(false)
    await saveProgress(0, false)
  }

  if (isDone) {
    return (
      <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-7xl mb-4">🎉</div>
        <h1 className="text-3xl font-black text-orange-700 mb-2">Amazing Build!</h1>
        <p className="text-gray-600 mb-6">You completed <strong>{title}</strong></p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button onClick={() => router.push(backHref)} className="btn-primary bg-orange-500">
            Back to Home
          </button>
          <button
            onClick={() => router.push(`/teacher/build/chart/${dayId}`)}
            className="w-full py-3 rounded-xl bg-teal-600 text-white font-bold text-sm shadow hover:bg-teal-500 transition-all"
          >
            📊 View Live Results Chart →
          </button>
          <button
            onClick={async () => {
              const last = Math.max(0, totalSteps - 1)
              setStep(last)
              setIsDone(false)
              setShowPrep(false)
              await saveProgress(last, false)
            }}
            className="border-2 border-orange-400 text-orange-600 font-bold py-2.5 rounded-xl hover:bg-orange-100 transition-all text-sm"
          >
            ← Back to Last Step
          </button>
          <button onClick={startOver} className="text-orange-400 font-bold text-sm underline">
            Start over from Step 1
          </button>
        </div>
      </div>
    )
  }

  const currentUrl = stepUrls[step]
  const currentStep = steps?.[step]
  const isG12 = gradeBand === 'g1-2'

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col">
      {/* Header */}
      <header className="bg-orange-500 text-white px-4 py-4 flex items-center gap-3">
        <button onClick={() => router.push(backHref)} className="text-orange-100 text-2xl">←</button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-bold bg-orange-400 text-white px-2 py-0.5 rounded-full">
              {isG12 ? 'Grades 1–2' : 'Grades 3–4'}
            </span>
            <button
              onClick={() => router.push(`/build/theory/${dayId}`)}
              className="text-xs font-bold bg-purple-600 text-white px-2 py-0.5 rounded-full hover:bg-purple-500 transition-all"
            >
              📖 Theory
            </button>
            {prep && (
              <button
                onClick={() => setShowPrep(o => !o)}
                className={cn(
                  'text-xs font-bold px-2 py-0.5 rounded-full transition-all',
                  showPrep ? 'bg-yellow-300 text-yellow-900' : 'bg-yellow-500 text-white hover:bg-yellow-400'
                )}
              >
                ⚙️ Setup
              </button>
            )}
            <button
              onClick={() => router.push(`/teacher/build/chart/${dayId}`)}
              className="text-xs font-bold bg-teal-600 text-white px-2 py-0.5 rounded-full hover:bg-teal-500 transition-all"
            >
              📊 Results
            </button>
          </div>
          <h1 className={`font-black truncate ${isG12 ? 'text-xl' : 'text-lg'}`}>🔨 {title}</h1>
          {theme && <p className="text-orange-200 text-sm">{theme}</p>}
        </div>
        <span className="text-orange-100 font-bold whitespace-nowrap text-sm">
          {step + 1} / {totalSteps}
        </span>
      </header>

      {/* Progress strip */}
      <div className="h-2 bg-orange-100 flex">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={cn(
              'flex-1 transition-all duration-300',
              i < step ? 'bg-orange-600' : i === step ? 'bg-orange-400' : 'bg-orange-100'
            )}
          />
        ))}
      </div>

      {/* Instructor Prep panel — takes over the full content area when open */}
      {prep && showPrep && (
        <div className="flex-1 overflow-y-auto bg-yellow-50 px-4 py-4">
          <div className="max-w-lg mx-auto space-y-3 pb-4">
            <div className="bg-yellow-400 text-yellow-900 rounded-xl px-4 py-2 font-bold text-sm text-center">
              {prep.warning}
            </div>
            {/* Setup image — optional */}
            {prep.image && (
              <div className="w-full bg-white rounded-xl shadow overflow-hidden" style={{ maxHeight: 260 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={prep.image} alt="Setup diagram" className="w-full h-full object-contain" style={{ maxHeight: 260 }} />
              </div>
            )}
            {/* Setup steps */}
            <ol className="space-y-2">
              {prep.steps.map((s, i) => (
                <li key={i} className="flex items-start gap-3 bg-white rounded-xl px-3 py-2.5 shadow-sm">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500 text-white font-black text-xs flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-sm text-gray-800 leading-snug">{s}</span>
                </li>
              ))}
            </ol>
            <button
              onClick={() => router.push(`/build/theory/${dayId}`)}
              className="w-full py-3 rounded-xl bg-purple-600 text-white font-bold text-sm shadow"
            >
              🔬 Go to Theory Slides →
            </button>
            <button
              onClick={() => setShowPrep(false)}
              className="w-full py-3 rounded-xl bg-orange-500 text-white font-bold text-sm shadow"
            >
              🔨 Start Build Steps →
            </button>
          </div>
        </div>
      )}

      <main className={cn('flex-1 overflow-y-auto flex flex-col items-center p-4 gap-3 max-w-lg mx-auto w-full', prep && showPrep && 'hidden')}>

        {/* Illustration image — use plain <img> so SVGs aren't routed through Next.js
            image optimizer (which refuses SVGs in production) */}
        {currentUrl && (
          <div className="w-full bg-white rounded-2xl shadow-md overflow-hidden" style={{ maxHeight: 300 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentUrl}
              alt={`Step ${step + 1}`}
              className="w-full h-full object-contain p-2"
              style={{ maxHeight: 300 }}
            />
          </div>
        )}

        {/* Text card — shown always if step data exists */}
        {currentStep ? (
          <div className="w-full bg-white rounded-2xl shadow-md p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{currentStep.emoji}</span>
              <div>
                <p className="text-xs font-bold text-orange-400 uppercase tracking-wide">Step {step + 1}</p>
                <h2 className={`font-black text-gray-800 ${isG12 ? 'text-xl' : 'text-lg'}`}>{currentStep.title}</h2>
              </div>
            </div>
            <StepText text={currentStep.text} isG12={isG12} />
            {currentStep.tip && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-3">
                <p className="text-orange-700 text-sm font-semibold">💡 {currentStep.tip}</p>
              </div>
            )}
          </div>
        ) : !currentUrl ? (
          <div className="w-full bg-white rounded-2xl shadow-md flex items-center justify-center aspect-[4/3]">
            <p className="text-orange-300 text-xl">Step {step + 1}</p>
          </div>
        ) : null}

        {saving && <p className="text-orange-400 text-sm">Saving…</p>}
      </main>

      {/* Navigation — hidden while setup panel is open */}
      <footer className={cn('p-4 pb-8 flex gap-3 max-w-lg mx-auto w-full', prep && showPrep && 'hidden')}>
        <button
          onClick={goPrev}
          disabled={step === 0}
          className="flex-1 min-h-[56px] rounded-2xl border-2 border-orange-300 text-orange-600 font-bold text-lg disabled:opacity-30 active:scale-95 transition-all"
        >
          ← Back
        </button>
        <button
          onClick={goNext}
          className="flex-2 min-h-[56px] px-8 rounded-2xl bg-orange-500 text-white font-bold text-lg active:scale-95 transition-all shadow"
          style={{ flex: 2 }}
        >
          {step === totalSteps - 1 ? '🎉 Finish!' : 'Next →'}
        </button>
      </footer>
    </div>
  )
}
