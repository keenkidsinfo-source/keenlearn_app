import { describe, it, expect } from 'vitest'
import {
  addDays, codingDateFor, formatWeekLabel, isIsoDate, mondayOf, pickWeek, schoolToday, teachingMonday,
} from '@/lib/school-week'

describe('schoolToday', () => {
  it('uses California time, not the server clock (UTC)', () => {
    // 5:30 pm Sunday Dec 6 in California is already Monday in UTC.
    expect(schoolToday(new Date('2026-12-07T01:30:00Z'))).toBe('2026-12-06')
    expect(schoolToday(new Date('2026-12-07T19:27:00Z'))).toBe('2026-12-07')
  })
})

describe('date helpers', () => {
  it('mondayOf: Sunday belongs to the week before', () => {
    expect(mondayOf('2026-12-07')).toBe('2026-12-07')
    expect(mondayOf('2026-12-11')).toBe('2026-12-07')
    expect(mondayOf('2026-12-13')).toBe('2026-12-07')
    expect(mondayOf('2026-11-01')).toBe('2026-10-26')
  })
  it('addDays crosses months and DST', () => {
    expect(addDays('2026-11-30', 7)).toBe('2026-12-07')
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02')
  })
  it('isIsoDate', () => {
    expect(isIsoDate('2026-12-07')).toBe(true)
    expect(isIsoDate('2026-13-07')).toBe(false)
    expect(isIsoDate('Dec 7')).toBe(false)
    expect(isIsoDate(undefined)).toBe(false)
  })
  it('formatWeekLabel', () => {
    expect(formatWeekLabel('2026-12-07')).toBe('Dec 7–11')
    expect(formatWeekLabel('2026-11-30')).toBe('Nov 30 – Dec 4')
  })
  it('codingDateFor: first coding weekday on or after the stored start', () => {
    expect(codingDateFor('2026-12-09', 1)).toBe('2026-12-14')
    expect(codingDateFor('2026-12-09', 2)).toBe('2026-12-15')
    expect(codingDateFor('2026-11-30', 2)).toBe('2026-12-01')
    expect(codingDateFor('2026-12-09', null)).toBe('2026-12-09')
    expect(codingDateFor(null, 1)).toBeNull()
  })
})

describe('teachingMonday / pickWeek (production calendar)', () => {
  const weeks = [
    { week: 1, weekStartDate: '2026-08-31' },
    { week: 13, weekStartDate: '2026-11-30' },
    { week: 14, weekStartDate: '2026-12-08' }, // Tuesday cohort, entered on its coding day
    { week: 15, weekStartDate: '2026-12-09' }, // entered on a Wednesday, taught Dec 14/15
    { week: 16, weekStartDate: '2026-12-16' },
  ]
  it('maps each row to the week its coding day falls in', () => {
    expect(teachingMonday('2026-12-08', 2)).toBe('2026-12-07')
    expect(teachingMonday('2026-12-09', 2)).toBe('2026-12-14')
    expect(teachingMonday('2026-12-09', 1)).toBe('2026-12-14')
    expect(teachingMonday('2026-12-09', null)).toBe('2026-12-07')
    expect(teachingMonday('2026-12-12', null)).toBe('2026-12-14') // weekend start → next week
  })
  it('Tuesday cohort on Monday Dec 7 sees Week 14, not Week 13 or August', () => {
    expect(pickWeek(weeks, '2026-12-07', 2)?.week).toBe(14)
    expect(pickWeek(weeks, '2026-12-14', 2)?.week).toBe(15)
    expect(pickWeek(weeks, '2026-11-30', 2)?.week).toBe(13)
  })
  it('a week with no assignment is null, never an old week', () => {
    expect(pickWeek(weeks, '2026-11-23', 2)).toBeNull()
    expect(pickWeek([{ weekStartDate: '2026-08-31' }], '2026-12-07', 1)).toBeNull()
  })
  it('two rows in one week: the earlier start wins', () => {
    expect(pickWeek([{ id: 'b', weekStartDate: '2026-12-09' }, { id: 'a', weekStartDate: '2026-12-07' }], '2026-12-07', null)?.id).toBe('a')
  })
})
