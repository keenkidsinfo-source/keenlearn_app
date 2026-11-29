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
          <div key={student.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Student header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-sm font-black text-purple-600">
                {student.name.charAt(0).toUpperCase()}
              </div>
              <p className="font-black text-gray-800 flex-1">{student.name}</p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                ${allDone ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {unlockedCount}/{challenges.length} unlocked
              </span>
              {!allDone && (
                <button
                  onClick={() => unlockNext(student)}
                  disabled={!!busy}
                  className="text-xs font-bold bg-yellow-400 hover:bg-yellow-300 text-yellow-900 px-2.5 py-1 rounded-xl disabled:opacity-50 transition-all active:scale-95"
                >
                  + Next
                </button>
              )}
              {!allDone && (
                <button
                  onClick={() => unlockAll(student)}
                  disabled={!!busy}
                  className="text-xs font-bold bg-purple-100 hover:bg-purple-200 text-purple-700 px-2.5 py-1 rounded-xl disabled:opacity-50 transition-all active:scale-95"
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
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-60
                      ${isUnlocked
                        ? 'bg-green-500 hover:bg-green-400 text-white shadow-sm'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-500 border border-gray-200'}`}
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
