import { test, expect, type Page } from '@playwright/test'
import { apiLogin, codingDayId, dragFromPalette, logins, openCategory, openPython, panel, selectSprite, vmState, waitForEditor } from './helpers'

// One classroom Chromebook, two children, one after the other, same browser
// profile (localStorage survives sign-out). Nothing of the first child's work
// may reach the second, and each child resumes their own work.

async function signOut(page: Page) {
  await page.context().clearCookies()
}

test('two students on one browser: no leakage across lessons, each resumes their own work', async ({ page }) => {
  const ada = logins()['local-mattos:g1-2:Ada']
  const ben = logins()['local-mattos:g1-2:Ben']
  const w14 = await codingDayId('g1-2', 14)
  const w13 = await codingDayId('g1-2', 13)

  // Cold load: fresh profile.
  await apiLogin(page, ada)
  await page.goto(`/coding/day/${w14}`)
  await waitForEditor(page)
  await selectSprite(page, 'Lantern')
  await openCategory(page, 'Looks')
  await dragFromPalette(page, /^Hello!2sayforseconds$/, { x: 120, y: 120 })
  await openPython(page)
  await expect(panel(page)).toContainText('sprite.say("Hello!", 2)')
  const saved = page.waitForResponse(r => /\/api\/v1\/coding/.test(r.url()) && ['PUT', 'POST'].includes(r.request().method()) && r.status() === 200)
  await page.getByRole('button', { name: /^(💾 )?Save( first!)?$/ }).click()
  await saved
  // Leave without a clean unload so a backup could be left behind.
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  await signOut(page)

  // Ben, same browser: his Week 14 is the untouched starter.
  await apiLogin(page, ben)
  await page.goto(`/coding/day/${w14}`)
  await waitForEditor(page)
  expect((await vmState(page)).blockCount).toBe(0)
  await selectSprite(page, 'Lantern')
  await openPython(page)
  await expect(panel(page)).toContainText('Lantern has no blocks yet')
  // And another lesson shows its own starter, not anyone's Week 14 work.
  await page.goto(`/coding/day/${w13}`)
  await waitForEditor(page)
  expect((await vmState(page)).sprites).toContain('Skier')
  await signOut(page)

  // Ada again (warm cache): her own work is back.
  await apiLogin(page, ada)
  await page.goto(`/coding/day/${w14}`)
  await waitForEditor(page)
  await selectSprite(page, 'Lantern')
  await openPython(page)
  await expect(panel(page)).toContainText('sprite.say("Hello!", 2)')
  // No unkeyed backup lingers on the shared device.
  expect(await page.evaluate(() => localStorage.getItem('kk_pending_save'))).toBeNull()
})
