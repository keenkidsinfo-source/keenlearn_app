import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { GAMES } from '../../../src/lib/coding/games/catalog'
import { apiLogin, codingDayId, editor, logins, openPython, panel, selectSprite, vmState, waitForEditor } from './helpers'

// Each winter game: the published lesson opens its own starter with real
// assets for both grade bands, and the reference solution plays to a win in
// the real editor, survives one mistake, and restarts cleanly on the green flag.

const WEEK: Record<string, number> = { 'lantern-lookout': 14, 'parcel-post': 15, 'moon-signal': 16 }

/** Load a .sb3 into the running editor (what File → Load does). */
async function loadSb3(page: Page, file: string) {
  const b64 = readFileSync(file).toString('base64')
  await page.evaluate(async (data) => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    // Build the buffer in the editor's own realm: the VM checks instanceof ArrayBuffer.
    const bytes = w.Uint8Array.from(w.atob(data), (c: string) => c.charCodeAt(0))
    await w.vm.loadProject(bytes.buffer)
  }, b64)
}

const run = (page: Page, js: string) => page.evaluate(js)
const vmExpr = `(document.querySelector('iframe[title="Scratch Editor"]').contentWindow.vm)`
const variable = (page: Page, name: string) =>
  run(page, `${vmExpr}.runtime.getTargetForStage().lookupVariableByNameAndType(${JSON.stringify(name)}, '')?.value`)
const bubble = (page: Page, sprite: string) =>
  run(page, `(${vmExpr}.runtime.getSpriteTargetByName(${JSON.stringify(sprite)}).getCustomState('Scratch.looks') || {}).text || ''`)
const costume = (page: Page, sprite: string) =>
  run(page, `(t => t.getCostumes()[t.currentCostume].name)(${vmExpr}.runtime.getSpriteTargetByName(${JSON.stringify(sprite)}))`) as Promise<string>

/** Real mouse click on a sprite's current stage position. */
async function clickSprite(page: Page, sprite: string) {
  const { x, y } = await run(page, `(t => ({ x: t.x, y: t.y }))(${vmExpr}.runtime.getSpriteTargetByName(${JSON.stringify(sprite)}))`) as { x: number; y: number }
  const box = (await editor(page).locator('[class*="stage_stage_"] canvas').first().boundingBox())!
  await page.mouse.click(box.x + ((x + 240) / 480) * box.width, box.y + ((180 - y) / 360) * box.height)
}

async function greenFlag(page: Page) {
  await editor(page).locator('[class*="green-flag_green-flag"]').first().click()
  await page.waitForTimeout(300)
}

test.describe('Winter games in the real editor', () => {
  for (const game of GAMES) {
    for (const band of ['g1-2', 'g3-4'] as const) {
      test(`${game.slug} ${band}: lesson opens the starter with its assets and Python`, async ({ page }) => {
        const who = logins()[`local-sinnott:${band}:Ada`]
        await apiLogin(page, who)
        const starter = page.waitForResponse(r => r.url().includes(game.starterUrl))
        await page.goto(`/coding/day/${await codingDayId(band, WEEK[game.slug])}`)
        expect((await starter).status()).toBe(200)
        await waitForEditor(page)
        await expect(page.getByRole('heading', { level: 1 })).toContainText(game.title)
        const s = await vmState(page)
        expect(s.renderer).toBe(true)
        expect(s.backdrop).toBe(game.backdropName)
        expect(s.sprites).toEqual(expect.arrayContaining(game.spriteNames))
        // Every costume decoded to a real skin (no missing-asset placeholders).
        const missing = await run(page, `${vmExpr}.runtime.targets.flatMap(t => t.getCostumes().filter(c => !c.asset || c.asset.data.length < 50).map(c => t.getName() + '/' + c.name))`)
        expect(missing).toEqual([])
        await selectSprite(page, game.spriteNames[0])
        await openPython(page)
        await expect(panel(page)).toContainText(`${game.spriteNames[0]} has no blocks yet`)
      })
    }
  }

  test('lantern-lookout solution: five lanterns win, a double-click scores once, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-sinnott:g3-4:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g3-4', 14)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/lantern-lookout-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Score')).toBe(0)
    // Mistake: a fast double-click restarts the script and still scores once.
    await clickSprite(page, 'Lantern'); await page.waitForTimeout(80); await clickSprite(page, 'Lantern')
    await expect.poll(() => variable(page, 'Score'), { timeout: 5000 }).toBe(1)
    await page.waitForTimeout(800)
    expect(await variable(page, 'Score')).toBe(1)
    for (let n = 2; n <= 5; n++) {
      await clickSprite(page, 'Lantern')
      await expect.poll(() => variable(page, 'Score'), { timeout: 5000 }).toBe(n)
    }
    await expect.poll(() => bubble(page, 'Lantern')).toBe('All five windows are lit!')
    await clickSprite(page, 'Lantern'); await page.waitForTimeout(1500)
    expect(await variable(page, 'Score')).toBe(5) // nothing scores after the win
    await greenFlag(page)
    expect(await variable(page, 'Score')).toBe(0)
    await openPython(page)
    await expect(panel(page)).toContainText('def when_this_sprite_clicked():')
    await expect(panel(page)).not.toContainText('Not in Python yet')
  })

  test('parcel-post solution: four right deliveries win, a wrong bin does not score, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-sinnott:g3-4:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g3-4', 15)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/parcel-post-solution.sb3')
    await greenFlag(page)
    await editor(page).locator('[class*="stage_stage_"] canvas').first().click() // keyboard focus on the stage
    expect(await variable(page, 'Delivered')).toBe(0)
    const keyFor = (c: string) => (c.startsWith('snowflake') ? 'ArrowLeft' : c.startsWith('star') ? 'ArrowRight' : 'ArrowDown')
    const wrongFor = (c: string) => (c.startsWith('snowflake') ? 'ArrowRight' : 'ArrowLeft')
    const waitReady = () => expect.poll(() => variable(page, 'Ready'), { timeout: 8000 }).toBe(1)
    await waitReady()
    // Mistake first: wrong bin.
    await page.keyboard.press(wrongFor(await costume(page, 'Parcel')))
    await expect.poll(() => bubble(page, 'Parcel'), { timeout: 4000 }).toBe('Oops, check the stamp!')
    expect(await variable(page, 'Delivered')).toBe(0)
    for (let n = 1; n <= 4; n++) {
      await waitReady()
      const key = keyFor(await costume(page, 'Parcel'))
      await page.keyboard.press(key)
      await page.keyboard.press(key) // a second press can't deliver twice
      await expect.poll(() => variable(page, 'Delivered'), { timeout: 5000 }).toBe(n)
    }
    await expect.poll(() => bubble(page, 'Parcel'), { timeout: 5000 }).toBe('All four parcels delivered!')
    await greenFlag(page)
    await expect.poll(() => variable(page, 'Delivered')).toBe(0)
  })

  test('moon-signal solution: repeating the signal opens the station, a wrong beacon resets, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-sinnott:g3-4:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g3-4', 16)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/moon-signal-solution.sb3')
    await greenFlag(page)
    await expect.poll(() => bubble(page, 'Console')).toBe('Click me to see the signal.')
    await clickSprite(page, 'Console')
    await expect.poll(() => bubble(page, 'Console'), { timeout: 8000 }).toBe('Your turn!')
    // Mistake: green first → back to step 1.
    await clickSprite(page, 'Green Beacon')
    await expect.poll(() => bubble(page, 'Green Beacon'), { timeout: 3000 }).toBe('Try again! Watch the signal.')
    expect(await variable(page, 'Step')).toBe(1)
    for (const b of ['Red Beacon', 'Blue Beacon', 'Green Beacon', 'Red Beacon']) {
      await clickSprite(page, b)
      await page.waitForTimeout(250)
    }
    await expect.poll(() => bubble(page, 'Console'), { timeout: 4000 }).toBe('Station open!')
    expect(await variable(page, 'Listening')).toBe(0)
    await greenFlag(page)
    await expect.poll(() => variable(page, 'Step')).toBe(1)
    await expect.poll(() => bubble(page, 'Console')).toBe('Click me to see the signal.')
  })
})
