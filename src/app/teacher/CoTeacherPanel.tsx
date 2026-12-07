'use client'

import { useState, useEffect } from 'react'

interface CoTeacher {
  id: string
  name: string
  email: string
  isPrimary: boolean
}

export function CoTeacherPanel() {
  const [coTeachers, setCoTeachers] = useState<CoTeacher[]>([])
  const [email, setEmail]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [fetching, setFetching]     = useState(true)
  const [error, setError]           = useState('')
  const [success, setSuccess]       = useState('')
  const [open, setOpen]             = useState(false)

  useEffect(() => {
    if (!open) return
    setFetching(true)
    fetch('/api/v1/teacher/co-teachers')
      .then(r => r.json())
      .then(d => setCoTeachers(d?.data ?? []))
      .catch(() => {})
      .finally(() => setFetching(false))
  }, [open])

  async function add() {
    if (!email.trim()) return
    setLoading(true); setError(''); setSuccess('')
    try {
      const res = await fetch('/api/v1/teacher/co-teachers', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data?.error ?? `Error ${res.status}`); return }
      setSuccess(`${data.data.teacher.name} added!`)
      setEmail('')
      setCoTeachers(prev => [...prev, { ...data.data.teacher, isPrimary: false }])
    } catch { setError('Network error') }
    finally { setLoading(false) }
  }

  async function remove(teacherId: string) {
    try {
      const res = await fetch(`/api/v1/teacher/co-teachers?teacherId=${teacherId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) { setError(data?.error ?? `Error ${res.status}`); return }
      setCoTeachers(prev => prev.filter(t => t.id !== teacherId))
    } catch { setError('Network error') }
  }

  return (
    <div className="border-t border-gray-100 pt-4 mt-4">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 text-sm font-semibold text-ink-faint hover:text-ink transition-colors"
      >
        <span>👥 Co-Teachers</span>
        <span className="text-xs">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {fetching ? (
            <p className="text-xs text-ink-faint animate-pulse">Loading…</p>
          ) : (
            <>
              {coTeachers.length === 0 ? (
                <p className="text-xs text-ink-faint">No co-teachers assigned yet.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {coTeachers.map(t => (
                    <div key={t.id} className="flex items-center gap-2 text-xs bg-gray-50 rounded-lg px-3 py-2">
                      <span className="flex-1 font-semibold text-ink">{t.name}</span>
                      <span className="text-ink-faint">{t.email}</span>
                      {t.isPrimary
                        ? <span className="text-accent-dark font-semibold">Primary</span>
                        : <button onClick={() => remove(t.id)} className="text-red-700 hover:text-red-800 font-semibold">Remove</button>
                      }
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && add()}
                  placeholder="Co-teacher email address"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <button
                  onClick={add}
                  disabled={loading || !email.trim()}
                  className="bg-accent hover:bg-accent-dark disabled:opacity-40 text-white font-bold px-3 py-2 rounded-lg text-xs transition-all"
                >
                  {loading ? '…' : 'Add'}
                </button>
              </div>

              {error   && <p className="text-red-500 text-xs">{error}</p>}
              {success && <p className="text-green-700 text-xs">{success}</p>}
            </>
          )}
        </div>
      )}
    </div>
  )
}
