'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type TeacherPage = 'dashboard' | 'build' | 'science' | 'speaking' | 'coding' | 'students' | 'curriculum' | 'curriculum-guide'
export type ActivitySubject = 'build' | 'science' | 'speaking' | 'coding'

interface Props {
  activePage: TeacherPage
  speakingHref?: string | null
  buildDayId?: string | null
  /** Order of the 4 activity subjects for this school's schedule */
  subjectOrder?: ActivitySubject[]
  email?: string | null
  /** Which science week to link to (1-based). Defaults to 1. */
  scienceWeek?: number
}

// Fixed top/bottom items
const TOP_ITEM = { key: 'dashboard' as TeacherPage, label: 'Dashboard', emoji: '🏠', staticHref: '/teacher' }
const BOTTOM_ITEMS: { key: TeacherPage; label: string; emoji: string; staticHref: string }[] = [
  { key: 'students',         label: 'Students',   emoji: '👥', staticHref: '/teacher#students' },
  { key: 'curriculum',       label: 'Curriculum', emoji: '📚', staticHref: '/teacher/curriculum' },
  { key: 'curriculum-guide', label: 'Add Week',   emoji: '➕', staticHref: '/teacher/curriculum-guide' },
]

// Activity items — reordered per school (coding removed from sidebar)
const ACTIVITY_ITEMS: { key: ActivitySubject; label: string; emoji: string; staticHref: string | null }[] = [
  { key: 'build',    label: 'Build Day', emoji: '🔧', staticHref: null },
  { key: 'speaking', label: 'Speaking',  emoji: '🎤', staticHref: null },
  { key: 'science',  label: 'Science',   emoji: '🔬', staticHref: '/teacher/science' },
]

const DEFAULT_ORDER: ActivitySubject[] = ['build', 'speaking', 'science']

const BUILD_SUB: { label: string; emoji: string; getHref: (id: string) => string; pathMatch: string }[] = [
  { label: 'Setup',         emoji: '⚙️',  getHref: id => `/build/day/${id}`,                pathMatch: '' },
  { label: 'Theory Slides', emoji: '📖', getHref: id => `/build/theory/${id}`,              pathMatch: '/build/theory/' },
  { label: 'Build Steps',   emoji: '🏗️', getHref: id => `/build/day/${id}?view=steps`,     pathMatch: '/build/day/' },
  { label: 'Results Chart', emoji: '📊', getHref: id => `/teacher/build/chart/${id}`,       pathMatch: '/teacher/build/chart/' },
]

export function TeacherSidebar({ activePage, speakingHref, buildDayId, subjectOrder, email, scienceWeek = 1 }: Props) {
  const pathname = usePathname()
  const isBuildSection = activePage === 'build'

  // Sort activity items by school schedule; any not in subjectOrder go at the end
  const order = subjectOrder ?? DEFAULT_ORDER
  const sortedActivities = [
    ...order.map(s => ACTIVITY_ITEMS.find(a => a.key === s)!).filter(Boolean),
    ...ACTIVITY_ITEMS.filter(a => !order.includes(a.key)),
  ]

  const linkClass = (active: boolean) => [
    'flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-2.5 text-xs md:text-sm font-bold border-l-[3px] transition-colors',
    'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
    active ? 'bg-accent-tint text-accent-dark border-accent' : 'text-ink-soft border-transparent hover:bg-paper-edge/50 hover:text-ink',
  ].join(' ')

  return (
    <nav aria-label="Teacher" className="w-24 md:w-48 bg-paper-deep border-r border-paper-edge flex flex-col flex-shrink-0 self-stretch py-2">

      {/* Dashboard */}
      <Link href={TOP_ITEM.staticHref} className={linkClass(activePage === 'dashboard')}>
        <span className="text-sm leading-none" aria-hidden="true">{TOP_ITEM.emoji}</span>
        {TOP_ITEM.label}
      </Link>

      {/* Activity items — school-ordered */}
      {sortedActivities.map(item => {
        if (item.key === 'build') {
          const active = isBuildSection
          return (
            <div key="build">
              {/* Build Day — label only when sub-items are available, link otherwise */}
              {buildDayId ? (
                <div className={linkClass(active)}>
                  <span className="text-sm leading-none" aria-hidden="true">🔧</span>
                  Build Day
                </div>
              ) : (
                <Link href="/teacher" className={linkClass(false)}>
                  <span className="text-sm leading-none" aria-hidden="true">🔧</span>
                  Build Day
                </Link>
              )}

              {/* Sub-nav always visible when buildDayId is set */}
              {buildDayId && (
                <div className="bg-paper/60">
                  {BUILD_SUB.map(sub => {
                    const href = sub.getHref(buildDayId)
                    const isActive = sub.pathMatch
                      ? pathname.includes(sub.pathMatch)
                      : pathname.includes('/build/day/') && !pathname.includes('/teacher/build/chart/')
                    return (
                      <Link key={sub.label} href={href} className={[
                        'flex items-center gap-1.5 pl-6 pr-2 py-2 text-xs font-semibold border-l-[3px] transition-colors',
                        'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                        isActive ? 'bg-accent-tint text-accent-dark border-accent' : 'text-ink-soft border-transparent hover:bg-paper-edge/50 hover:text-ink',
                      ].join(' ')}>
                        <span className="text-xs leading-none" aria-hidden="true">{sub.emoji}</span>
                        {sub.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        }

        let href = item.staticHref ?? '/teacher'
        if (item.key === 'speaking' && speakingHref) href = speakingHref
        if (item.key === 'science') href = `/teacher/science?week=${scienceWeek}`

        return (
          <Link key={item.key} href={href} className={linkClass(item.key === activePage)}>
            <span className="text-sm leading-none" aria-hidden="true">{item.emoji}</span>
            {item.label}
          </Link>
        )
      })}

      {/* Fixed bottom items */}
      {BOTTOM_ITEMS.map(item => (
        <Link key={item.key} href={item.staticHref} className={linkClass(item.key === activePage)}>
          <span className="text-sm leading-none" aria-hidden="true">{item.emoji}</span>
          {item.label}
        </Link>
      ))}

      {/* Email + sign out */}
      <div className="mt-auto border-t border-paper-edge px-3 py-3 flex flex-col gap-1">
        {email && (
          <p className="text-[11px] text-ink-faint font-semibold truncate" title={email}>{email}</p>
        )}
        <form action="/api/v1/auth/logout" method="POST">
          <button type="submit" className="flex items-center gap-1.5 text-xs font-bold text-ink-soft hover:text-ink transition-colors rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
            <span aria-hidden="true">🚪</span> Sign out
          </button>
        </form>
      </div>

    </nav>
  )
}
