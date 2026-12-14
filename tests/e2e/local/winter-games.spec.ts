import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { GAMES } from '../../../src/lib/coding/games/catalog'
import { apiLogin, codingDayId, editor, logins, openPython, panel, selectSprite, vmState, waitForEditor } from './helpers'

// Each winter game: the published lesson opens its own starter with real
// assets for both grade bands, and the reference solution plays to a win in
// the real editor, survives one mistake, and restarts cleanly on the green flag.

const WEEK: Record<string, number> = { 'lantern-lookout': 14, 'rooftop-drop': 15, 'moon-signal': 16 }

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

/**
 * Rooftop Drop: wait (inside the page, frame-accurate) until the plane is over
 * the chimney (or well away from it), then tap space through the VM's keyboard
 * input, as a key press on the stage does.
 */
async function dropParcel(page: Page, over: boolean) {
  await page.evaluate(async (over) => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    const rt = w.vm.runtime
    const plane = rt.getSpriteTargetByName('Plane')
    const chimney = rt.getSpriteTargetByName('Chimney')
    const until = Date.now() + 15000
    while (Date.now() < until) {
      const dx = Math.abs(plane.x - chimney.x)
      if (over ? dx < 8 : dx > 140) break
      await new Promise(r => setTimeout(r, 4))
    }
    w.vm.postIOData('keyboard', { key: ' ', isDown: true })
    await new Promise(r => setTimeout(r, 60))
    w.vm.postIOData('keyboard', { key: ' ', isDown: false })
  }, over)
}
const parcelIdle = (page: Page) =>
  expect.poll(() => run(page, `${vmExpr}.runtime.threads.some(t => t.target.getName() === 'Parcel' && t.status !== 4)`), { timeout: 8000 }).toBe(false)

async function greenFlag(page: Page) {
  await editor(page).locator('[class*="green-flag_green-flag"]').first().click()
  await page.waitForTimeout(300)
}

test.describe('Winter games in the real editor', () => {
  for (const game of GAMES) {
    for (const band of ['g1-2', 'g3-4'] as const) {
      test(`${game.slug} ${band}: lesson opens the starter with its assets and Python`, async ({ page }) => {
        const who = logins()[`local-archive:${band}:Ada`]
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

  test('G1-2 sees its simpler steps in large type; G3-4 sees challenges marked optional', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g1-2:Ada'])
    await page.goto(`/coding/day/${await codingDayId('g1-2', 14)}`)
    await waitForEditor(page)
    const g12 = GAMES[0].bands['g1-2']
    const panel12 = page.getByRole('region', { name: 'Instructions' })
    await expect(panel12).toContainText(`Step 1 of ${g12.stretchFrom! - 1}`)
    await expect(panel12.getByRole('heading', { level: 2 })).toContainText('Meet the lantern')
    // Readable size: the step text is at least 18 px.
    const size = await panel12.locator('p.leading-relaxed').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))
    expect(size).toBeGreaterThanOrEqual(18)
    // The Python button is a large target.
    const py = (await page.getByRole('button', { name: /Show Python/ }).boundingBox())!
    expect(py.height).toBeGreaterThanOrEqual(44)

    await page.context().clearCookies()
    await apiLogin(page, logins()['local-archive:g3-4:Ada'])
    await page.goto(`/coding/day/${await codingDayId('g3-4', 14)}`)
    await waitForEditor(page)
    const g34 = GAMES[0].bands['g3-4']
    const core = g34.stretchFrom! - 1
    const panel34 = page.getByRole('region', { name: 'Instructions' })
    for (let i = 1; i < core; i++) await page.getByRole('button', { name: '✅ Next →' }).click()
    await expect(panel34).toContainText(`Step ${core} of ${core}`)
    await page.getByRole('button', { name: '✅ Next →' }).click()
    await expect(panel34).toContainText(`Challenge 1 of ${g34.steps.length - core} · optional`)
    await expect(panel34).toContainText('You finished the game!')
    await expect(panel34.getByRole('heading', { level: 2 })).toContainText('A brighter glow')
  })

  test('lantern-lookout G1-2 solution: each glow scores, the flag resets', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g1-2:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g1-2', 14)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/lantern-lookout-g12-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Score')).toBe(0)
    for (let n = 1; n <= 3; n++) {
      await clickSprite(page, 'Lantern')
      await expect.poll(() => variable(page, 'Score'), { timeout: 5000 }).toBe(n)
      await expect.poll(() => costume(page, 'Lantern')).toBe('dark')
    }
    await greenFlag(page)
    expect(await variable(page, 'Score')).toBe(0)
    await openPython(page)
    await expect(panel(page)).toContainText('def when_this_sprite_clicked():')
    await expect(panel(page)).not.toContainText('Not in Python yet')
  })

  test('rooftop-drop G1-2 solution: a drop into the chimney scores and moves it, a miss does not', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g1-2:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g1-2', 15)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/rooftop-drop-g12-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Delivered')).toBe(0)
    const chimneyX = () => run(page, `${vmExpr}.runtime.getSpriteTargetByName('Chimney').x`) as Promise<number>
    await dropParcel(page, true)
    await expect.poll(() => bubble(page, 'Parcel'), { timeout: 4000 }).toBe('Delivered!')
    await expect.poll(() => variable(page, 'Delivered')).toBe(1)
    await parcelIdle(page)
    await dropParcel(page, false)
    await page.waitForTimeout(1200)
    await parcelIdle(page)
    expect(await variable(page, 'Delivered')).toBe(1)
    await greenFlag(page)
    await expect.poll(() => variable(page, 'Delivered')).toBe(0)
    expect(await chimneyX()).toBe(0) // the bonus puts it back in the middle
  })

  test('moon-signal G1-2 solution: the Console plays the signal, a clicked beacon blinks', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g1-2:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g1-2', 16)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/moon-signal-g12-solution.sb3')
    await greenFlag(page)
    await clickSprite(page, 'Console')
    await expect.poll(() => bubble(page, 'Console'), { timeout: 3000 }).toBe('Watch the signal.')
    await expect.poll(() => costume(page, 'Red Beacon'), { timeout: 3000 }).toBe('on')
    await expect.poll(() => bubble(page, 'Console'), { timeout: 8000 }).toBe('Your turn!')
    await clickSprite(page, 'Blue Beacon')
    await expect.poll(() => costume(page, 'Blue Beacon'), { timeout: 2000, intervals: [50] }).toBe('on')
    await expect.poll(() => costume(page, 'Blue Beacon'), { timeout: 2000 }).toBe('off')
  })

  test('lantern-lookout solution: five lanterns win, a double-click scores once, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g3-4:Ben'])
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

  test('rooftop-drop solution: five hits win, a miss costs a parcel, nothing drops after the win, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g3-4:Ben'])
    await page.goto(`/coding/day/${await codingDayId('g3-4', 15)}`)
    await waitForEditor(page)
    await loadSb3(page, 'tests/fixtures/coding-games/rooftop-drop-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Delivered')).toBe(0)
    expect(await variable(page, 'Parcels')).toBe(8)
    // Mistake first: a drop far from the chimney.
    await dropParcel(page, false)
    await expect.poll(() => bubble(page, 'Parcel'), { timeout: 4000 }).toBe('Missed!')
    await parcelIdle(page)
    expect(await variable(page, 'Delivered')).toBe(0)
    expect(await variable(page, 'Parcels')).toBe(7)
    for (let n = 1; n <= 5; n++) {
      await dropParcel(page, true)
      await expect.poll(() => variable(page, 'Delivered'), { timeout: 5000 }).toBe(n)
      await parcelIdle(page)
      await page.waitForTimeout(300) // the chimney moves 1 s after the hit
    }
    await expect.poll(() => bubble(page, 'Chimney'), { timeout: 4000 }).toBe('All 5 parcels delivered!')
    expect(await variable(page, 'Parcels')).toBe(2)
    await dropParcel(page, true)
    await page.waitForTimeout(1000)
    expect(await variable(page, 'Parcels')).toBe(2) // nothing drops after the win
    await greenFlag(page)
    await expect.poll(() => variable(page, 'Delivered')).toBe(0)
    expect(await variable(page, 'Parcels')).toBe(8)
    await selectSprite(page, 'Parcel')
    await openPython(page)
    await expect(panel(page)).toContainText('def when_space_key_pressed():')
    await expect(panel(page)).toContainText('sprite.touching("Chimney")')
    await expect(panel(page)).not.toContainText('Not in Python yet')
  })

  test('moon-signal solution: repeating the signal opens the station, a wrong beacon resets, flag restarts', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g3-4:Ben'])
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
