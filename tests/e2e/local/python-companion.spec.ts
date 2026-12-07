import { test, expect } from '@playwright/test'
import { apiLogin, codingDayId, db, dragFromPalette, editor, logins, openCategory, openPython, panel, selectSprite, vmState, waitForEditor } from './helpers'

// The acceptance test: a child opens their lesson and sees the Python for the
// block they just changed — in the real TurboWarp editor, against real saves.

test.describe('Python companion in the real editor', () => {
  test('drag, edit, nest, switch sprite, undo, close/open, save, reload, resume', async ({ page }) => {
    const ada = logins()['local-mattos:g3-4:Ada']
    const outside: string[] = []
    page.on('request', r => {
      const u = new URL(r.url())
      if (u.protocol.startsWith('http') && u.hostname !== 'localhost') outside.push(r.url())
      if (u.pathname.startsWith('/api/v1/ai')) outside.push(r.url())
    })
    await apiLogin(page, ada)
    await page.goto(`/coding/day/${await codingDayId('g3-4', 13)}`)
    await waitForEditor(page)

    // An old saved project (Week 13) opens with its own blocks.
    const s = await vmState(page)
    expect(s.renderer).toBe(true)
    expect(s.sprites).toEqual(expect.arrayContaining(['Skier', 'Tree', 'Rock']))
    await selectSprite(page, 'Skier')
    await openPython(page)
    await expect(panel(page)).toContainText('Python · Skier')
    await expect(panel(page)).toContainText('sprite.say("Ready to ski!")')

    // Drag a real block under the say block → live Python.
    await openCategory(page, 'Motion')
    await dragFromPalette(page, /^10movesteps$/, { under: /Ready.to.ski/ })
    await expect(panel(page)).toContainText('sprite.move(10)')

    // Change 10 → 25.
    const field = editor(page).locator('.blocklyWorkspace > .blocklyBlockCanvas .blocklyEditableText').filter({ hasText: /^10$/ }).first()
    await field.click()
    await editor(page).locator('.blocklyHtmlInput').fill('25')
    await editor(page).locator('.blocklyHtmlInput').press('Enter')
    await expect(panel(page)).toContainText('sprite.move(25)')
    await expect(panel(page)).not.toContainText('sprite.move(10)')

    // Nest: a repeat block wraps the stack below where it is dropped.
    await openCategory(page, 'Control')
    await dragFromPalette(page, /^10repeat$/, { under: /^25movesteps$/ })
    await expect(panel(page)).toContainText('for count in range(10):')
    await openCategory(page, 'Motion')
    await dragFromPalette(page, /^15turndegrees$/, { into: /^10repeat$/ })
    await expect(panel(page)).toContainText(/for count in range\(10\):\s+sprite\.turn_right\(15\)/)

    // Undo the nested turn (workspace undo, Ctrl+Z on the code area). Scratch
    // clears the undo history on a sprite switch, so undo comes first.
    await editor(page).locator('.blocklyMainBackground').first().click({ position: { x: 500, y: 400 } })
    await page.keyboard.press('Control+z')
    await expect(panel(page)).not.toContainText('sprite.turn_right(15)')
    await expect(panel(page)).toContainText('sprite.move(25)')

    // Switch sprite → the panel follows; the Tree has no blocks yet.
    await selectSprite(page, 'Tree')
    await expect(panel(page)).toContainText('Python · Tree')
    await expect(panel(page)).toContainText('Tree has no blocks yet. Add a green flag block to see it here.')
    await selectSprite(page, 'Skier')
    await expect(panel(page)).toContainText('sprite.move(25)')

    // Close and reopen: fresh snapshot, iframe never remounted.
    const frameBefore = await page.locator('iframe[title="Scratch Editor"]').elementHandle()
    await page.getByRole('button', { name: 'Hide Python' }).first().click()
    await expect(panel(page)).toBeHidden()
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('IFRAME')
    await openPython(page)
    await expect(panel(page)).toContainText('sprite.move(25)')
    expect(await frameBefore!.evaluate(el => el.isConnected)).toBe(true)

    // Save → reload → resume.
    const saved = page.waitForResponse(r => /\/api\/v1\/coding/.test(r.url()) && ['PUT', 'POST'].includes(r.request().method()))
    await page.getByRole('button', { name: /^Save$/ }).click()
    expect((await saved).status()).toBe(200)
    await page.reload()
    await waitForEditor(page)
    await selectSprite(page, 'Skier')
    await openPython(page)
    await expect(panel(page)).toContainText('sprite.move(25)')

    // Translation made zero model or converter requests.
    expect(outside).toEqual([])
  })

  test('a failed project load shows retry and never autosaves over the save', async ({ page }) => {
    const ben = logins()['local-mattos:g3-4:Ben']
    await apiLogin(page, ben)
    // Give Ben a save to protect.
    const dayId = await codingDayId('g3-4', 13)
    const contentId = await db(async sql => (await sql`SELECT id FROM curriculum_content WHERE curriculum_day_id = ${dayId} ORDER BY order_index LIMIT 1`)[0].id)
    // Over 5 KB so the legacy tiny-save rule treats it as a real save.
    const created = await page.request.post('/api/v1/coding', { data: { curriculumContentId: contentId, title: 'Mine', language: 'scratch', projectJson: 'data:application/zip;base64,' + 'A'.repeat(6000) } })
    expect(created.ok()).toBe(true)
    const writes: string[] = []
    page.on('request', r => { if (/\/api\/v1\/coding(\/[^/]+)?$/.test(new URL(r.url()).pathname) && ['PUT', 'POST'].includes(r.method())) writes.push(r.url()) })
    await page.route('**/api/v1/coding/*/data', route => route.fulfill({ status: 500, body: 'boom' }))
    await page.goto(`/coding/day/${dayId}`)
    await expect(page.getByText("We couldn't open your saved project.")).toBeVisible()
    await page.waitForTimeout(10_000) // past the 8 s first-save timer
    expect(writes).toEqual([])
    // Retry works once the server recovers.
    await page.unroute('**/api/v1/coding/*/data')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.locator('iframe[title="Scratch Editor"]')).toBeVisible()
  })
})
