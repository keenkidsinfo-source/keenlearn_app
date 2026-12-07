import { describe, it, expect } from 'vitest'
import { buildCollection, type LessonRow } from '@/lib/coding/collection'

const row = (p: Partial<LessonRow> & { dayId: string; weekNumber: number }): LessonRow => ({
  curriculumContentId: `cc-${p.dayId}`, orderIndex: 1, title: `Week ${p.weekNumber} Coding`, metadata: null, weekStartDate: null, ...p,
})
const game = (slug: string) => ({ language: 'scratch', slug, coverUrl: `/images/coding/${slug}-v1.svg`, coverAlt: slug, prompt: `Play ${slug}` })

const rows: LessonRow[] = [
  row({ dayId: 'w13', weekNumber: 13, weekStartDate: '2026-11-30', title: 'Ski to the Lodge!', metadata: { language: 'scratch' } }),
  // Week 14: game linked ahead of the placeholder (order 0 beats 1).
  row({ dayId: 'w14', weekNumber: 14, weekStartDate: '2026-12-02' }),
  row({ dayId: 'w14', weekNumber: 14, weekStartDate: '2026-12-02', curriculumContentId: 'cc-lantern', orderIndex: 0, title: 'Lantern Lookout', metadata: game('lantern-lookout') }),
  row({ dayId: 'w15', weekNumber: 15, weekStartDate: '2026-12-09', curriculumContentId: 'cc-parcel', orderIndex: 0, title: 'Parcel Post', metadata: game('parcel-post') }),
  // Published but not yet assigned to this classroom → date pending.
  row({ dayId: 'w16', weekNumber: 16, weekStartDate: null, curriculumContentId: 'cc-moon', orderIndex: 0, title: 'Moon Signal', metadata: game('moon-signal') }),
  // Unfilled placeholder week: never shown.
  row({ dayId: 'w17', weekNumber: 17, weekStartDate: '2026-12-23' }),
]

describe('buildCollection', () => {
  it('Sunday before a Tuesday class: this week is Lantern Lookout, primary', () => {
    const c = buildCollection(rows, new Set(['cc-lantern']), 2, '2026-12-06')
    expect(c.primary?.title).toBe('Lantern Lookout')
    expect(c.primary?.status).toBe('this-week')
    expect(c.primary?.hasSave).toBe(true)
    expect(c.entries.map(e => [e.title, e.status])).toEqual([
      ['Lantern Lookout', 'this-week'],
      ['Parcel Post', 'upcoming'],
      ['Moon Signal', 'available'],
      ['Ski to the Lodge!', 'past'],
    ])
  })

  it('on the coding day the entry is "today"; Monday cohorts on Monday', () => {
    expect(buildCollection(rows, new Set(), 2, '2026-12-08').primary).toMatchObject({ title: 'Lantern Lookout', status: 'today' })
    expect(buildCollection(rows, new Set(), 1, '2026-12-07').primary).toMatchObject({ title: 'Lantern Lookout', status: 'today' })
  })

  it('the next week takes over once its start date arrives', () => {
    expect(buildCollection(rows, new Set(), 2, '2026-12-15').primary).toMatchObject({ title: 'Parcel Post', status: 'today' })
  })

  it('placeholders never appear and an empty week leaves no primary', () => {
    const c = buildCollection([row({ dayId: 'x', weekNumber: 14, weekStartDate: '2026-12-02' })], new Set(), 2, '2026-12-06')
    expect(c).toEqual({ primary: null, entries: [] })
  })
})

describe('codingDateFor', () => {
  it('first coding weekday on or after a mid-week start', async () => {
    const { codingDateFor } = await import('@/lib/coding/collection-types')
    expect(codingDateFor('2026-12-02', 1)).toBe('2026-12-07') // Sinnott Mon
    expect(codingDateFor('2026-12-02', 2)).toBe('2026-12-08') // Mattos Tue
    expect(codingDateFor('2026-11-30', 2)).toBe('2026-12-01') // Monday start
    expect(codingDateFor('2026-12-09', 1)).toBe('2026-12-14')
    expect(codingDateFor('2026-12-09', null)).toBe('2026-12-09')
    expect(codingDateFor(null, 1)).toBeNull()
  })
})
