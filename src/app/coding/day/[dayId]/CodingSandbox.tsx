'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import type { GradeBand } from '@/lib/db/schema'
import { TutorialScreen, type TutorialStep } from './TutorialScreen'
import { evaluateLevel, badgeDisplay } from '@/lib/coding/levelChecks'
import type { LevelDef } from '@/lib/coding/levelChecks'

// The Python companion (translator + panel) loads only when a child opens it.
const PythonPanel = dynamic(() => import('./python/PythonPanel'), {
  ssr: false,
  loading: () => <div className="p-5 text-sm text-[#6b5a45]">Opening Python…</div>,
})

// Versioned so a returning browser never pairs this page with a stale cached
// editor: /scratch/* is served with a one-year immutable cache (vercel.json).
// Bump together with js/editor.js?v= in public/scratch/editor.html.
const EDITOR_URL = '/scratch/editor.html?v=16'

// TurboWarp's GUI has a fixed 1024px minimum width. Side by side only when
// the editor keeps that width and the code still gets ~320px (a 1366px
// Chromebook qualifies); otherwise Python opens as a sheet over the editor.
const EDITOR_MIN_WIDTH = 1026
const PANEL_MIN_WIDTH = 320
const SIDE_BY_SIDE_QUERY = `(min-width: ${EDITOR_MIN_WIDTH + PANEL_MIN_WIDTH}px)`
const maxPanelWidth = () => Math.max(PANEL_MIN_WIDTH, Math.min(560, window.innerWidth - EDITOR_MIN_WIDTH))

/** Small stage while Python sits beside the editor; the GUI action TurboWarp's own stage-size buttons use. */
function setEditorStageSize(iframe: HTMLIFrameElement | null, size: 'small' | 'large') {
  try {
    const store = (iframe?.contentWindow as any)?.ReduxStore
    store?.dispatch({ type: 'scratch-gui/StageSize/SET_STAGE_SIZE', stageSize: size })
  } catch { /* editor not ready — harmless */ }
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])
  return matches
}

/** Emergency backups are per student so a shared Chromebook never hands one child's work to another. */
function pendingSaveKey(studentId: string) {
  return `kk_pending_save:${studentId}`
}

interface Challenge {
  id: string
  title: string
  hint: string
  blocks?: string[]
  tips?: string[]
}

interface Props {
  studentId: string
  contentItemId: string
  sessionContentItemId: string   // content_items.id — used for step progress persistence
  title: string
  theme: string
  language: 'scratch' | 'python'
  projectId: string | null
  projectUrl: string | null
  starterUrl?: string | null      // pre-seeded .sb3 to load for brand-new projects
  savedCode: string | null
  gradeBand: GradeBand | null
  challenge?: string
  tagline?: string
  steps?: string[]
  /** 1-based step where the optional steps start ("Bonus:" for G1-2, "Challenge:" for G3-4). */
  stretchFrom?: number
  /** Show the step panel to G1-2 too (the winter games); older G1-2 lessons keep it hidden. */
  showStepsForG12?: boolean
  initialStep?: number
  g12StopAfter?: number  // 1-based step number where G1-2 finish (G3-4 sees a challenge banner after)
  teacherOnly?: boolean          // steps hidden; students see Challenges tab only
  challenges?: Challenge[]       // unlockable challenge cards
  unlockedChallenges?: string[]  // challenge ids unlocked by teacher for this student
  // Tutorial (optional concept intro shown before the editor on first visit)
  tutorialSteps?: TutorialStep[]
  tutorialSeen?: boolean          // true if student already dismissed the tutorial
  sessionDataRaw?: Record<string, unknown>  // current session_data for merge on save
  levels?: LevelDef[] | null // meta.levels from the lesson record; when present, auto-unlock is on
}

// ── Text-to-speech helper ──────────────────────────────────────────────────
// Splits on sentence-ending punctuation and inserts a 500 ms pause between each sentence.
function speak(text: string, baseRate = 0.6) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()

  // Strip emojis and non-ASCII so the voice doesn't stumble
  const clean = text.replace(/[^\x00-\x7F]/g, '').replace(/\s+/g, ' ').trim()

  // Split into sentences on . ! ? — keep the punctuation with the sentence
  const sentences = clean.match(/[^.!?]+[.!?]*/g)?.map(s => s.trim()).filter(Boolean) ?? [clean]

  // Pick the most natural-sounding available voice (prefer Samantha, Google US English, etc.)
  const voices = window.speechSynthesis.getVoices()
  const preferred = ['Samantha', 'Google US English', 'Karen', 'Moira', 'Google UK English Female']
  const voice = preferred.reduce<SpeechSynthesisVoice | null>((found, name) =>
    found ?? voices.find(v => v.name.includes(name)) ?? null, null)

  function speakNext(i: number) {
    if (i >= sentences.length) return
    const s   = sentences[i]
    const utt = new SpeechSynthesisUtterance(s)
    if (voice) utt.voice = voice

    // Vary pitch + rate by sentence type for expressiveness
    if (s.endsWith('?')) {
      utt.pitch = 1.3
      utt.rate  = baseRate + 0.05
    } else if (s.endsWith('!')) {
      utt.pitch = 1.2
      utt.rate  = baseRate + 0.1
    } else if (i === 0) {
      utt.pitch = 1.15
      utt.rate  = baseRate
    } else {
      utt.pitch = 1.0
      utt.rate  = baseRate
    }

    utt.onend = () => {
      if (i + 1 < sentences.length) {
        setTimeout(() => speakNext(i + 1), 500)
      }
    }
    window.speechSynthesis.speak(utt)
  }

  speakNext(0)
}

export function CodingSandbox({
  studentId, contentItemId, sessionContentItemId, title, theme, language, projectId, projectUrl,
  starterUrl, savedCode, gradeBand, challenge, tagline, steps, stretchFrom, showStepsForG12 = false,
  initialStep = 0, g12StopAfter, levels,
  teacherOnly, challenges, unlockedChallenges = [],
  tutorialSteps, tutorialSeen = false, sessionDataRaw = {},
}: Props) {
  // Show tutorial on first visit if tutorialSteps are defined and not yet seen
  const shouldShowTutorial = !tutorialSeen && Array.isArray(tutorialSteps) && tutorialSteps.length > 0
  const [showTutorial, setShowTutorial] = useState(shouldShowTutorial)

  const handleTutorialDismiss = useCallback(() => {
    setShowTutorial(false)
    // Persist tutorialSeen flag — merge with existing sessionData so unlockedChallenges survives
    const merged = { ...sessionDataRaw, tutorialSeen: true }
    fetch(`/api/v1/sessions/${sessionContentItemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionData: merged }),
    }).catch(() => {})
  }, [sessionContentItemId, sessionDataRaw])
  // G1-2 gets a noticeably slower reading speed (younger ears need more time)
  const ttsRate = gradeBand === 'g1-2' ? 0.5 : 0.6
  const router          = useRouter()
  const iframeRef       = useRef<HTMLIFrameElement>(null)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const currentProjectId      = useRef(projectId)
  const autoSaveTimer         = useRef<ReturnType<typeof setInterval> | null>(null)
  const debounceTimer         = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSavedAt           = useRef<number>(0)
  // Change-detection: store snapshot of what was last successfully uploaded.
  // The interval only fires a real save when content has changed since last save.
  const lastSavedSb3          = useRef<string | null>(null)
  const lastSavedPy           = useRef<string | null>(null)
  // true once TurboWarp signals KK_PROJECT_LOADED — prevents auto-save from firing while
  // the student's .sb3 is still being loaded into the VM (which would overwrite the real project).
  // Wait for KK_PROJECT_LOADED signal even for new projects — prevents auto-save
  // from firing before TurboWarp has finished initialising (which could write
  // stale or empty state over a real project).
  const projectReadyRef       = useRef(false)
  const pyCode                = useRef('')
  const sb3UploadRef          = useRef<HTMLInputElement>(null)
  const [currentStep, setCurrentStep] = useState(
    steps && initialStep >= steps.length ? 0 : initialStep
  )
  const [challengeOpen, setChallengeOpen] = useState(false)
  const [stepsOpen, setStepsOpen] = useState(true)  // instructions visible by default

  // Lessons with optional steps count as done once the core game is built
  // (the first optional step is reached), so the teacher's progress shows
  // "done" for a child who skips the challenges.
  const coreDoneRef = useRef(stretchFrom != null && initialStep >= stretchFrom - 1)

  // Save step position to student_sessions (fire-and-forget)
  const saveStep = useCallback((step: number) => {
    if (stretchFrom != null && step >= stretchFrom - 1) coreDoneRef.current = true
    const done = coreDoneRef.current
    fetch(`/api/v1/sessions/${sessionContentItemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lastStepIndex: step, progressPct: done ? 100 : 0, completed: done }),
    }).catch(() => {})
  }, [sessionContentItemId, stretchFrom])

  const handleStepChange = useCallback((step: number) => {
    setCurrentStep(step)
    saveStep(step)
  }, [saveStep])

  // Mark the session as fully completed when student clicks "Done!" on the last step
  const handleStepComplete = useCallback(() => {
    const totalSteps = steps?.length ?? 0
    fetch(`/api/v1/sessions/${sessionContentItemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lastStepIndex: Math.max(0, totalSteps - 1),
        progressPct: 100,
        completed: true,
      }),
    }).catch(() => {})
  }, [sessionContentItemId, steps])

  // ── Auto-unlock (level-based lessons) ───────────────────────────────────
  // Additive only: manual Prev/Next/Done in StepPanel below are untouched
  // and always work — this is the Tuesday fallback and the teacher override.
  // When `levels` is present (meta.levels from the lesson record), a 3 s
  // interval reads the live Scratch project (the same vm.toJSON() read
  // KeeBot uses) and checks ONLY the current core level. On a pass it
  // advances exactly one step through the existing handleStepChange path
  // (so progress persistence is identical to tapping Next), shows a
  // celebration, and awards that level's badge. Bonus levels (entries past
  // steps.length) never advance steps; they only award badges when their
  // checks pass. Anything inconclusive (VM not ready, unparseable project,
  // malformed shape) skips the tick — auto-unlock NEVER advances on
  // uncertainty. Finishing stays manual: passing the last level does NOT
  // trigger Done!/redirect; the kid still taps Done!, which is what marks
  // the session completed.
  const [celebration, setCelebration] = useState<string | null>(null)
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const currentStepRef   = useRef(currentStep)
  const awardedRef       = useRef<Set<string>>(new Set())
  useEffect(() => { currentStepRef.current = currentStep }, [currentStep])
  useEffect(() => () => { if (celebrationTimer.current) clearTimeout(celebrationTimer.current) }, [])

  const showCelebration = useCallback((text: string) => {
    setCelebration(text)
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current)
    celebrationTimer.current = setTimeout(() => setCelebration(null), 3500)
  }, [])

  // Award one badge, deduped client-side; the server dedupes too (see
  // /api/v1/achievements). Returns true only when the server confirmed the
  // row, so a failed POST retries on later ticks instead of being lost.
  // (Two overlapping ticks could double-POST the same badge; the server
  // dedupe makes that harmless.)
  const awardBadge = useCallback(async (badgeType: string) => {
    if (awardedRef.current.has(badgeType)) return false
    try {
      const res = await fetch('/api/v1/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ badgeType }),
      })
      if (!res.ok) return false
      awardedRef.current.add(badgeType)
      return true
    } catch { return false }
  }, [])

  useEffect(() => {
    if (language !== 'scratch') return
    if (!levels || levels.length === 0 || !steps || steps.length === 0) return
    // Core alignment guard: the first steps.length level defs must gate the
    // steps 1:1. A shorter levels array means the lesson record is not a
    // level lesson — disable auto-unlock rather than guessing.
    if (levels.length < steps.length) {
      console.warn('[KK] auto-unlock disabled: levels shorter than steps')
      return
    }
    const timer = setInterval(async () => {
      if (!projectReadyRef.current) return
      const iframeWin = iframeRef.current?.contentWindow as any
      const vm = iframeWin?.vm
      if (!vm) return
      let project: unknown
      try {
        project = JSON.parse(vm.toJSON())
      } catch { return } // unparseable snapshot — never advance on uncertainty
      const step = currentStepRef.current
      // Catch-up: badges for core levels already passed (covers a failed
      // award POST on the advance tick) — silent, no banner.
      for (let i = 0; i < Math.min(step, steps.length); i++) {
        const prev = levels[i]
        if (prev && !awardedRef.current.has(prev.badgeType) && evaluateLevel(project, prev.check) === true) {
          await awardBadge(prev.badgeType)
        }
      }
      // Bonus badges (they only award, never advance). A core advance
      // below overwrites the banner so the level-up is what the kid sees.
      for (const def of levels.slice(steps.length)) {
        if (evaluateLevel(project, def.check) === true) {
          const ok = await awardBadge(def.badgeType)
          if (ok) {
            const d = badgeDisplay(def.badge)
            showCelebration(`🏅 ${d.emoji} ${d.label} earned!`)
          }
        }
      }
      // Core advance: only the CURRENT step's check, exactly one step,
      // never backward, never past the last step.
      if (step >= steps.length) return
      const def = levels[step]
      if (!def) return
      if (evaluateLevel(project, def.check) !== true) return
      const d = badgeDisplay(def.badge)
      await awardBadge(def.badgeType)
      if (step < steps.length - 1) {
        handleStepChange(step + 1)
        showCelebration(`🎉 ${d.emoji} ${d.label} — Level ${step + 2} unlocked!`)
      } else {
        showCelebration(`🏆 ${d.emoji} ${d.label} — you finished all levels!`)
      }
    }, 3000)
    return () => clearInterval(timer)
  }, [language, levels, steps, handleStepChange, awardBadge, showCelebration])

  const [hasProject, setHasProject]   = useState(!!projectId)
  // 'fetch' = the saved project didn't download; 'open' = the editor couldn't open it
  const [loadError, setLoadError] = useState<null | 'fetch' | 'open'>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [pythonOpen, setPythonOpen] = useState(false)
  const [pythonMounted, setPythonMounted] = useState(false)
  const [panelWidth, setPanelWidth] = useState(PANEL_MIN_WIDTH)
  const sideBySide = useMediaQuery(SIDE_BY_SIDE_QUERY)
  const pythonButtonRef = useRef<HTMLButtonElement>(null)
  const togglePython = useCallback(() => {
    setPythonMounted(true)
    setPythonOpen(v => {
      if (v) {
        // Back to the blocks: hand focus to the editor, not the page.
        requestAnimationFrame(() => iframeRef.current?.focus())
      } else {
        setPanelWidth(w => Math.min(Math.max(w, PANEL_MIN_WIDTH), maxPanelWidth()))
        setChatOpen(false) // only one side panel fits beside the editor
      }
      return !v
    })
  }, [])
  const toggleKeeBot = useCallback(() => {
    setChatOpen(v => {
      if (!v) setPythonOpen(false)
      return !v
    })
  }, [])
  // Beside the editor: small stage so the blocks keep their room; restore on close.
  useEffect(() => {
    if (!sideBySide) return
    setEditorStageSize(iframeRef.current, pythonOpen ? 'small' : 'large')
  }, [pythonOpen, sideBySide])
  // iframeSrc starts null on both server and client to avoid hydration mismatches.
  // The iframe URL is set in useEffect after mount:
  //   • saved projects: existing useEffect loads from projectUrl → sets iframeSrc
  //   • new projects with starterUrl: existing useEffect loads starter → sets iframeSrc
  //   • truly blank new projects (no starter, no saved project): the effect below fires
  const [iframeSrc, setIframeSrc] = useState<string | null>(null)
  // Remount key for the editor iframe. Explicit reloads (file Load, Reload
  // button) bump this so React remounts the iframe and TurboWarp re-reads
  // kk_project from localStorage. The src itself stays a plain cached URL —
  // no timestamp cache-buster — so repeat lesson opens reuse the cached editor.
  const [editorKey, setEditorKey] = useState(0)

  // ── KeeBot state ──────────────────────────────────────────────────────────
  const [chatOpen, setChatOpen]     = useState(false)
  const [messages, setMessages]     = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: `Hi! I'm KeeBot 🤖 Tap the 🔊 button next to any step to hear it read aloud. Ask me anything if you get stuck — I'm here to help! 🌟` },
  ])
  const [chatInput, setChatInput]   = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const askKeeBot = useCallback(async (question: string) => {
    if (!question.trim() || chatLoading) return
    setMessages(m => [...m, { role: 'user', text: question }])
    setChatInput('')
    setChatLoading(true)

    // Snapshot the student's current Scratch project so KeeBot can give
    // advice based on what they've actually built (sprites, blocks, costumes).
    let projectSnapshot: string | null = null
    if (language === 'scratch') {
      try {
        const iframeWin = iframeRef.current?.contentWindow as any
        if (iframeWin?.vm) {
          const json = JSON.parse(iframeWin.vm.toJSON())
          const summary = (json.targets ?? []).map((t: any) => {
            const blocks = Object.values(t.blocks ?? {}) as any[]
            const categories = Array.from(
              new Set(blocks.map((b: any) => b.opcode?.split('_')[0]).filter(Boolean))
            )
            return {
              name: t.name,
              isStage: t.isStage,
              costumes: (t.costumes ?? []).map((c: any) => c.name),
              blockCategories: categories,
              blockCount: blocks.length,
            }
          })
          projectSnapshot = JSON.stringify(summary)
        }
      } catch { /* ignore — KeeBot still works without snapshot */ }
    }

    // Send last 8 messages as history (skip the initial bot greeting at index 0)
    const history = messages.slice(1, -1).slice(-8).map(m => ({
      role: m.role === 'bot' ? 'assistant' : 'user',
      content: m.text,
    }))

    try {
      const res = await fetch('/api/v1/ai/help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, challenge, steps, currentStep, projectSnapshot, history }),
      })
      const data = await res.json()
      const botText = data.text ?? data.error ?? "Hmm, I couldn't think of an answer. Ask your teacher! 🙂"
      setMessages(m => [...m, { role: 'bot', text: botText }])
    } catch {
      setMessages(m => [...m, { role: 'bot', text: "Oops! Something went wrong. Ask your teacher! 🙂" }])
    } finally {
      setChatLoading(false)
    }
  }, [chatLoading, challenge, steps, currentStep, language, messages])

  const startListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { alert('Voice input not supported in this browser. Try Chrome!'); return }
    const recog = new SR()
    recog.lang = 'en-US'
    recog.interimResults = false
    recog.onresult = (e: any) => {
      const transcript: string = e.results[0][0].transcript
      setChatInput(transcript)
    }
    recog.start()
  }, [])

  // ── Upload helper ──────────────────────────────────────────────────────────
  const uploadProject = useCallback(async (projectJson: string, lang: 'scratch' | 'python') => {
    setSaving(true)
    setSaveError(null)
    try {
      const method = currentProjectId.current ? 'PUT' : 'POST'
      const url    = currentProjectId.current
        ? `/api/v1/coding/${currentProjectId.current}`
        : '/api/v1/coding'
      const body = currentProjectId.current
        ? { projectJson, curriculumContentId: contentItemId }
        : { curriculumContentId: contentItemId, title, language: lang, projectJson }
      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const text = await res.text()
      if (!res.ok) {
        let msg = `${res.status}`
        try { msg = `${res.status}: ${JSON.parse(text)?.error ?? text.slice(0, 80)}` } catch {}
        setSaveError(msg)
        return
      }
      const json = JSON.parse(text)
      if (!currentProjectId.current && json.data?.id) {
        currentProjectId.current = json.data.id
        setHasProject(true)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e: any) {
      setSaveError(e?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }, [contentItemId, title])

  // ── Scratch save ───────────────────────────────────────────────────────────
  const saveScratch = useCallback(async () => {
    if (!iframeRef.current) { setSaveError('no iframe'); return }
    try {
      const iframeWin = iframeRef.current.contentWindow as any
      const vm = iframeWin?.vm
      if (!vm) { setSaveError('VM not ready — try again in a moment'); return }
      let projectJson: string
      try {
        // __kkGetProjectSb3 runs saveProjectSb3 + base64 encoding INSIDE the iframe context
        // so JSZip and all asset data are guaranteed to be in scope.
        // Falls back to vm.toJSON() if the helper isn't available yet (first few seconds).
        if (typeof iframeWin.__kkGetProjectSb3 === 'function') {
          projectJson = await iframeWin.__kkGetProjectSb3()
        } else {
          projectJson = vm.toJSON()
        }
      } catch (e: any) { setSaveError('save failed: ' + e?.message); return }
      if (!projectJson) { setSaveError('empty project'); return }
      await uploadProject(projectJson, 'scratch')
      // Record snapshot so the interval can skip redundant saves
      lastSavedSb3.current = iframeWin?.__kkLastSb3 ?? projectJson
      iframeWin.ReduxStore?.dispatch({
        type: 'scratch-gui/project-changed/SET_PROJECT_CHANGED',
        changed: false,
      })
    } catch (err: any) {
      setSaveError(err?.message ?? 'save error')
    }
  }, [uploadProject])

  // ── Python save ────────────────────────────────────────────────────────────
  const savePython = useCallback(async () => {
    await uploadProject(pyCode.current, 'python')
    lastSavedPy.current = pyCode.current
  }, [uploadProject])

  // ── Listen for TurboWarp "project fully loaded" signal ─────────────────────
  // Starters are pre-fetched into localStorage BEFORE the iframe loads (see useEffect below),
  // so by the time KK_PROJECT_LOADED fires, the project is already loaded. Just gate saves.
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      // Only our own same-origin editor iframe may signal readiness.
      if (e.origin !== window.location.origin) return
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return
      if (e.data?.type === 'KK_PROJECT_LOAD_FAILED') {
        // The saved project could not be opened. Never autosave the blank
        // editor over it — show a retry instead.
        projectReadyRef.current = false
        setLoadError('open')
        return
      }
      if (e.data?.type !== 'KK_PROJECT_LOADED') return
      projectReadyRef.current = true
      // Trigger an immediate save 8 s after project loads so brand-new projects
      // are persisted to the DB without waiting for the 30 s auto-save interval.
      // This also handles the case where kids open the page, build for < 30 s,
      // then navigate away — their first save is guaranteed.
      setTimeout(() => {
        if (language === 'scratch') saveScratch()
        else savePython()
      }, 8_000)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [language, saveScratch, savePython])

  // ── Auto-save (change-detection) ──────────────────────────────────────────
  // Checks every 30 s (reduced from 90 s) but only fires a real DB write when
  // content has changed since the last successful save.
  useEffect(() => {
    if (language === 'scratch') {
      autoSaveTimer.current = setInterval(() => {
        if (!projectReadyRef.current) return
        const iframeWin = iframeRef.current?.contentWindow as any
        const currentSb3 = iframeWin?.__kkLastSb3 as string | null | undefined
        if (currentSb3 && currentSb3 === lastSavedSb3.current) return // no change
        saveScratch()
      }, 30_000)
    } else {
      autoSaveTimer.current = setInterval(() => {
        if (pyCode.current === lastSavedPy.current) return
        savePython()
      }, 30_000)
    }
    return () => { if (autoSaveTimer.current) clearInterval(autoSaveTimer.current) }
  }, [language, saveScratch, savePython])

  // ── Emergency backup on tab/page close ──────────────────────────────────
  // The keepalive fetch body limit is 64 KB, but a Kart Smash .sb3 base64-encoded
  // is 70–110 KB — so keepalive silently fails for most real projects.
  //
  // Strategy: write the latest project to localStorage synchronously on beforeunload
  // (no size limit there), then on the NEXT page load read it back and upload to DB.
  // This guarantees at most ~30 s of lost work (one auto-save interval) rather than
  // potentially many minutes if the kid didn't manually save after building.
  useEffect(() => {
    if (language !== 'scratch') return
    const handleBeforeUnload = () => {
      const iframeWin = iframeRef.current?.contentWindow as any
      const lastSb3   = iframeWin?.__kkLastSb3 as string | null | undefined
      if (!lastSb3 || !projectReadyRef.current) return

      // 1. Emergency backup to localStorage (always works, no size limit)
      try {
        localStorage.setItem(pendingSaveKey(studentId), JSON.stringify({
          studentId,
          projectId:        currentProjectId.current,
          contentItemId,
          title,
          sb3:              lastSb3,
          savedAt:          Date.now(),
        }))
      } catch { /* localStorage full — skip */ }

      // 2. Also try keepalive fetch for small projects (< 64 KB body)
      //    For larger projects this will silently fail but the localStorage backup covers it.
      const body = currentProjectId.current
        ? JSON.stringify({ projectJson: lastSb3, curriculumContentId: contentItemId })
        : JSON.stringify({ curriculumContentId: contentItemId, title, language: 'scratch', projectJson: lastSb3 })

      if (body.length < 60_000) {
        fetch(currentProjectId.current ? `/api/v1/coding/${currentProjectId.current}` : '/api/v1/coding', {
          method:    currentProjectId.current ? 'PUT' : 'POST',
          headers:   { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        })
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [language, contentItemId, title, studentId])

  // ── On mount: recover any pending save from a previous session ───────────
  // If the page was closed/refreshed before the keepalive save could complete,
  // the emergency localStorage backup gets uploaded to DB here, automatically.
  useEffect(() => {
    if (language !== 'scratch') return
    // Legacy unkeyed backups can't be tied to a student: a shared Chromebook
    // could upload one child's work into another child's account. Only an
    // existing project id (ownership-checked by the server) is still recovered.
    const legacy = localStorage.getItem('kk_pending_save')
    const key = legacy ? 'kk_pending_save' : pendingSaveKey(studentId)
    const raw = legacy ?? localStorage.getItem(key)
    if (!raw) return
    try {
      const pending = JSON.parse(raw)
      if (legacy && !pending.projectId) { localStorage.removeItem('kk_pending_save'); return }
      if (!legacy && pending.studentId !== studentId) return
      // Only recover if it's for the same content item (same coding session)
      if (pending.contentItemId !== contentItemId) return
      // Don't recover if it's older than 2 hours (stale — something went wrong)
      if (Date.now() - pending.savedAt > 2 * 60 * 60 * 1000) {
        localStorage.removeItem(key)
        return
      }
      // Remove immediately so a crash during upload doesn't loop
      localStorage.removeItem(key)
      // Upload — this runs BEFORE the saved project loads from projectUrl,
      // so it brings the DB up to date before TurboWarp reads it.
      console.log('[KK] Recovering emergency save from localStorage…')
      const method = pending.projectId ? 'PUT' : 'POST'
      const url    = pending.projectId ? `/api/v1/coding/${pending.projectId}` : '/api/v1/coding'
      const body   = pending.projectId
        ? { projectJson: pending.sb3, curriculumContentId: contentItemId }
        : { curriculumContentId: contentItemId, title: pending.title, language: 'scratch', projectJson: pending.sb3 }
      fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async res => {
        if (res.ok) {
          const data = await res.json()
          if (!pending.projectId && data?.data?.id) {
            currentProjectId.current = data.data.id
            setHasProject(true)
          }
          console.log('[KK] Emergency save recovered successfully')
        }
      }).catch(e => console.warn('[KK] Emergency save recovery failed:', e))
    } catch { localStorage.removeItem(key) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // intentionally runs only once on mount

  // ── Blank new project: clear stale kk_project so TurboWarp starts empty ──────
  useEffect(() => {
    if (language !== 'scratch' || projectUrl || starterUrl) return
    localStorage.removeItem('kk_project')
    // For blank new projects: set iframeSrc here (not in useState) so the
    // iframe mounts only on the client, avoiding a hydration mismatch.
    setIframeSrc(EDITOR_URL)
  }, [language, projectUrl, starterUrl])

  // ── Fetch saved project → localStorage → TurboWarp (single load) ────────────
  useEffect(() => {
    if (!projectUrl) return
    let cancelled = false
    setLoadError(null)
    fetch(projectUrl, { cache: 'no-store' })
      .then(r => r.ok ? r.text() : Promise.reject(new Error(`status ${r.status}`)))
      .then(data => {
        if (cancelled) return
        if (!data) throw new Error('empty project')
        localStorage.setItem('kk_project', data)
        setIframeSrc(EDITOR_URL)
      })
      .catch(e => {
        // Never fall back to a blank editor here: autosave would overwrite the saved project.
        console.warn('[KK] project fetch failed', e)
        if (!cancelled) setLoadError('fetch')
      })
    return () => { cancelled = true }
  }, [projectUrl, loadAttempt])

  // ── Pre-fetch starter → localStorage → TurboWarp (single load, no reload) ───
  // For brand-new projects: fetch the starter .sb3 BEFORE the iframe opens so
  // TurboWarp's own componentDidUpdate loads it in ONE load, the same as saved projects.
  // This is simpler and more reliable than the postMessage approach.
  useEffect(() => {
    if (!starterUrl || projectUrl) return
    let cancelled = false
    async function loadStarter() {
      try {
        const res = await fetch(`${starterUrl}?v=5`)
        if (!res.ok) throw new Error(`fetch ${res.status}`)
        const contentType = res.headers.get('Content-Type') ?? ''
        let toStore: string
        if (contentType.includes('application/json') || contentType.includes('text/')) {
          // Could be a base64 data URL (from storage) or raw JSON (vm.toJSON() save)
          // Either way, TurboWarp's componentDidUpdate handles both formats
          toStore = (await res.text()).trim()
        } else {
          // Binary .sb3 — encode to base64 data URL
          const buf = await res.arrayBuffer()
          const bytes = new Uint8Array(buf)
          let binary = ''
          for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
          toStore = `data:application/zip;base64,${btoa(binary)}`
        }
        if (!cancelled) localStorage.setItem('kk_project', toStore)
      } catch (err) {
        console.warn('[KK] starter fetch failed, starting blank', err)
      }
      if (!cancelled) setIframeSrc(EDITOR_URL)
    }
    loadStarter()
    return () => { cancelled = true }
  }, [starterUrl, projectUrl])

  // ── Shared header content ───────────────────────────────────────────────────
  const headerStatus = (
    <div className="flex items-center gap-2">
      {saving    && <span className="text-purple-200 text-sm">Saving…</span>}
      {saved     && <span className="text-green-300 text-sm font-bold">✓ Saved</span>}
      {saveError && <span className="text-red-300 text-xs max-w-[100px] truncate" title={saveError}>⚠ {saveError}</span>}
    </div>
  )

  // Show tutorial overlay before the editor if applicable
  if (showTutorial && tutorialSteps && tutorialSteps.length > 0) {
    return (
      <TutorialScreen
        tutorialSteps={tutorialSteps}
        gradeBand={gradeBand}
        onDismiss={handleTutorialDismiss}
      />
    )
  }

  if (language === 'scratch') {
    return (
      <main className="flex flex-col h-screen overflow-hidden bg-purple-50">
        <header className="bg-purple-700 text-white px-4 py-3 flex items-center gap-3 shrink-0">
          <button onClick={async () => { await saveScratch(); router.back() }} className="text-purple-200 text-2xl">←</button>
          <div className="flex-1 min-w-0">
            <h1 className="font-black text-lg truncate">💻 {title}</h1>
            <p className="text-purple-200 text-xs flex items-center gap-2">
              {theme && <span>{theme}</span>}
              {gradeBand && <span className="bg-purple-900/60 text-white font-bold px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide">{gradeBand}</span>}
            </p>
          </div>
          {headerStatus}
          {/* Manual save button */}
          {language === 'scratch' && hasProject && (
            <button
              onClick={saveScratch}
              disabled={saving}
              className="text-purple-200 hover:text-white text-sm font-bold shrink-0 disabled:opacity-50"
              title="Save your project now"
            >
              {saving ? '⏳' : '💾'}
            </button>
          )}
          {/* Challenges toggle */}
          {(challenges?.length ?? 0) > 0 && (
            <button
              onClick={() => setChallengeOpen(v => !v)}
              className={`font-bold px-3 py-1 rounded-xl text-sm active:scale-95 transition-all shrink-0
                ${challengeOpen ? 'bg-yellow-300 text-yellow-950' : 'bg-purple-900/50 hover:bg-purple-900 text-yellow-100'}`}
            >
              🎯 Challenges ({unlockedChallenges.length}/{challenges!.length})
            </button>
          )}
          {/* Tutorial replay button — only shown when tutorialSteps exist */}
          {tutorialSteps && tutorialSteps.length > 0 && (
            <button
              onClick={() => { window.location.href = window.location.pathname + '?tutorial=1' }}
              className="text-purple-100 hover:text-white text-xs font-semibold shrink-0"
              title="Replay the tutorial"
            >📚 Tutorial</button>
          )}
          {/* Start fresh — wipes stale saved data so student isn't stuck with ? sprite */}
          {hasProject && currentProjectId.current && (
            <button
              onClick={async () => {
                if (!confirm('Start a brand-new project? Your saved work will be cleared.')) return
                await fetch(`/api/v1/coding/${currentProjectId.current}`, { method: 'DELETE' })
                // reload with ?fresh=1 so server skips the "use prev week as starter" fallback
                localStorage.removeItem('kk_project')
                window.location.href = window.location.pathname + '?fresh=1'
              }}
              className="text-purple-100 hover:text-white text-xs font-semibold shrink-0"
              title="Clear saved project and start fresh"
            >Start fresh</button>
          )}
          <button
            onClick={async () => {
              const iframeWin = iframeRef.current?.contentWindow as any
              if (!iframeWin) return
              let b64: string | null = null
              if (typeof iframeWin.__kkGetProjectSb3 === 'function') {
                b64 = await iframeWin.__kkGetProjectSb3()
              } else if (iframeWin.__kkLastSb3) {
                b64 = iframeWin.__kkLastSb3
              }
              if (!b64) { alert('Project not ready yet — try again in a moment'); return }
              const prefix = 'data:application/zip;base64,'
              const base64 = b64.startsWith(prefix) ? b64.slice(prefix.length) : b64
              const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
              const blob = new Blob([bytes], { type: 'application/zip' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `${title.replace(/\s+/g, '_')}.sb3`
              a.click()
            }}
            className="font-bold px-3 py-1 rounded-xl text-sm active:scale-95 transition-all shrink-0 bg-green-700 hover:bg-green-600 text-white"
            title="Download your project as a file"
          >⬇ Download</button>
          {/* Load .sb3 from disk — lets students restore a downloaded backup */}
          <input
            ref={sb3UploadRef}
            type="file"
            accept=".sb3"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              e.target.value = ''
              const buf = await file.arrayBuffer()
              const bytes = new Uint8Array(buf)
              let binary = ''
              for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
              const base64 = `data:application/zip;base64,${btoa(binary)}`
              // Write to localStorage then reload — single-load approach
              localStorage.setItem('kk_project', base64)
              projectReadyRef.current = false
              setIframeSrc(EDITOR_URL)
              setEditorKey(k => k + 1) // remount so the new project loads
            }}
          />
          <button
            onClick={() => sb3UploadRef.current?.click()}
            className="text-purple-100 hover:text-white text-xs font-semibold shrink-0"
            title="Load a saved .sb3 file"
          >📂 Load</button>
          {/* Reload iframe — saves first then reloads TurboWarp; fixes stuck/missing blocks */}
          <button
            onClick={async () => {
              if (projectReadyRef.current) await saveScratch()
              const iframeWin = iframeRef.current?.contentWindow as any
              // Always call __kkGetProjectSb3 (live) — __kkLastSb3 is a 1s polling
              // cache and may be stale if the student just added blocks/variables.
              let lastSb3: string | null = null
              if (typeof iframeWin?.__kkGetProjectSb3 === 'function') {
                lastSb3 = await iframeWin.__kkGetProjectSb3()
              } else {
                lastSb3 = iframeWin?.__kkLastSb3 ?? null
              }
              if (lastSb3) localStorage.setItem('kk_project', lastSb3)
              projectReadyRef.current = false
              setIframeSrc(EDITOR_URL)
              setEditorKey(k => k + 1) // remount: same URL would not reload
            }}
            className="text-purple-100 hover:text-white text-xs font-semibold shrink-0"
            title="Reload coding editor (fixes missing blocks)"
          >🔄 Reload</button>
          <button
            ref={pythonButtonRef}
            type="button"
            onClick={togglePython}
            aria-pressed={pythonOpen}
            aria-controls="python-panel"
            className={`inline-flex items-center gap-2 min-h-[44px] font-black px-5 py-2 rounded-2xl text-base lg:text-lg transition-colors shrink-0 border-2 shadow-sm focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white
              ${pythonOpen ? 'bg-transparent text-white border-white/80 hover:bg-white/10' : 'bg-[#fbf6ea] text-purple-900 border-[#fbf6ea] hover:bg-white'}`}
            title="See your blocks as Python"
          ><span aria-hidden="true" className="text-xl leading-none">🐍</span>{pythonOpen ? 'Hide Python' : 'Show Python'}</button>
          <button
            onClick={saveScratch}
            className={`font-bold px-3 py-1 rounded-xl text-sm active:scale-95 transition-all shrink-0
              ${!hasProject
                ? 'bg-yellow-300 hover:bg-yellow-200 text-yellow-950 ring-2 ring-yellow-100'
                : 'bg-purple-900 hover:bg-purple-800 text-white'}`}
          >{!hasProject ? '💾 Save first!' : 'Save'}</button>
          <button
            onClick={async () => {
              if (!confirm('Sign out? Your project will be saved first.')) return
              if (projectReadyRef.current) {
                try { await saveScratch() } catch {}
              }
              const form = document.createElement('form')
              form.method = 'POST'
              form.action = '/api/v1/auth/logout'
              document.body.appendChild(form)
              form.submit()
            }}
            className="text-purple-100 hover:text-white text-xs font-semibold ml-1 shrink-0"
          >Sign out</button>
        </header>

        {(challenges?.length ?? 0) > 0 && (
          <ChallengesPanel
            challenges={challenges!}
            unlockedChallenges={unlockedChallenges}
            open={challengeOpen}
            onToggle={() => setChallengeOpen(v => !v)}
          />
        )}
        {/* Auto-unlock celebration — same look as StepPanel's toast; tap to dismiss */}
        {celebration && (
          <button
            onClick={() => setCelebration(null)}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white text-sm font-black px-5 py-2.5 rounded-2xl shadow-xl animate-bounce whitespace-nowrap"
          >
            {celebration}
          </button>
        )}
        {!teacherOnly && (gradeBand !== 'g1-2' || showStepsForG12) && (
          <StepPanel
            steps={steps} challenge={challenge} g12StopAfter={g12StopAfter} stretchFrom={stretchFrom}
            currentStep={currentStep} onStepChange={handleStepChange}
            onComplete={handleStepComplete}
            onDone={() => router.push('/dashboard')}
            onSpeak={(text) => speak(text, ttsRate)}
            onKeeBotToggle={toggleKeeBot}
            keeBotOpen={chatOpen}
            gradeBand={gradeBand ?? undefined}
            open={stepsOpen}
            onToggle={() => setStepsOpen(v => !v)}
          />
        )}

        {/* Main area: iframe + optional KeeBot side panel, side by side */}
        <div className="flex-1 flex flex-row overflow-hidden min-h-0">
          <div className="relative flex-1 flex flex-col min-h-0 min-w-0">
            {loadError ? (
              <div role="alert" className="flex-1 flex items-center justify-center bg-[#fbf6ea] p-6">
                <div className="max-w-md text-center text-[#2b2118]">
                  <p className="text-lg font-black">We couldn&apos;t open your saved project.</p>
                  <p className="mt-2 text-[15px] leading-relaxed">Your saved work is still safe. Nothing was changed.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadError(null)
                      projectReadyRef.current = false
                      setIframeSrc(null)
                      setLoadAttempt(a => a + 1)
                      setEditorKey(k => k + 1)
                    }}
                    className="mt-4 min-h-[44px] rounded-xl bg-purple-600 px-5 font-bold text-white hover:bg-purple-500 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#2b2118]"
                  >Try again</button>
                </div>
              </div>
            ) : iframeSrc ? (
              <iframe
                key={editorKey}
                ref={iframeRef}
                src={iframeSrc}
                className="flex-1 w-full border-0 min-h-0 [pointer-events:var(--kk-iframe-pe,auto)]"
                allow="microphone; camera"
                title="Scratch Editor"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white">
                <p className="text-purple-400 text-sm animate-pulse">Loading your project…</p>
              </div>
            )}
            {/* Narrow screens: Python covers the editor as a sheet. The iframe
                stays mounted underneath, so blocks and scroll position survive. */}
            {pythonMounted && !sideBySide && (
              <div className={`absolute inset-0 z-20 ${pythonOpen ? '' : 'hidden'}`}>
                <PythonPanel
                  iframeRef={iframeRef}
                  open={pythonOpen}
                  generation={`${contentItemId}:${editorKey}`}
                  onClose={togglePython}
                  variant="sheet"
                />
              </div>
            )}
            {/* First-visit hint — no saved project yet */}
            {!hasProject && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                <div role="status" className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950 shadow-md">
                  Not saved yet. Saving by itself in a few seconds…
                </div>
              </div>
            )}
          </div>

          {/* Wide screens: Python beside the editor, width adjustable */}
          {pythonMounted && sideBySide && (
            <div
              className={`relative shrink-0 border-l-2 border-[#2b2118] transition-[width] duration-[180ms] ease-out motion-reduce:transition-none ${pythonOpen ? '' : 'hidden'}`}
              style={{ width: panelWidth }}
            >
              <PanelResizer width={panelWidth} onChange={setPanelWidth} />
              <PythonPanel
                iframeRef={iframeRef}
                open={pythonOpen}
                generation={`${contentItemId}:${editorKey}`}
                onClose={togglePython}
                variant="side"
              />
            </div>
          )}

          {/* KeeBot side panel — sits beside the iframe on lg+; overlay on small screens */}
          <KeeBotPanel
            open={chatOpen}
            onToggle={toggleKeeBot}
            messages={messages}
            input={chatInput}
            onInputChange={setChatInput}
            onSend={() => askKeeBot(chatInput)}
            onListen={startListening}
            loading={chatLoading}
            chatEndRef={chatEndRef}
          />
        </div>
      </main>
    )
  }

  return (
    <main className="flex flex-col h-screen overflow-hidden bg-purple-50">
      <header className="bg-purple-700 text-white px-4 py-3 flex items-center gap-3 shrink-0">
        <button onClick={async () => { await savePython(); router.back() }} className="text-purple-200 text-2xl">←</button>
        <div className="flex-1 min-w-0">
          <h1 className="font-black text-lg truncate">💻 {title}</h1>
          <p className="text-purple-200 text-xs flex items-center gap-2">
            {theme && <span>{theme}</span>}
            {gradeBand && <span className="bg-purple-900/60 text-white font-bold px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide">{gradeBand}</span>}
          </p>
        </div>
        {headerStatus}
        <button onClick={savePython}
          className="bg-purple-900 hover:bg-purple-800 text-white font-bold px-3 py-1 rounded-xl text-sm active:scale-95 transition-all">
          Save
        </button>
        <form action="/api/v1/auth/logout" method="POST">
          <button type="submit" className="text-purple-100 hover:text-white text-xs font-semibold ml-1">Sign out</button>
        </form>
      </header>

      <StepPanel
        steps={steps} challenge={challenge} g12StopAfter={g12StopAfter}
        currentStep={currentStep} onStepChange={handleStepChange}
        onComplete={handleStepComplete}
        onDone={() => router.push('/dashboard')}
        onSpeak={(text) => speak(text, ttsRate)}
        onKeeBotToggle={() => setChatOpen(v => !v)}
        keeBotOpen={chatOpen}
      />

      <div className="flex-1 flex flex-row overflow-hidden min-h-0">
        <div className="flex-1 overflow-hidden min-h-0">
          <PythonEditor
            initialCode={savedCode ?? '# Write your Python code here\nprint("Hello, World!")'}
            onCodeChange={code => { pyCode.current = code }}
          />
        </div>
        <KeeBotPanel
          open={chatOpen}
          onToggle={() => setChatOpen(v => !v)}
          messages={messages}
          input={chatInput}
          onInputChange={setChatInput}
          onSend={() => askKeeBot(chatInput)}
          onListen={startListening}
          loading={chatLoading}
          chatEndRef={chatEndRef}
        />
      </div>
    </main>
  )
}

// ── Python panel resize handle — pointer drag or arrow keys ─────────────────
function PanelResizer({ width, onChange }: { width: number; onChange: (w: number) => void }) {
  const clamp = (w: number) => Math.round(Math.min(Math.max(w, PANEL_MIN_WIDTH), maxPanelWidth()))
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize the Python panel"
      aria-valuenow={width}
      aria-valuemin={PANEL_MIN_WIDTH}
      aria-valuemax={560}
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); onChange(clamp(width + 32)) }
        if (e.key === 'ArrowRight') { e.preventDefault(); onChange(clamp(width - 32)) }
      }}
      onPointerDown={e => {
        const startX = e.clientX
        const startW = width
        const el = e.currentTarget
        el.setPointerCapture(e.pointerId)
        // The iframe would swallow pointer events mid-drag; pause it.
        document.body.style.setProperty('--kk-iframe-pe', 'none')
        const move = (ev: PointerEvent) => onChange(clamp(startW + (startX - ev.clientX)))
        const up = () => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', up)
          document.body.style.removeProperty('--kk-iframe-pe')
        }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerup', up)
      }}
      className="absolute -left-[7px] top-0 z-10 h-full w-3 cursor-col-resize touch-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#6d28d9]"
    />
  )
}

// ── Step-by-step panel — one step at a time ───────────────────────────────
// Read by 6- to 10-year-olds on classroom Chromebooks: large type, short
// lines, generous leading, and the optional steps clearly marked as optional.
function StepPanel({
  steps, challenge, currentStep, onStepChange, onComplete, onDone, onSpeak, onKeeBotToggle, keeBotOpen, gradeBand, g12StopAfter, stretchFrom, open = true, onToggle,
}: {
  steps?: (string | Record<string, string>)[]
  challenge?: string
  currentStep: number
  onStepChange: (n: number) => void
  onComplete?: () => void
  onDone?: () => void
  onSpeak?: (text: string) => void
  onKeeBotToggle?: () => void
  keeBotOpen?: boolean
  gradeBand?: string
  g12StopAfter?: number
  /** 1-based index of the first optional step. */
  stretchFrom?: number
  open?: boolean
  onToggle?: () => void
}) {
  const [toast, setToast] = useState<string | null>(null)
  const stepScrollRef = useRef<HTMLDivElement>(null)

  // Scroll step text back to top whenever the step changes
  useEffect(() => {
    if (stepScrollRef.current) {
      stepScrollRef.current.scrollTop = 0
    }
  }, [currentStep])

  if (!steps || steps.length === 0) return null
  const total   = steps.length
  // Steps can be plain strings OR rich objects {emoji, title, text, tip} from newer seed scripts
  const rawStep = steps[currentStep] ?? ''
  const stepObj = typeof rawStep === 'object' ? rawStep as any : null
  const step    = stepObj
    ? `${stepObj.emoji ?? ''} ${stepObj.title ?? ''}\n${stepObj.text ?? ''}`.trim()
    : (rawStep as string).trim().replace(/\n{2,}/g, '\n')
  const tip: string | null = typeof stepObj?.tip === 'string' ? stepObj.tip : null

  // Split step into title (first line) and body (rest).
  // Strip the redundant "Step N — " prefix from the first line since the
  // header already shows the step number.
  // Remove any line that is purely a step counter like "🎮 Step 2 of 6"
  const stepLines = step.split('\n').filter(
    line => !/^.{0,5}step\s+\d+(\s+of\s+\d+)?\s*$/i.test(line.trim())
  )
  const rawTitle = (stepLines[0] ?? '')
    .replace(/^.{0,5}step\s+\d+(\s+of\s+\d+)?\s*[—–:-]+\s*/i, '').trim()
  const stepBody  = stepLines.slice(1).join('\n').trim()
  // "Check:" is what the child looks for on the stage: give it its own line.
  const checkAt   = stepBody.search(/\bCheck:/)
  const doText    = checkAt > 0 ? stepBody.slice(0, checkAt).trim() : stepBody
  const checkText = checkAt > 0 ? stepBody.slice(checkAt + 'Check:'.length).trim() : null
  const isFirst = currentStep === 0
  const isLast  = currentStep === total - 1

  // Optional steps (winter games): "Bonus:" for G1-2, "Challenge:" for G3-4.
  const coreCount  = stretchFrom != null && stretchFrom >= 2 && stretchFrom <= total ? stretchFrom - 1 : total
  const isOptional = currentStep >= coreCount
  const optionalWord = gradeBand === 'g1-2' ? 'Bonus' : 'Challenge'
  // The label already says Bonus/Challenge: drop the prefix from the title.
  const stepTitle = isOptional
    ? rawTitle.replace(/^((?:\S+\s)?)(?:Bonus|Challenge|Stretch):\s*(\S)/, (_m, lead: string, first: string) => lead + first.toUpperCase())
    : rawTitle
  const isLastCore = coreCount < total && currentStep === coreCount - 1
  // Legacy lessons: G3-4 challenge banner after the G1-2 finish line
  const isChallenge = !isOptional && g12StopAfter != null && currentStep >= g12StopAfter

  function handleNext() {
    if (isLast) {
      setToast('🎉 All steps done! Amazing work!')
      onComplete?.()
      setTimeout(() => onDone?.(), 1200)
    } else if (isLastCore) {
      setToast(`🏆 You built the whole game! ${optionalWord === 'Bonus' ? 'Want a bonus?' : 'Try a challenge!'}`)
      onStepChange(currentStep + 1)
    } else {
      setToast(`✅ Step ${currentStep + 1} done! On to step ${currentStep + 2}!`)
      onStepChange(currentStep + 1)
    }
    setTimeout(() => setToast(null), 2200)
  }

  const label = isOptional
    ? `⭐ ${optionalWord} ${currentStep - coreCount + 1} of ${total - coreCount} · optional`
    : isChallenge
      ? `🔥 G3-4 Challenge · Step ${currentStep + 1} of ${total}`
      : `Step ${currentStep + 1} of ${coreCount}`

  return (
    <section
      aria-label="Instructions"
      className={`border-b shrink-0 relative ${isOptional ? 'bg-violet-50 border-violet-200' : 'bg-[#fffbeb] border-yellow-200'}`}
    >
      {/* Collapse toggle header */}
      {onToggle && (
        <button
          onClick={onToggle}
          aria-expanded={open}
          className={`w-full flex items-center justify-between px-4 py-2 text-sm font-black transition-colors
            ${isOptional ? 'bg-violet-100 hover:bg-violet-200 text-violet-900' : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-900'}`}
        >
          <span>📋 Instructions · {label}</span>
          <span>{open ? '▲ Hide' : '▼ Show'}</span>
        </button>
      )}
      {!open ? null : <>
      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none" role="status">
          <div className="bg-green-700 text-white text-base font-black px-5 py-2.5 rounded-2xl shadow-xl animate-bounce whitespace-nowrap">
            {toast}
          </div>
        </div>
      )}

      <div className="px-3 py-3 flex items-center gap-3">
        {/* Prev */}
        <button
          onClick={() => onStepChange(currentStep - 1)}
          onMouseDown={e => e.preventDefault()}
          disabled={isFirst}
          aria-label="Previous step"
          className="bg-yellow-200 hover:bg-yellow-300 disabled:opacity-25 text-yellow-900 font-black text-2xl w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center active:scale-95 transition-all"
        >←</button>

        {/* Step text */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-black uppercase tracking-wide mb-1 ${isOptional ? 'text-violet-800' : isChallenge ? 'text-purple-700' : 'text-yellow-900'}`}>
            {label}
          </p>
          {isChallenge && (
            <p className="text-sm font-semibold text-purple-700 bg-purple-50 rounded px-2 py-0.5 mb-1 leading-tight">
              G1-2 — great job, you&apos;re done! G3-4 — keep going! 🚀
            </p>
          )}
          {isOptional && currentStep === coreCount && (
            <p className="text-base font-bold text-violet-900 mb-1">
              You finished the game! {optionalWord === 'Bonus' ? 'This bonus is extra. Try it if you want.' : 'These challenges are extra. Pick any you like.'}
            </p>
          )}
          <div ref={stepScrollRef} className="max-h-44 overflow-y-auto pr-1 max-w-[72ch]">
            <h2 className="text-xl lg:text-2xl font-black text-gray-900 leading-tight mb-1">{stepTitle}</h2>
            {doText && <p className="text-lg lg:text-xl text-gray-900 leading-relaxed whitespace-pre-line">{doText}</p>}
            {checkText && (
              <p className="mt-1.5 text-lg lg:text-xl leading-relaxed text-green-900">
                <span className="font-black">✔ Check:</span> {checkText}
              </p>
            )}
            {tip && (
              <p className="mt-1.5 text-base lg:text-lg leading-relaxed text-gray-700">
                <span className="font-black">💡 Tip:</span> {tip}
              </p>
            )}
          </div>
        </div>

        {/* Read aloud */}
        {onSpeak && (
          <button
            onClick={() => onSpeak(tip ? `${step}\nTip: ${tip}` : step)}
            onMouseDown={e => e.preventDefault()}
            title="Read aloud"
            aria-label="Read this step aloud"
            className="bg-white hover:bg-yellow-100 border-2 border-yellow-300 text-2xl shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center active:scale-95 transition-all"
          >🔊</button>
        )}

        {/* Done / Next step button */}
        <button
          onClick={handleNext}
          onMouseDown={e => e.preventDefault()}
          className={`font-black text-lg px-4 min-h-[48px] rounded-2xl shrink-0 flex items-center gap-1.5 active:scale-95 transition-all
            ${isLast
              ? 'bg-green-700 hover:bg-green-600 text-white'
              : 'bg-yellow-400 hover:bg-yellow-300 text-yellow-950'}`}
        >
          {isLast ? '🎉 Done!' : '✅ Next →'}
        </button>

        {/* KeeBot toggle */}
        {onKeeBotToggle && (
          <button
            onClick={onKeeBotToggle}
            onMouseDown={e => e.preventDefault()}
            aria-label="Ask KeeBot"
            className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-2xl transition-all active:scale-95
              ${keeBotOpen ? 'bg-purple-500 text-white' : 'bg-purple-100 hover:bg-purple-200 text-purple-600'}`}
            title="Ask KeeBot"
          >🤖</button>
        )}
      </div>
      </>}
    </section>
  )
}

// ── Challenges panel — collapsible strip showing unlockable challenge cards ──
function ChallengesPanel({
  challenges, unlockedChallenges, open, onToggle,
}: {
  challenges: Challenge[]
  unlockedChallenges: string[]
  open: boolean
  onToggle: () => void
}) {
  const unlockedSet = new Set(unlockedChallenges)
  const unlockedCount = challenges.filter(c => unlockedSet.has(c.id)).length

  if (!open) {
    return (
      <div className="bg-yellow-50 border-b border-yellow-200 shrink-0">
        <button
          onClick={onToggle}
          className="w-full px-4 py-2 flex items-center gap-2 text-sm font-bold text-yellow-800 hover:bg-yellow-100 transition-colors"
        >
          <span>🎯 Challenges</span>
          <span className="bg-yellow-200 text-yellow-900 text-xs font-black px-2 py-0.5 rounded-full">
            {unlockedCount}/{challenges.length} unlocked
          </span>
          <span className="ml-auto text-yellow-500">▼ Show</span>
        </button>
      </div>
    )
  }

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 shrink-0">
      {/* Panel header */}
      <button
        onClick={onToggle}
        className="w-full px-4 py-2 flex items-center gap-2 text-sm font-bold text-yellow-800 hover:bg-yellow-100 transition-colors border-b border-yellow-200"
      >
        <span>🎯 Challenges</span>
        <span className="bg-yellow-200 text-yellow-900 text-xs font-black px-2 py-0.5 rounded-full">
          {unlockedCount}/{challenges.length} unlocked
        </span>
        <span className="ml-auto text-yellow-500">▲ Hide</span>
      </button>

      {/* Challenge cards — compact row, no code steps shown to students */}
      <div className="flex gap-2 overflow-x-auto px-4 py-2 pb-2">
        {challenges.map(c => (
          <ChallengeCard key={c.id} challenge={c} isUnlocked={unlockedSet.has(c.id)} />
        ))}
      </div>
    </div>
  )
}

function ChallengeCard({ challenge: c, isUnlocked }: { challenge: Challenge; isUnlocked: boolean }) {
  const [tipsOpen, setTipsOpen] = useState(false)
  return (
    <div
      className={`shrink-0 w-52 rounded-xl border-2 px-3 py-2 flex flex-col gap-1 transition-all
        ${isUnlocked
          ? 'bg-white border-yellow-400 shadow-sm'
          : 'bg-yellow-100/50 border-yellow-200 opacity-60'}`}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-base">{isUnlocked ? '🎯' : '🔒'}</span>
        <p className={`font-black text-xs leading-tight ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
          {c.title}
        </p>
      </div>
      {isUnlocked ? (
        <>
          <p className="text-[11px] text-gray-600 leading-snug">{c.hint}</p>
          {(c.tips?.length ?? 0) > 0 && (
            <>
              <button
                onClick={() => setTipsOpen(v => !v)}
                className="mt-0.5 text-[10px] font-bold text-yellow-700 hover:text-yellow-900 flex items-center gap-1 transition-colors"
              >
                💡 Tips {tipsOpen ? '▲' : '▼'}
              </button>
              {tipsOpen && (
                <ol className="mt-1 flex flex-col gap-0.5 pl-3 list-decimal">
                  {c.tips!.map((tip, i) => (
                    <li key={i} className="text-[10px] text-gray-600 leading-snug">{tip}</li>
                  ))}
                </ol>
              )}
            </>
          )}
        </>
      ) : (
        <p className="text-[11px] text-gray-400 italic">Ask your teacher to unlock!</p>
      )}
    </div>
  )
}

// ── KeeBot panel — side panel on desktop, bottom sheet on mobile ──────────
function KeeBotPanel({
  open, onToggle, messages, input, onInputChange, onSend, onListen, loading, chatEndRef,
}: {
  open: boolean
  onToggle: () => void
  messages: { role: 'user' | 'bot'; text: string }[]
  input: string
  onInputChange: (v: string) => void
  onSend: () => void
  onListen: () => void
  loading: boolean
  chatEndRef: React.RefObject<HTMLDivElement>
}) {
  if (!open) return null
  return (
    <>
      {/* Mobile: full-screen bottom sheet overlay */}
      <div className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end">
        <div className="absolute inset-0 bg-black/30" onClick={onToggle} />
        <div className="relative flex flex-col bg-white rounded-t-3xl shadow-2xl" style={{ maxHeight: '70vh' }}>
          <div className="bg-purple-600 text-white px-4 py-3 flex items-center justify-between rounded-t-3xl shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <div>
                <p className="font-black text-sm leading-none">KeeBot</p>
                <p className="text-purple-200 text-xs">Your coding helper!</p>
              </div>
            </div>
            <button onClick={onToggle} className="text-purple-200 hover:text-white font-bold px-2">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-purple-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`rounded-2xl px-3 py-2 max-w-[85%] text-sm leading-relaxed
                  ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-br-sm' : 'bg-white text-gray-700 border border-purple-100 rounded-bl-sm shadow-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-purple-100 rounded-2xl px-3 py-2 text-sm text-gray-400 shadow-sm animate-pulse">KeeBot is thinking…</div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="px-3 py-3 border-t border-purple-100 bg-white shrink-0 flex gap-2">
            <button onClick={onListen} title="Speak" className="text-purple-400 hover:text-purple-600 text-xl shrink-0">🎤</button>
            <input type="text" value={input} onChange={e => onInputChange(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !loading) onSend() }}
              placeholder="Ask me anything…"
              className="flex-1 text-sm border border-purple-200 rounded-xl px-3 py-2 focus:outline-none focus:border-purple-400" />
            <button onClick={onSend} disabled={loading || !input.trim()}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-sm font-bold px-3 py-2 rounded-xl shrink-0">Ask</button>
          </div>
        </div>
      </div>

      {/* Desktop: side panel beside the iframe */}
      <div className="hidden lg:flex w-64 flex-col bg-white border-l border-purple-100 shadow-lg shrink-0">
      {/* Header */}
      <div className="bg-purple-600 text-white px-3 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-lg">🤖</span>
          <div>
            <p className="font-black text-sm leading-none">KeeBot</p>
            <p className="text-purple-200 text-xs">Your coding helper!</p>
          </div>
        </div>
        <button onClick={onToggle} className="text-purple-200 hover:text-white font-bold px-1">✕</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-purple-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-2xl px-3 py-2 max-w-[90%] text-xs leading-relaxed
              ${msg.role === 'user'
                ? 'bg-purple-600 text-white rounded-br-sm'
                : 'bg-white text-gray-700 border border-purple-100 rounded-bl-sm shadow-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-purple-100 rounded-2xl rounded-bl-sm px-3 py-2 text-xs text-gray-400 shadow-sm animate-pulse">
              KeeBot is thinking…
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="px-2 py-2 border-t border-purple-100 bg-white shrink-0 flex gap-1">
        <button
          onClick={onListen}
          onMouseDown={e => e.preventDefault()}
          title="Speak your question"
          className="text-purple-400 hover:text-purple-600 text-lg shrink-0"
        >🎤</button>
        <input
          type="text"
          value={input}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !loading) onSend() }}
          placeholder="Ask me…"
          className="flex-1 text-xs border border-purple-200 rounded-xl px-2 py-1.5 focus:outline-none focus:border-purple-400 min-w-0"
        />
        <button
          onClick={onSend}
          disabled={loading || !input.trim()}
          onMouseDown={e => e.preventDefault()}
          className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-bold px-2 py-1.5 rounded-xl shrink-0"
        >Ask</button>
      </div>
    </div>
    </>
  )
}

// ── Python editor ──────────────────────────────────────────────────────────
function PythonEditor({ initialCode, onCodeChange }: { initialCode: string; onCodeChange: (c: string) => void }) {
  const [output, setOutput] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const [code, setCode] = useState(initialCode)
  const pyodideRef = useRef<any>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (typeof window === 'undefined') return
      if (!(window as any).loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js'
          script.onload = () => resolve()
          script.onerror = reject
          document.head.appendChild(script)
        })
      }
      if (!cancelled) pyodideRef.current = await (window as any).loadPyodide()
    }
    load()
    return () => { cancelled = true }
  }, [])

  async function runCode() {
    setRunning(true)
    setOutput([])
    try {
      if (!pyodideRef.current) { setOutput(['⚠ Python is still loading. Try again in a moment!']); return }
      const captured: string[] = []
      pyodideRef.current.setStdout({ batched: (s: string) => captured.push(s) })
      pyodideRef.current.setStderr({ batched: (s: string) => captured.push(`Error: ${s}`) })
      await pyodideRef.current.runPythonAsync(code)
      setOutput(captured.length ? captured : ['(no output)'])
    } catch (e: any) {
      setOutput([`Error: ${e.message}`])
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <textarea
        className="flex-1 font-mono text-sm p-4 bg-gray-900 text-green-300 resize-none focus:outline-none"
        value={code}
        onChange={e => { setCode(e.target.value); onCodeChange(e.target.value) }}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
        placeholder="# Write Python here"
      />
      <div className="bg-gray-800 px-4 py-2 flex items-center gap-3">
        <button onClick={runCode} disabled={running}
          className="bg-green-500 hover:bg-green-400 text-white font-bold px-4 py-1.5 rounded-xl text-sm disabled:opacity-50">
          {running ? '▶ Running…' : '▶ Run'}
        </button>
        {output.length > 0 && <button onClick={() => setOutput([])} className="text-gray-400 text-sm">Clear</button>}
      </div>
      {output.length > 0 && (
        <div className="bg-black text-green-400 font-mono text-sm p-4 max-h-40 overflow-y-auto">
          {output.map((line, i) => <div key={i}>{line}</div>)}
        </div>
      )}
    </div>
  )
}
