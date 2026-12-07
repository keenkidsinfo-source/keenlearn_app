'use client'

import Link from 'next/link'
import { SUBJECT_LABEL, DAY_LABELS } from '@/lib/utils'
import type { Subject } from '@/lib/db/schema'
import { cn } from '@/lib/utils'
import {
  SubjectIcon, ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon, CalendarIcon, ChartIcon,
} from '@/components/student/icons'

interface WeekDay {
  dow: number      // 1=Mon … 5=Fri
  subject: string | null
  dayId: string | null
  theme: string | null
}

interface Props {
  weekDays: WeekDay[]
  weekStart: string   // YYYY-MM-DD Monday passed from server
  hasContent: boolean
  canEnterResults?: boolean  // false for G1-2 — teacher handles their data
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00') // noon to avoid DST edge cases
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function getCurrentMondayStr(): string {
  const today = new Date()
  const day = today.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(today)
  monday.setDate(today.getDate() + diff)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`
}

function formatWeekLabel(mondayStr: string): string {
  const d = new Date(mondayStr + 'T12:00:00')
  const friday = new Date(d)
  friday.setDate(d.getDate() + 4)
  const month = d.toLocaleDateString('en-US', { month: 'short' })
  const endMonth = friday.toLocaleDateString('en-US', { month: 'short' })
  if (month === endMonth) {
    return `${month} ${d.getDate()}–${friday.getDate()}`
  }
  return `${month} ${d.getDate()} – ${endMonth} ${friday.getDate()}`
}

const SHORT_DAY: Record<number, string> = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri' }

export function WeekDays({ weekDays, weekStart, hasContent, canEnterResults = true }: Props) {
  // Use browser's local clock — avoids Vercel UTC vs user timezone mismatch
  const localDow    = new Date().getDay()           // 0=Sun … 6=Sat
  const todayIndex  = localDow === 0 ? 5 : localDow // clamp Sunday → show Friday

  const currentMonday = getCurrentMondayStr()
  const isCurrentWeek = weekStart === currentMonday
  const prevWeek = addDays(weekStart, -7)
  const nextWeek = addDays(weekStart, 7)

  return (
    <div className="flex flex-col gap-6">
      {/* Week navigation */}
      <nav aria-label="Choose a week" className="flex items-center justify-between gap-1 rounded-2xl border border-paper-edge bg-white/60 p-1.5">
        <Link
          href={`/dashboard?week=${prevWeek}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-base font-bold text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink sm:px-3"
        >
          <ChevronLeftIcon size={20} />
          <span>Last<span className="hidden sm:inline"> week</span></span>
        </Link>
        <p className="min-w-0 text-center leading-tight">
          <span className="block text-sm font-bold text-ink-soft">{isCurrentWeek ? 'This week' : 'Week of'}</span>
          <span className="block whitespace-nowrap text-base font-extrabold text-ink">{formatWeekLabel(weekStart)}</span>
        </p>
        <Link
          href={`/dashboard?week=${nextWeek}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-base font-bold text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink sm:px-3"
        >
          <span>Next<span className="hidden sm:inline"> week</span></span>
          <ChevronRightIcon size={20} />
        </Link>
      </nav>

      {!hasContent ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-paper-edge px-6 py-12 text-center">
          <CalendarIcon size={40} className="text-ink-faint" />
          <p className="font-display text-2xl font-semibold text-ink">No activities this week</p>
          <Link href="/dashboard" className="btn-quiet text-accent-dark">
            Go to this week
            <ArrowRightIcon size={18} />
          </Link>
        </div>
      ) : (
        <>
          {/* Today's highlight — only shown on current week */}
          {isCurrentWeek && weekDays
            .filter(d => d.dow === todayIndex && d.subject)
            .map(({ dow, subject, dayId, theme }) => {
              const isBuild = subject === 'build' && canEnterResults
              const isG12Build = subject === 'build' && !canEnterResults
              const href = isBuild && dayId
                ? `/build/day/${dayId}/results`
                : isG12Build && dayId
                  ? `/build/day/${dayId}/watch`
                  : subject === 'science' ? '/science/lab'
                : dayId && subject === 'coding' ? `/coding/day/${dayId}?tutorial=1`
                : dayId && subject !== 'build' ? `/${subject}/day/${dayId}` : '#'
              const label = SUBJECT_LABEL[subject as Subject]
              const showTheme = theme && (subject as string) !== 'science'

              const heading = (
                <div className="flex items-start gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent-tint text-accent-dark">
                    <SubjectIcon subject={subject as Subject} size={30} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-ink">
                      Today: {label}
                    </h2>
                    {showTheme && <p className="mt-0.5 text-lg text-ink-soft">{theme}</p>}
                  </div>
                </div>
              )

              return (
                <section key={dow} aria-label="Today" className="rounded-[1.25rem] border-2 border-accent bg-white p-5 sm:p-6">
                  {isG12Build ? (
                    <>
                      {heading}
                      <p className="mt-4 rounded-xl bg-paper-deep px-4 py-3 text-center text-lg font-bold text-ink">
                        Your teacher will record your score today!
                      </p>
                    </>
                  ) : (
                    <Link href={href} className="group block rounded-xl">
                      {heading}
                      <span className="btn-accent mt-5 w-full">
                        {isBuild && <ChartIcon size={22} />}
                        {isBuild ? 'Enter my results' : "Let's go!"}
                        <ArrowRightIcon size={22} />
                      </span>
                    </Link>
                  )}
                </section>
              )
            })}

          {/* Week list */}
          <section aria-labelledby="week-list-heading">
            <h2 id="week-list-heading" className="mb-2 font-display text-2xl font-semibold text-ink">
              {isCurrentWeek ? 'This week' : 'Activities'}
            </h2>
            <ol className="divide-y divide-paper-edge overflow-hidden rounded-2xl border border-paper-edge bg-white/70">
              {weekDays.map(({ dow, subject, dayId, theme }) => {
                if (!subject) return null
                const isFutureWeek = weekStart > currentMonday
                const isToday = isCurrentWeek && dow === todayIndex
                const isPast  = isCurrentWeek ? (dow < todayIndex) : (isFutureWeek ? false : true)
                const isBuild = subject === 'build' && canEnterResults
                // G1-2 build tile: display-only (teacher records their score)
                const isG12Build = subject === 'build' && !canEnterResults && !!dayId
                const href = isBuild && dayId
                  ? `/build/day/${dayId}/results`
                  : isG12Build
                    ? `/build/day/${dayId}/watch`
                    : subject === 'science' ? '/science/lab'
                    : subject !== 'build' && dayId ? `/${subject}/day/${dayId}` : undefined
                const done = isPast && !isToday

                return (
                  <li key={dow}>
                    <Link
                      href={href ?? '#'}
                      aria-current={isToday ? 'date' : undefined}
                      className={cn(
                        'flex min-h-[64px] items-center gap-2.5 px-3 py-2.5 transition-colors duration-150 focus-visible:[outline-offset:-3px] sm:gap-4 sm:px-4',
                        isToday ? 'bg-accent-tint/60 hover:bg-accent-tint' : 'hover:bg-paper-deep/60',
                      )}
                    >
                      <span className={cn('w-9 shrink-0 text-base font-extrabold sm:w-10', isToday ? 'text-accent-dark' : 'text-ink-soft')}>
                        <abbr title={DAY_LABELS[dow]} className="no-underline">{SHORT_DAY[dow]}</abbr>
                      </span>
                      <SubjectIcon subject={subject as Subject} size={24} className={done ? 'shrink-0 text-ink-faint' : 'shrink-0 text-ink'} />
                      <span className="min-w-0 flex-1">
                        <span className={cn('block text-lg font-bold leading-snug', done ? 'text-ink-soft' : 'text-ink')}>
                          {SUBJECT_LABEL[subject as Subject]}
                        </span>
                        {theme && (subject as string) !== 'science' && (
                          <span className="block text-base text-ink-soft">{theme}</span>
                        )}
                        {isBuild && dayId && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-base font-bold text-accent-dark">
                            <ChartIcon size={18} className="hidden sm:block" /> Enter my results
                          </span>
                        )}
                        {isG12Build && (
                          <span className="mt-0.5 block text-base font-bold text-accent-dark">Watch the big screen!</span>
                        )}
                      </span>
                      {isToday && (
                        <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-white">Today</span>
                      )}
                      {done && (
                        <span className="shrink-0 text-ink-soft">
                          <CheckIcon size={22} />
                          <span className="sr-only">Done</span>
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        </>
      )}
    </div>
  )
}
