// Presentational shell of the student dashboard. page.tsx loads the data;
// /dev-preview/student renders this with sample data (no auth, no DB).
import type { ReactNode } from 'react'
import Link from 'next/link'
import type { WeekNav } from '@/lib/student-week-nav'
import { WeekDays } from './WeekDays'
import { StudentSidebar } from './StudentSidebar'
import { ArrowRightIcon, ChartIcon, TrophyIcon } from '@/components/student/icons'

type WeekDaysProps = Parameters<typeof WeekDays>[0]

interface Props {
  schoolName: string | null
  weekTitle: string | null
  studentName: string | null
  nav: WeekNav
  gradeBand: 'g1-2' | 'g3-4' | null
  week: WeekDaysProps
  /** Build day to surface when it isn't already a tile in the visible week */
  buildResultsDayId: string | null
  /** The coding collection, already rendered (or null) */
  coding: ReactNode
}

export function DashboardView({ schoolName, weekTitle, studentName, nav, gradeBand, week, buildResultsDayId, coding }: Props) {
  return (
    <div className="storybook flex h-screen overflow-hidden">
      <StudentSidebar nav={nav} gradeBand={gradeBand} name={studentName} />

      <div className="flex-1 overflow-y-auto">
        <header className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-paper-edge px-4 pb-5 pt-6 sm:px-8">
          <div className="min-w-0">
            <h1 className="font-display text-[2rem] font-semibold leading-[1.1] text-ink text-balance sm:text-[2.5rem]">
              {weekTitle ?? 'This week'}
            </h1>
            <p className="mt-1 text-lg font-semibold text-ink-soft">{schoolName ?? 'KeenKids'}</p>
          </div>
          <Link href="/achievements" className="btn-ink">
            <TrophyIcon size={22} className="text-accent" />
            My achievements
          </Link>
        </header>

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-x-10 gap-y-10 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-7">
          <div className="flex flex-col gap-6">
            <WeekDays {...week} />

            {/* Build Day card — only shown when the build day isn't already visible as a tile in the current week */}
            {buildResultsDayId && (
              <Link
                href={`/build/day/${buildResultsDayId}/results`}
                className="flex min-h-[72px] items-center gap-4 rounded-2xl border border-paper-edge bg-white px-4 py-3 transition-colors duration-150 hover:bg-paper-deep/60 sm:px-5"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent-tint text-accent-dark">
                  <ChartIcon size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-extrabold text-ink">Build Day: enter my results</span>
                  <span className="block text-base text-ink-soft">Add your numbers to the class chart</span>
                </span>
                <ArrowRightIcon size={22} className="shrink-0 text-ink" />
              </Link>
            )}
          </div>

          {coding}
        </main>
      </div>
    </div>
  )
}
