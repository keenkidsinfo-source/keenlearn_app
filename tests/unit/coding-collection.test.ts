import { describe, it, expect } from 'vitest'
import { buildCollection, type LessonRow } from '@/lib/coding/collection'

const row = (p: Partial<LessonRow> & { dayId: string; weekNumber: number }): LessonRow => ({
  curriculumContentId: `cc-${p.dayId}`, orderIndex: 1, title: `Week ${p.weekNumber} Coding`, metadata: null, weekStartDate: null, ...p,
})
const game = (slug: string) => ({ language: 'scratch', slug, coverUrl: `/images/coding/${slug}-v1.svg`, coverAlt: slug, prompt: `Play ${slug}` })

// Production-shaped calendar: Week 13 on a Monday, Week 14 on the Tuesday
// cohort's coding day, Weeks 15/16 stored mid-week (Wed) but taught the
// following Mon/Tue.
const rows: LessonRow[] = [
  row({ dayId: 'w12', weekNumber: 12, weekStartDate: '2026-11-16', title: 'Thanksgiving Feast!', metadata: { language: 'scratch' } }),
  row({ dayId: 'w13', weekNumber: 13, weekStartDate: '2026-11-30', title: 'Ski to the Lodge!', metadata: { language: 'scratch' } }),
  // Week 14: game linked ahead of the placeholder (order 0 beats 1).
  row({ dayId: 'w14', weekNumber: 14, weekStartDate: '2026-12-08' }),
  row({ dayId: 'w14', weekNumber: 14, weekStartDate: '2026-12-08', curriculumContentId: 'cc-lantern', orderIndex: 0, title: 'Lantern Lookout', metadata: game('lantern-lookout') }),
  row({ dayId: 'w15', weekNumber: 15, weekStartDate: '2026-12-09', curriculumContentId: 'cc-parcel', orderIndex: 0, title: 'Parcel Post', metadata: game('parcel-post') }),
  row({ dayId: 'w16', weekNumber: 16, weekStartDate: '2026-12-16', curriculumContentId: 'cc-moon', orderIndex: 0, title: 'Moon Signal', metadata: game('moon-signal') }),
  // Unfilled placeholder week: never shown.
  row({ dayId: 'w17', weekNumber: 17, weekStartDate: '2026-12-23' }),
]

const titles = (c: ReturnType<typeof buildCollection>) => c.entries.map(e => [e.title, e.status])

describe('buildCollection', () => {
  it('Monday Dec 7, Tuesday cohort: this week is Lantern Lookout; later weeks are hidden', () => {
    const c = buildCollection(rows, new Set(['cc-lantern']), 2, '2026-12-07')
    expect(c.primary).toMatchObject({ title: 'Lantern Lookout', status: 'this-week', hasSave: true })
    expect(titles(c)).toEqual([
      ['Lantern Lookout', 'this-week'],
      ['Ski to the Lodge!', 'past'],
      ['Thanksgiving Feast!', 'past'],
    ])
  })

  it('on the coding day the entry is "today", for Monday and Tuesday cohorts', () => {
    expect(buildCollection(rows, new Set(), 2, '2026-12-08').primary).toMatchObject({ title: 'Lantern Lookout', status: 'today' })
    const mon = rows.map(r => r.dayId === 'w14' ? { ...r, weekStartDate: '2026-12-07' } : r)
    expect(buildCollection(mon, new Set(), 1, '2026-12-07').primary).toMatchObject({ title: 'Lantern Lookout', status: 'today' })
  })

  it('a mid-week start does not take over the current week', () => {
    // Wed Dec 9: Week 15 is stored as Dec 9 but taught Tue Dec 15.
    const c = buildCollection(rows, new Set(), 2, '2026-12-09')
    expect(c.primary?.title).toBe('Lantern Lookout')
    expect(c.entries.some(e => e.dayId === 'w15')).toBe(false)
  })

  it('the next week appears only once its week begins', () => {
    expect(buildCollection(rows, new Set(), 2, '2026-12-13').primary?.title).toBe('Lantern Lookout')
    expect(buildCollection(rows, new Set(), 2, '2026-12-14').primary).toMatchObject({ title: 'Rooftop Drop', coverUrl: '/images/coding/rooftop-drop-v1.svg', status: 'this-week' })
    expect(buildCollection(rows, new Set(), 2, '2026-12-15').primary).toMatchObject({ title: 'Rooftop Drop', status: 'today' })
  })

  it('a week with nothing assigned (Thanksgiving) has no primary but keeps earlier games', () => {
    const c = buildCollection(rows, new Set(), 2, '2026-11-24')
    expect(c.primary).toBeNull()
    expect(titles(c)).toEqual([['Thanksgiving Feast!', 'past']])
  })

  it('placeholders never appear and an empty week leaves no primary', () => {
    const c = buildCollection([row({ dayId: 'x', weekNumber: 14, weekStartDate: '2026-12-08' })], new Set(), 2, '2026-12-08')
    expect(c).toEqual({ primary: null, entries: [] })
  })
})
