'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { WeekNav } from '@/lib/student-week-nav'
import { HomeIcon, BuildIcon, SpeakingIcon, ScienceIcon, CodingIcon, SignOutIcon } from '@/components/student/icons'

interface Props {
  nav: WeekNav
  gradeBand: 'g1-2' | 'g3-4' | null
  name?: string | null
}

const ITEMS = [
  { key: 'home',            label: 'Home',      Icon: HomeIcon },
  { key: 'build',           label: 'Build Day', Icon: BuildIcon },
  { key: 'public_speaking', label: 'Speaking',  Icon: SpeakingIcon },
  { key: 'science',         label: 'Science',   Icon: ScienceIcon },
  { key: 'coding',          label: 'Coding',    Icon: CodingIcon },
] as const

function getHref(key: string, nav: WeekNav, gradeBand: 'g1-2' | 'g3-4' | null): string | null {
  if (key === 'home') return '/dashboard'
  if (key === 'build') {
    if (!nav.build) return null
    return gradeBand === 'g1-2' ? `/build/day/${nav.build}/watch` : `/build/day/${nav.build}/results`
  }
  if (key === 'public_speaking') return nav.public_speaking ? `/public_speaking/day/${nav.public_speaking}` : null
  if (key === 'science') return '/science/lab'
  if (key === 'coding') return nav.coding ? `/coding/day/${nav.coding}?tutorial=1` : null
  if (key === 'math') return nav.math ? `/math/day/${nav.math}` : null
  return null
}

function isActive(key: string, pathname: string): boolean {
  if (key === 'home') return pathname === '/dashboard'
  if (key === 'build') return pathname.includes('/build/day/')
  if (key === 'public_speaking') return pathname.includes('/public_speaking/')
  if (key === 'science') return pathname.includes('/science/')
  if (key === 'coding') return pathname.includes('/coding/')
  if (key === 'math') return pathname.includes('/math/')
  return false
}

export function StudentSidebar({ nav, gradeBand, name }: Props) {
  const pathname = usePathname()
  const firstName = name?.split(' ')[0] ?? null

  return (
    <aside className="storybook sticky top-0 flex h-screen w-20 flex-shrink-0 flex-col border-r border-paper-edge bg-paper-deep md:w-48">
      {/* Wordmark + name */}
      <div className="flex flex-col gap-1 px-3 pb-3 pt-4 md:px-4">
        <p className="font-display text-2xl font-semibold leading-none text-ink">
          <span className="md:hidden" aria-hidden="true">KK</span>
          <span className="sr-only md:not-sr-only">KeenKids</span>
        </p>
        {firstName && (
          <p className="hidden truncate text-lg font-bold text-ink-soft md:block">Hi, {firstName}!</p>
        )}
      </div>

      <nav aria-label="Student" className="flex flex-1 flex-col gap-1 px-2 py-2 md:px-3">
        {ITEMS.map(({ key, label, Icon }) => {
          const href = getHref(key, nav, gradeBand)
          const active = isActive(key, pathname)
          const disabled = !href

          if (disabled) {
            return (
              <div
                key={key}
                aria-disabled="true"
                title={`${label} is not open yet`}
                className="flex min-h-[48px] cursor-not-allowed items-center justify-center gap-3 rounded-xl px-3 text-ink-faint opacity-50 md:justify-start"
              >
                <Icon size={24} className="shrink-0" />
                <span className="sr-only md:not-sr-only md:text-base md:font-semibold">{label}</span>
              </div>
            )
          }

          return (
            <Link
              key={key}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-[48px] items-center justify-center gap-3 rounded-xl px-3 transition-colors duration-150 md:justify-start',
                active
                  ? 'bg-white text-ink font-extrabold'
                  : 'text-ink-soft font-semibold hover:bg-white/60 hover:text-ink',
              )}
            >
              <Icon size={24} className={cn('shrink-0', active && 'text-accent')} />
              <span className="sr-only md:not-sr-only md:text-base">{label}</span>
            </Link>
          )
        })}
      </nav>

      <form action="/api/v1/auth/logout" method="POST" className="border-t border-paper-edge px-2 py-3 md:px-3">
        <button
          type="submit"
          className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl px-3 text-base font-semibold text-ink-soft transition-colors duration-150 hover:bg-white/60 hover:text-ink md:justify-start"
        >
          <SignOutIcon size={22} className="shrink-0" />
          <span className="sr-only md:not-sr-only">Sign out</span>
        </button>
      </form>
    </aside>
  )
}
