// Student dashboard: this week's coding game plus every other game the student can open.
// Server-safe presentational component (no hooks, no client state).
import Link from 'next/link'
import { codingDateFor, type CodingCollection as CodingCollectionData, type CodingCollectionEntry, type CodingEntryStatus } from '@/lib/coding/collection-types'
import { ArrowRightIcon, ChevronRightIcon } from './icons'

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Mon Dec 14": the cohort's coding day in the assigned week (the week's first day if unknown). */
export function codingDateLabel(entry: Pick<CodingCollectionEntry, 'weekStartDate' | 'codingDow'>): string | null {
  const iso = codingDateFor(entry.weekStartDate, entry.codingDow)
  if (!iso) return null
  const date = new Date(`${iso}T12:00:00Z`)
  return `${WEEKDAY[date.getUTCDay()]} ${MONTH[date.getUTCMonth()]} ${date.getUTCDate()}`
}

/** The one-line status a teacher would read aloud for a game. */
export function codingStatusLine(entry: CodingCollectionEntry): string {
  const date = codingDateLabel(entry)
  switch (entry.status) {
    case 'today':     return "Today's assignment"
    case 'this-week': return date ? `This week · ${date}` : 'This week'
    case 'available': return entry.weekStartDate ? 'Available to open' : 'Date to be announced'
    case 'upcoming':  return date ? `Coming ${date}` : 'Date to be announced'
    case 'past':      return date ?? 'Earlier game'
  }
}

const GROUPS: { title: string; statuses: CodingEntryStatus[] }[] = [
  { title: 'This week',         statuses: ['today', 'this-week'] },
  { title: 'Open any time',     statuses: ['available'] },
  { title: 'Coming up',         statuses: ['upcoming'] },
  { title: 'Earlier games',     statuses: ['past'] },
]

const actionLabel = (e: CodingCollectionEntry) => (e.hasSave ? 'Continue' : 'Open')
const dayHref = (e: CodingCollectionEntry) => `/coding/day/${e.dayId}`

export function CodingCollection({ collection }: { collection: CodingCollectionData }) {
  const { primary } = collection
  const rest = collection.entries.filter(e => e.dayId !== primary?.dayId)
  if (!primary && rest.length === 0) return null

  const groups = GROUPS
    .map(g => ({ ...g, entries: rest.filter(e => g.statuses.includes(e.status)) }))
    .filter(g => g.entries.length > 0)

  return (
    <section aria-labelledby="coding-collection-heading" className="flex flex-col gap-5">
      <h2 id="coding-collection-heading" className="font-display text-[1.75rem] font-semibold leading-tight text-ink">
        Coding games
      </h2>

      {primary && <PrimaryGame entry={primary} />}

      {groups.length > 0 && (
        <div className="flex flex-col gap-5">
          {groups.map(g => (
            <div key={g.title}>
              <h3 className="mb-1.5 text-base font-extrabold text-ink-soft">{g.title}</h3>
              <ul className="divide-y divide-paper-edge overflow-hidden rounded-2xl border border-paper-edge bg-white/70">
                {g.entries.map(e => <GameRow key={e.dayId} entry={e} />)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function PrimaryGame({ entry }: { entry: CodingCollectionEntry }) {
  const action = entry.hasSave ? 'Continue your project' : "Open this week's game"
  return (
    <Link
      href={dayHref(entry)}
      aria-label={`${action}: ${entry.title}`}
      className="group block overflow-hidden rounded-[1.25rem] border border-paper-edge bg-white transition-colors duration-200 ease-out hover:border-ink/30"
    >
      {entry.coverUrl && (
        <div className="aspect-[4/3] w-full overflow-hidden border-b border-paper-edge bg-paper-deep">
          {/* Plain <img>: covers are small versioned SVG/PNG files served from /public. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={entry.coverUrl}
            alt={entry.coverAlt ?? ''}
            width={480}
            height={360}
            className="h-full w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="flex flex-col gap-1 p-4 sm:p-6">
        <h3 className="font-display text-[1.75rem] font-semibold leading-tight text-ink">{entry.title}</h3>
        <p className="text-base font-bold text-ink-soft">{codingStatusLine(entry)}</p>
        {entry.prompt && <p className="mt-2 text-lg text-ink">{entry.prompt}</p>}
        <span className="btn-accent mt-4 w-full px-4 text-[1.0625rem] sm:w-auto sm:self-start sm:px-6 sm:text-lg">
          {action}
          <ArrowRightIcon size={22} />
        </span>
      </div>
    </Link>
  )
}

function GameRow({ entry }: { entry: CodingCollectionEntry }) {
  const action = actionLabel(entry)
  return (
    <li>
      <Link
        href={dayHref(entry)}
        aria-label={`${action} ${entry.title}`}
        className="flex min-h-[64px] items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-paper-deep/60 focus-visible:[outline-offset:-3px] sm:gap-4 sm:px-4"
      >
        {entry.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.coverUrl}
            alt=""
            width={72}
            height={54}
            className="hidden h-[54px] w-[72px] shrink-0 rounded-lg sm:block border border-paper-edge bg-paper-deep object-cover"
          />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold leading-snug text-ink">{entry.title}</span>
          <span className="block text-base text-ink-soft">{codingStatusLine(entry)}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border-2 border-ink/15 py-1 pl-3 pr-2 text-base font-extrabold text-ink">
          {action}
          <ChevronRightIcon size={18} />
        </span>
      </Link>
    </li>
  )
}
