'use client'

import { useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { AlertIcon, ArrowRightIcon, ChevronLeftIcon, ClockIcon } from '@/components/student/icons'
import { LoginArt } from './LoginArt'

/** Shared text-field look for the login steps. */
const FIELD = 'w-full rounded-2xl border-2 border-paper-edge bg-paper px-4 py-3 text-ink placeholder:text-ink-faint transition-colors duration-150 focus:border-accent focus:bg-white focus:outline-none'

type LoginStep = 'select-type' | 'enter-name' | 'disambiguate' | 'enter-pin' | 'teacher-form'

interface NameOption { id: string; firstName: string }

function LoginForm() {
  const router = useRouter()

  const [step, setStep]               = useState<LoginStep>('select-type')
  const [lastName, setLastName]       = useState('')
  const [options, setOptions]         = useState<NameOption[]>([])
  const [pendingUserId, setPendingUserId] = useState('')
  const [pendingFirstName, setPendingFirstName] = useState('')
  const [pin, setPin]                 = useState('')
  const [error, setError]             = useState('')
  const [loading, setLoading]         = useState(false)

  // Teacher form
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')

  async function handleNameSubmit() {
    if (!lastName.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'student', lastName: lastName.trim() }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Something went wrong.'); return }

      if (json.data?.needsDisambiguation) {
        setOptions(json.data.options)
        setStep('disambiguate')
      } else if (json.data?.needsPin) {
        setPendingUserId(json.data.userId)
        setPendingFirstName(json.data.firstName)
        setPin('')
        setStep('enter-pin')
      }
    } catch {
      setError('Something went wrong. Try again!')
    } finally {
      setLoading(false)
    }
  }

  async function handleDisambiguate(userId: string) {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'student', userId }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Something went wrong.'); return }

      if (json.data?.needsPin) {
        setPendingUserId(json.data.userId)
        setPendingFirstName(json.data.firstName)
        setPin('')
        setStep('enter-pin')
      }
    } catch {
      setError('Something went wrong. Try again!')
    } finally {
      setLoading(false)
    }
  }

  async function handlePinSubmit() {
    if (pin.length < 2) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'student', userId: pendingUserId, pin }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Something went wrong.'); setPin(''); return }
      router.push('/dashboard')
    } catch {
      setError('Something went wrong. Try again!')
    } finally {
      setLoading(false)
    }
  }

  const [pendingApproval, setPendingApproval] = useState(false)

  async function handleTeacherLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPendingApproval(false)
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'teacher', email, password }),
      })
      const json = await res.json()
      if (!res.ok) {
        if (json.code === 'PENDING_APPROVAL') { setPendingApproval(true); return }
        setError('Invalid email or password.')
        return
      }
      router.push(json.data?.role === 'admin' ? '/admin' : '/teacher')
    } catch {
      setError('Something went wrong. Try again!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="storybook min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-5xl content-center items-center gap-6 px-5 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] md:gap-14 md:px-10">
        {/* Title page */}
        <div className="flex flex-col gap-2 md:gap-3">
          <h1 className="font-display text-[2.5rem] font-semibold leading-none text-ink md:text-[3.75rem]">
            KeenKids Learn
          </h1>
          <p className="text-lg text-ink-soft md:text-xl">Learn something awesome today!</p>
          <LoginArt className="mt-6 hidden w-full max-w-sm md:block" />
        </div>

        {/* Step panel */}
        <div className="rounded-[1.5rem] border border-paper-edge bg-white p-6 sm:p-8">
          {error && (
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-[#E7B7BD] bg-[#FCEBED] px-4 py-3 text-base font-bold text-[#8E1B2B]">
              <AlertIcon size={22} className="mt-px shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* ── Step: select type ── */}
          {step === 'select-type' && (
            <div className="flex flex-col gap-3">
              <h2 className="mb-2 font-display text-[1.75rem] font-semibold leading-tight">Log in</h2>
              <button onClick={() => setStep('enter-name')} className="btn-accent min-h-[64px] w-full text-xl">
                I&apos;m a student
                <ArrowRightIcon size={24} />
              </button>
              <button onClick={() => setStep('teacher-form')} className="btn-ink w-full">
                I&apos;m a teacher
              </button>
            </div>
          )}

          {/* ── Step: enter last name ── */}
          {step === 'enter-name' && (
            <div className="flex flex-col">
              <h2 id="last-name-label" className="font-display text-[1.75rem] font-semibold leading-tight">What&apos;s your last name?</h2>
              <p className="mt-1 text-base text-ink-soft">Type it exactly as your teacher wrote it.</p>
              <input
                type="text"
                aria-labelledby="last-name-label"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                placeholder="e.g. Smith"
                className={cn(FIELD, 'mt-5 text-center text-3xl font-extrabold')}
                autoCapitalize="words"
                autoComplete="off"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
              />
              <button
                onClick={handleNameSubmit}
                disabled={!lastName.trim() || loading}
                className="btn-accent mt-5 w-full"
              >
                {loading ? 'Checking…' : <>Next <ArrowRightIcon size={22} /></>}
              </button>
              <button onClick={() => { setStep('select-type'); setLastName('') }} className="btn-quiet mt-2 self-start">
                <ChevronLeftIcon size={20} /> Back
              </button>
            </div>
          )}

          {/* ── Step: disambiguate ── */}
          {step === 'disambiguate' && (
            <div className="flex flex-col">
              <h2 className="font-display text-[1.75rem] font-semibold leading-tight">Which one are you?</h2>
              <p className="mt-1 text-base text-ink-soft">Tap your first name.</p>
              <div className="mt-5 flex flex-col gap-3">
                {options.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleDisambiguate(opt.id)}
                    disabled={loading}
                    className="min-h-[60px] w-full rounded-2xl border-2 border-paper-edge bg-paper px-4 py-3 text-2xl font-extrabold text-ink transition-colors duration-150 hover:border-accent hover:bg-accent-tint/50 disabled:opacity-50"
                  >
                    {opt.firstName}
                  </button>
                ))}
              </div>
              <button onClick={() => { setStep('enter-name'); setOptions([]); setLastName('') }} className="btn-quiet mt-3 self-start">
                <ChevronLeftIcon size={20} /> Back
              </button>
            </div>
          )}

          {/* ── Step: enter PIN ── */}
          {step === 'enter-pin' && (
            <div className="flex flex-col">
              <h2 className="font-display text-[1.75rem] font-semibold leading-tight">Hi, {pendingFirstName}!</h2>
              <p id="pin-label" className="mt-1 text-base text-ink-soft">Type your PIN.</p>
              <input
                type="password"
                aria-labelledby="pin-label"
                value={pin}
                onChange={e => { setPin(e.target.value); setError('') }}
                placeholder="PIN"
                className={cn(FIELD, 'mt-5 text-center text-4xl font-extrabold tracking-[0.4em]')}
                autoFocus
                onKeyDown={e => e.key === 'Enter' && pin.length >= 2 && handlePinSubmit()}
              />
              <button
                onClick={handlePinSubmit}
                disabled={pin.length < 2 || loading}
                className="btn-accent mt-5 w-full"
              >
                {loading ? 'Checking…' : <>Go! <ArrowRightIcon size={22} /></>}
              </button>
              <button onClick={() => { setStep('enter-name'); setPin(''); setError('') }} className="btn-quiet mt-2 self-start">
                <ChevronLeftIcon size={20} /> Back
              </button>
            </div>
          )}

          {/* ── Step: teacher form ── */}
          {step === 'teacher-form' && (
            <div className="flex flex-col">
              <h2 className="mb-5 font-display text-[1.75rem] font-semibold leading-tight">Teacher login</h2>

              {pendingApproval ? (
                <div role="status" className="mb-4 flex items-start gap-3 rounded-2xl border border-paper-edge bg-paper-deep p-5">
                  <ClockIcon size={26} className="mt-0.5 shrink-0 text-accent-dark" />
                  <div>
                    <p className="font-extrabold text-ink">Your account is pending approval</p>
                    <p className="mt-1 text-base text-ink-soft">We&apos;ll email you once a KeenKids admin approves your account.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleTeacherLogin} className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5 text-base font-bold text-ink">
                    Email
                    <input type="email" autoComplete="email" value={email}
                      onChange={e => setEmail(e.target.value)}
                      className={cn(FIELD, 'text-lg font-semibold')} required />
                  </label>
                  <label className="flex flex-col gap-1.5 text-base font-bold text-ink">
                    Password
                    <input type="password" autoComplete="current-password" value={password}
                      onChange={e => setPassword(e.target.value)}
                      className={cn(FIELD, 'text-lg font-semibold')} required />
                  </label>
                  <button type="submit" disabled={loading} className="btn-accent mt-1 w-full">
                    {loading ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
              )}

              <p className="mt-5 border-t border-paper-edge pt-4 text-base text-ink-soft">
                New teacher?{' '}
                <a href="/auth/teacher-signup" className="font-bold text-accent-dark underline underline-offset-4 hover:text-ink">Create an account</a>
              </p>
              <button onClick={() => { setStep('select-type'); setPendingApproval(false) }} className="btn-quiet mt-2 self-start">
                <ChevronLeftIcon size={20} /> Back
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
