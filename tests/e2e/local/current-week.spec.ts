import { test, expect } from '@playwright/test'
import { apiLogin, codingDayId, db, logins } from './helpers'
import { addDays, formatWeekLabel, mondayOf, schoolToday, teachingMonday } from '../../../src/lib/school-week'

// Students see only the week being taught now (school time zone), never a
// later week, and the label is the real Mon–Fri of this week.
const thisMonday = mondayOf(schoolToday())

async function startOf(classroomSlug: string, band: string, week: number): Promise<string> {
  return db(async sql => {
    const [r] = await sql`SELECT cc.week_start_date::text AS d FROM classroom_curriculum cc
      JOIN curriculum c ON c.id = cc.curriculum_id JOIN classrooms cr ON cr.id = cc.classroom_id
      JOIN schools s ON s.id = cr.school_id
      WHERE s.slug = ${classroomSlug} AND c.grade_band = ${band} AND c.week_number = ${week}`
    return r.d as string
  })
}

for (const [school, coding] of [['local-sinnott', 1], ['local-mattos', 2]] as const) {
  test(`${school}: dashboard shows this week's dates and no later weeks`, async ({ page }) => {
    await apiLogin(page, logins()[`${school}:g3-4:Ada`])
    await page.goto('/dashboard')
    const nav = page.getByRole('navigation', { name: 'Choose a week' })
    await expect(nav).toContainText('This week')
    await expect(nav).toContainText(formatWeekLabel(thisMonday))
    await expect(nav.getByRole('link', { name: /Next/ })).toHaveCount(0)
    await expect(nav.getByRole('link', { name: /Last/ })).toHaveCount(1)

    // Later weeks' games are not listed.
    const games = page.locator('section[aria-labelledby="coding-collection-heading"]')
    await expect(page.getByText('Coming up')).toHaveCount(0)
    for (const week of [15, 16]) {
      const start = await startOf(school, 'g3-4', week)
      if (teachingMonday(start, coding) > thisMonday) {
        await expect(games.getByText(week === 15 ? 'Parcel Post' : 'Moon Signal')).toHaveCount(0)
      }
    }
  })

  test(`${school}: a later week cannot be opened by link or ?week=`, async ({ page }) => {
    await apiLogin(page, logins()[`${school}:g3-4:Ben`])
    const start16 = await startOf(school, 'g3-4', 16)
    test.skip(teachingMonday(start16, coding) <= thisMonday, 'Week 16 has started')
    await page.goto(`/coding/day/${await codingDayId('g3-4', 16)}`)
    await expect(page).toHaveURL(/\/dashboard$/)
    await page.goto(`/dashboard?week=${addDays(thisMonday, 7)}`)
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.getByRole('navigation', { name: 'Choose a week' })).toContainText('This week')
  })
}

test('looking back a week works, and Next returns to this week', async ({ page }) => {
  await apiLogin(page, logins()['local-sinnott:g1-2:Ada'])
  await page.goto(`/dashboard?week=${addDays(thisMonday, -7)}`)
  const nav = page.getByRole('navigation', { name: 'Choose a week' })
  await expect(nav).toContainText('Week of')
  await expect(nav).toContainText(formatWeekLabel(addDays(thisMonday, -7)))
  await nav.getByRole('link', { name: /Next/ }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(nav).toContainText('This week')
})
