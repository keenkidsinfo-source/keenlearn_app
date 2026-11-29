'use client'

import { useState } from 'react'

export interface TutorialStep {
  title: string
  explanation: string
  tryThis?: string | null
  showMiniEditor?: boolean
  conceptVisual?: 'gravity' | 'variable' | 'collision' | null
  quiz?: {
    question: string
    choices: string[]   // exactly 3
    correct: number     // 0 | 1 | 2
  }
}

interface Props {
  tutorialSteps: TutorialStep[]
  gradeBand: string | null
  onDismiss: () => void
}

// ── Animated concept visuals ───────────────────────────────────────────────

function GravityVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center h-full select-none">
      <style>{`
        @keyframes fall {
          0%   { transform: translateY(0px) rotate(0deg); opacity: 1; }
          70%  { transform: translateY(140px) rotate(8deg); opacity: 1; }
          80%  { transform: translateY(148px) rotate(-4deg); opacity: 1; }
          90%  { transform: translateY(140px) rotate(2deg); opacity: 1; }
          100% { transform: translateY(0px) rotate(0deg); opacity: 1; }
        }
        @keyframes arrow-pulse {
          0%, 100% { opacity: 0.4; transform: scaleY(1); }
          50% { opacity: 1; transform: scaleY(1.15); }
        }
        @keyframes block-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0); }
          50% { box-shadow: 0 0 0 8px rgba(99,102,241,0.25); }
        }
        .falling-char { animation: fall 2.2s ease-in-out infinite; }
        .arrow-down { animation: arrow-pulse 2.2s ease-in-out infinite; }
        .block-glow { animation: block-glow 2.2s ease-in-out infinite; }
      `}</style>

      <div className="absolute inset-0 rounded-2xl overflow-hidden"
           style={{ background: 'linear-gradient(to bottom, #bfdbfe, #e0f2fe 60%, #bbf7d0)' }}>
        <div className="absolute bottom-0 left-0 right-0 h-10 rounded-b-2xl"
             style={{ background: 'linear-gradient(to bottom, #86efac, #4ade80)' }} />
        <div className="absolute top-4 left-6 w-16 h-6 bg-white/80 rounded-full blur-sm" />
        <div className="absolute top-3 left-10 w-10 h-4 bg-white/90 rounded-full blur-sm" />
        <div className="absolute top-6 right-10 w-14 h-5 bg-white/70 rounded-full blur-sm" />
      </div>

      <div className="relative z-10 falling-char" style={{ marginTop: '-30px' }}>
        <span style={{ fontSize: '52px', display: 'block', lineHeight: 1 }}>🐱</span>
      </div>
      <div className="relative z-10 arrow-down mt-1">
        <span style={{ fontSize: '28px', color: '#4f46e5' }}>⬇️</span>
      </div>
      <div className="relative z-10 mt-4 block-glow bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg tracking-wide shadow">
        forever → change y by −5
      </div>
    </div>
  )
}

function VariableVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center h-full gap-4 select-none px-4">
      <style>{`
        @keyframes fill-box {
          0%   { height: 0%; background: #a5f3fc; }
          40%  { height: 60%; background: #67e8f9; }
          80%  { height: 90%; background: #22d3ee; }
          100% { height: 100%; background: #06b6d4; }
        }
        @keyframes label-pop {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        .fill-anim { animation: fill-box 2s ease-in-out infinite alternate; }
        .label-pop { animation: label-pop 2s ease-in-out infinite; }
      `}</style>

      <p className="text-center font-bold text-gray-700 text-sm leading-snug">
        A variable is like a<br/>labelled box that holds a number
      </p>
      <div className="relative w-28 h-28 border-4 border-cyan-500 rounded-2xl overflow-hidden bg-cyan-50 shadow-lg">
        <div className="fill-anim absolute bottom-0 left-0 right-0 rounded-b-xl transition-all" style={{ height: '50%' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="label-pop bg-white/90 text-cyan-700 font-black text-sm px-2 py-1 rounded-lg shadow">
            yVelocity
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs">0</span>
        <span>→</span>
        <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs">-3</span>
        <span>→</span>
        <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs">-7</span>
        <span className="text-gray-400 text-xs">falling faster!</span>
      </div>
    </div>
  )
}

function CollisionVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center h-full select-none gap-3">
      <style>{`
        @keyframes land {
          0%   { transform: translateY(-60px); }
          55%  { transform: translateY(0px); }
          65%  { transform: translateY(-8px); }
          80%  { transform: translateY(0px); }
          100% { transform: translateY(-60px); }
        }
        .land-anim { animation: land 2.4s ease-in-out infinite; }
      `}</style>

      <p className="text-center font-bold text-gray-700 text-sm">
        When you touch the platform → STOP falling!
      </p>
      <div className="relative flex flex-col items-center">
        <div className="land-anim text-4xl">🐱</div>
        <div className="mt-1 w-40 h-6 bg-green-500 rounded-xl shadow-md flex items-center justify-center">
          <span className="text-white text-xs font-bold">🟩 Platform</span>
        </div>
      </div>
      <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-800 font-medium text-center">
        if touching [Platform]<br/>set yVelocity to 0 ✅
      </div>
    </div>
  )
}

function ConceptVisual({ type }: { type: TutorialStep['conceptVisual'] }) {
  if (type === 'gravity')   return <GravityVisual />
  if (type === 'variable')  return <VariableVisual />
  if (type === 'collision') return <CollisionVisual />
  return null
}

// ── Quiz component ─────────────────────────────────────────────────────────

interface QuizProps {
  quiz: NonNullable<TutorialStep['quiz']>
  isG12: boolean
  onCorrect: () => void
}

function QuizBlock({ quiz, isG12, onCorrect }: QuizProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const isCorrect = selected === quiz.correct

  function handlePick(i: number) {
    if (isCorrect) return          // already answered correctly
    if (i === quiz.correct) {
      setSelected(i)
      setWrong(null)
      onCorrect()
    } else {
      setWrong(i)
      setTimeout(() => setWrong(null), 700)
    }
  }

  return (
    <div className="rounded-2xl border-2 border-purple-200 bg-purple-50 p-4 flex flex-col gap-3">
      <p className={`font-bold text-purple-900 ${isG12 ? 'text-base' : 'text-sm'}`}>
        🧩 Quick check — {quiz.question}
      </p>
      <div className="flex flex-col gap-2">
        {quiz.choices.map((choice, i) => {
          const isThis    = selected === i
          const isWrong   = wrong === i
          let cls = 'w-full text-left px-4 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all duration-150 active:scale-95 '
          if (isCorrect && isThis) {
            cls += 'border-green-400 bg-green-100 text-green-800 cursor-default'
          } else if (isWrong) {
            cls += 'border-red-400 bg-red-100 text-red-800 scale-95'
          } else if (isCorrect) {
            cls += 'border-gray-200 bg-white text-gray-400 cursor-default'
          } else {
            cls += 'border-purple-200 bg-white text-gray-700 hover:border-purple-400 hover:bg-purple-50 cursor-pointer'
          }
          return (
            <button key={i} className={cls} onClick={() => handlePick(i)} disabled={isCorrect && !isThis}>
              {isCorrect && isThis ? '✅ ' : isWrong ? '❌ ' : `${['A', 'B', 'C'][i]}. `}
              {choice}
            </button>
          )
        })}
      </div>
      {isCorrect && (
        <p className="text-green-700 font-bold text-sm text-center animate-bounce">
          🎉 Correct! You got it!
        </p>
      )}
    </div>
  )
}

// ── Main Tutorial Screen ───────────────────────────────────────────────────

const STEP_COLORS = [
  { bg: 'from-yellow-400 to-orange-400', badge: 'bg-orange-500' },
  { bg: 'from-cyan-400 to-blue-500',     badge: 'bg-blue-600'   },
  { bg: 'from-green-400 to-emerald-500', badge: 'bg-emerald-600' },
]

export function TutorialScreen({ tutorialSteps, gradeBand, onDismiss }: Props) {
  const [stepIndex, setStepIndex]       = useState(0)
  const [quizPassed, setQuizPassed]     = useState<boolean[]>(
    () => tutorialSteps.map(s => !s.quiz)   // steps without quiz start as "passed"
  )

  function goToStep(i: number) {
    setStepIndex(i)
  }

  function markQuizPassed() {
    setQuizPassed(prev => {
      const next = [...prev]
      next[stepIndex] = true
      return next
    })
  }

  const step      = tutorialSteps[stepIndex]
  const colors    = STEP_COLORS[stepIndex % STEP_COLORS.length]
  const isLast    = stepIndex === tutorialSteps.length - 1
  const isFirst   = stepIndex === 0
  const isG12     = gradeBand === 'g1-2'
  const hasVisual = !!step.conceptVisual
  const canNext   = quizPassed[stepIndex]

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center bg-gradient-to-br ${colors.bg} px-3 pt-2 pb-1 transition-colors duration-500`}>
      <style>{`
        @keyframes pop-in {
          0%   { transform: scale(0.92) translateY(12px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        .card-pop { animation: pop-in 0.35s cubic-bezier(0.34,1.56,0.64,1) both; }
      `}</style>

      {/* Top row: badge + stars + skip all in one line */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-1 flex-shrink-0">
        <div className={`${colors.badge} text-white text-xs font-bold px-3 py-1 rounded-full shadow tracking-wide uppercase`}>
          🧠 {stepIndex + 1} of {tutorialSteps.length}
        </div>
        <div className="flex gap-1.5">
          {tutorialSteps.map((_, i) => (
            <span key={i} style={{ fontSize: '18px', opacity: i <= stepIndex ? 1 : 0.3 }}>
              {i < stepIndex ? '⭐' : i === stepIndex ? '🌟' : '☆'}
            </span>
          ))}
        </div>
        <button
          onClick={onDismiss}
          className="text-white/70 hover:text-white text-sm font-medium bg-black/10 hover:bg-black/20 px-3 py-1 rounded-full transition-all"
        >
          Skip →
        </button>
      </div>

      {/* Card — fills remaining height */}
      <div key={stepIndex} className="card-pop bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden ring-4 ring-white/40 flex flex-col flex-1 min-h-0">

        {/* Title bar */}
        <div className={`bg-gradient-to-r ${colors.bg} px-8 py-4 flex-shrink-0`}>
          <h1 className={`font-black text-white drop-shadow ${isG12 ? 'text-2xl' : 'text-xl'}`}>
            {step.title}
          </h1>
        </div>

        {/* Body — scrollable */}
        <div className={`flex ${hasVisual ? 'flex-row' : 'flex-col'} flex-1 min-h-0 overflow-hidden`}>

          {/* Left */}
          <div className={`flex flex-col gap-3 p-5 overflow-y-auto ${hasVisual ? 'w-1/2' : 'w-full'}`}>
            <p className={`text-gray-700 leading-relaxed font-medium ${isG12 ? 'text-xl' : 'text-lg'}`}>
              {step.explanation}
            </p>

            {step.quiz && (
              <QuizBlock
                quiz={step.quiz}
                isG12={isG12}
                onCorrect={markQuizPassed}
              />
            )}

            {!hasVisual && !step.quiz && (
              <p className="text-gray-400 text-sm italic">
                {isG12 ? '✨ You\'ll see this in action once you start!' : '💡 Keep this in mind as you code.'}
              </p>
            )}
          </div>

          {/* Right: concept visual */}
          {hasVisual && (
            <div className="w-1/2 border-l-2 border-gray-100 bg-gray-50 flex flex-col overflow-hidden">
              <div className="p-4 flex-1 min-h-[220px]">
                <ConceptVisual type={step.conceptVisual} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-7 py-4 border-t-2 border-gray-100 bg-gray-50">
          <button
            onClick={() => goToStep(stepIndex - 1)}
            disabled={isFirst}
            className="text-gray-400 hover:text-gray-600 disabled:invisible text-sm font-semibold transition-colors"
          >
            ← Back
          </button>

          {isLast ? (
            <button
              onClick={onDismiss}
              disabled={!canNext}
              className={`bg-gradient-to-r ${colors.bg} text-white font-black rounded-2xl shadow-lg hover:shadow-xl active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${isG12 ? 'text-xl px-10 py-4' : 'text-lg px-8 py-3'}`}
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
            >
              🚀 Start Coding!
            </button>
          ) : (
            <div className="flex flex-col items-end gap-1">
              <button
                onClick={() => goToStep(stepIndex + 1)}
                disabled={!canNext}
                className={`bg-gradient-to-r ${colors.bg} text-white font-bold rounded-2xl shadow-md hover:shadow-lg active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${isG12 ? 'text-lg px-8 py-3' : 'px-6 py-2.5'}`}
              >
                Next ✨
              </button>
              {!canNext && (
                <p className="text-xs text-gray-400">Answer the question to continue</p>
              )}
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
