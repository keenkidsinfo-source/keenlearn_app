'use client'

import { useState, useCallback } from 'react'

interface Challenge {
  id: string
  title: string
  hint: string
  blocks?: string[]
  tips?: string[]
}

interface StudentRow {
  id: string
  name: string
  unlockedChallenges: string[]
}

interface Props {
  students: StudentRow[]
  challenges: Challenge[]
  contentItemId: string  // the content_items.id for this coding day
}

export function CodingClassClient({ students: initialStudents, challenges, contentItemId }: Props) {
  const [students, setStudents] = useState(initialStudents)
  const [busy, setBusy] = useState<string | null>(null)  // `${studentId}:${challengeId}`

  const toggle = useCallback(async (studentId: string, challengeId: string, currentlyUnlocked: boolean) => {
    const key = `${studentId}:${challengeId}`
    setBusy(key)
    try {
      const res = await fetch('/api/v1/teacher/unlock-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          contentItemId,
          challengeId,
          unlock: !currentlyUnlocked,
        }),
      })
      const data = await res.json()
      if (!res.ok) { alert(data.error ?? 'Failed'); return }
      // Update local state with new unlocked list
      setStudents(prev => prev.map(s =>
        s.id === studentId
          ? { ...s, unlockedChallenges: data.unlockedChallenges }
          : s
      ))
    } catch (e: any) {
      alert(e?.message ?? 'Network error')
    } finally {
      setBusy(null)
    }
  }, [contentItemId])

  // Unlock ALL remaining challenges for one student
  const unlockAll = useCallback(async (student: StudentRow) => {
    const locked = challenges.filter(c => !student.unlockedChallenges.includes(c.id))
    for (const c of locked) {
      await toggle(student.id, c.id, false)
    }
  }, [challenges, toggle])

  // Unlock the next locked challenge for one student
  const unlockNext = useCallback(async (student: StudentRow) => {
    const next = challenges.find(c => !student.unlockedChallenges.includes(c.id))
    if (next) await toggle(student.id, next.id, false)
  }, [challenges, toggle])

  return (
    <div className="space-y-3">
      {students.map(student => {
        const unlockedSet = new Set(student.unlockedChallenges)
        const unlockedCount = challenges.filter(c => unlockedSet.has(c.id)).length
        const allDone = unlockedCount === challenges.length

        return (
          <div key={student.id} className="bg-white/60 rounded-xl border border-paper-edge overflow-hidden">
            {/* Student header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-paper-deep border-b border-paper-edge">
              <div className="w-8 h-8 rounded-full bg-accent-tint flex items-center justify-center text-sm font-black text-accent-dark">
                {student.name.charAt(0).toUpperCase()}
              </div>
              <p className="font-bold text-ink flex-1">{student.name}</p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                ${allDone ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-950'}`}>
                {unlockedCount}/{challenges.length} unlocked
              </span>
              {!allDone && (
                <button
                  onClick={() => unlockNext(student)}
                  disabled={!!busy}
                  className="text-xs font-bold bg-amber-400 hover:bg-amber-300 text-ink px-2.5 py-1 rounded-lg disabled:opacity-50 transition-colors active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  + Next
                </button>
              )}
              {!allDone && (
                <button
                  onClick={() => unlockAll(student)}
                  disabled={!!busy}
                  className="text-xs font-bold bg-accent-tint hover:bg-paper-edge text-accent-dark px-2.5 py-1 rounded-lg disabled:opacity-50 transition-colors active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  Unlock all
                </button>
              )}
            </div>

            {/* Challenge chips */}
            <div className="flex flex-wrap gap-2 px-4 py-3">
              {challenges.map(c => {
                const isUnlocked = unlockedSet.has(c.id)
                const isBusy = busy === `${student.id}:${c.id}`
                return (
                  <button
                    key={c.id}
                    onClick={() => toggle(student.id, c.id, isUnlocked)}
                    disabled={!!busy}
                    title={isUnlocked ? `Lock "${c.title}"` : `Unlock "${c.title}"`}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors active:scale-[0.98] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                      ${isUnlocked
                        ? 'bg-green-700 hover:bg-green-800 text-white'
                        : 'bg-paper-deep hover:bg-paper-edge text-ink-soft border border-paper-edge'}`}
                  >
                    {isBusy ? '…' : isUnlocked ? '✓' : '🔒'}
                    {c.title}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
