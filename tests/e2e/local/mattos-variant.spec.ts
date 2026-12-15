import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { getGame } from '../../../src/lib/coding/games/catalog'
import { rooftopDropMattos } from '../../../src/lib/coding/games/rooftop-drop-mattos'
import { apiLogin, codingDayId, db, logins, openPython, panel, selectSprite, vmState, waitForEditor } from './helpers'

// Mabel Mattos's own versions of Week 15 (Rooftop Drop). The local school is
// renamed to the 'mattos' slug for this file only, then renamed back.
//   G3-4: Storm Night, from its own starter (adds Wind Sock); the solution
//         wins with 10 deliveries and loses on 3 misses, in the real editor.
//   G1-2: the 70-minute version from the usual starter; the solution flies
//         until Delivered = 5, then the plane stops and says You win!.
//   A G3-4 save from the base starter: untouched → Storm Night starter;
//         with work → the child's own project and the base steps.

const LOCAL = 'local-archive'
const base = getGame('rooftop-drop')!
const g34 = rooftopDropMattos.bands['g3-4']!
const g12 = rooftopDropMattos.bands['g1-2']!
const studentIds: string[] = []
const links: string[] = []
let link34 = ''

const vmExpr = `(document.querySelector('iframe[title="Scratch Editor"]').contentWindow.vm)`
const run = (page: Page, js: string) => page.evaluate(js)
const variable = (page: Page, name: string) =>
  run(page, `${vmExpr}.runtime.getTargetForStage().lookupVariableByNameAndType(${JSON.stringify(name)}, '')?.value`)
const bubble = (page: Page, sprite: string) =>
  run(page, `(${vmExpr}.runtime.getSpriteTargetByName(${JSON.stringify(sprite)}).getCustomState('Scratch.looks') || {}).text || ''`)

async function loadSb3(page: Page, file: string) {
  const b64 = readFileSync(file).toString('base64')
  await page.evaluate(async (data) => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    const bytes = w.Uint8Array.from(w.atob(data), (c: string) => c.charCodeAt(0))
    await w.vm.loadProject(bytes.buffer)
  }, b64)
}

async function greenFlag(page: Page) {
  await run(page, `${vmExpr}.greenFlag()`)
  await page.waitForTimeout(400)
}

async function tap(page: Page, key: string, holdMs = 60) {
  await page.evaluate(async ([key, holdMs]) => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    w.vm.postIOData('keyboard', { key, isDown: true })
    await new Promise(r => setTimeout(r, holdMs as number))
    w.vm.postIOData('keyboard', { key, isDown: false })
  }, [key, holdMs] as const)
}

/** Storm Night: park the plane upwind of the chimney (or far from it) and drop one clone; wait until it lands. */
async function stormDrop(page: Page, hit: boolean) {
  await page.evaluate(async (hit) => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    const rt = w.vm.runtime
    const plane = rt.getSpriteTargetByName('Plane')
    const chimney = rt.getSpriteTargetByName('Chimney')
    const wind = Number(rt.getTargetForStage().lookupVariableByNameAndType('Wind', '').value) || 0
    // A clone falls about 18 frames before it reaches the chimney top, drifting Wind px a frame.
    const x = hit ? chimney.x - wind * 18 : (chimney.x > 0 ? chimney.x - 200 : chimney.x + 200)
    plane.setXY(x, plane.y)
    w.vm.postIOData('keyboard', { key: ' ', isDown: true })
    await new Promise(r => setTimeout(r, 50))
    w.vm.postIOData('keyboard', { key: ' ', isDown: false })
    const clones = () => rt.targets.filter((t: any) => !t.isOriginal && t.getName() === 'Parcel').length
    const until = Date.now() + 5000
    await new Promise(r => setTimeout(r, 100))
    while (clones() > 0 && Date.now() < until) await new Promise(r => setTimeout(r, 20))
    await new Promise(r => setTimeout(r, 560)) // the Plane's wait (0.5) before the next drop
  }, hit)
}

/** G1-2: wait until the plane is over the chimney, then tap space (the base game's approach). */
async function dropWhenOver(page: Page) {
  await page.evaluate(async () => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any
    const rt = w.vm.runtime
    const plane = rt.getSpriteTargetByName('Plane')
    const chimney = rt.getSpriteTargetByName('Chimney')
    const until = Date.now() + 20000
    while (Date.now() < until && Math.abs(plane.x - chimney.x) >= 8) await new Promise(r => setTimeout(r, 4))
    w.vm.postIOData('keyboard', { key: ' ', isDown: true })
    await new Promise(r => setTimeout(r, 60))
    w.vm.postIOData('keyboard', { key: ' ', isDown: false })
  })
  await expect.poll(() => run(page, `${vmExpr}.runtime.threads.some(t => t.target.getName() === 'Parcel' && t.status !== 4)`), { timeout: 8000 }).toBe(false)
  // The bonus "Thank you!" holds the chimney for a second before it moves: wait for it, as a child watches it move.
  await expect.poll(() => run(page, `${vmExpr}.runtime.threads.some(t => t.target.getName() === 'Chimney' && t.status !== 4)`), { timeout: 8000 }).toBe(false)
}

async function studentId(key: string) {
  const who = logins()[key]
  return db(async sql => (await sql`SELECT id FROM users WHERE name = ${`${who.firstName} ${who.lastName}`}`)[0].id as string)
}

test.describe.serial('Mabel Mattos Week 15', () => {
  test.beforeAll(async () => {
    await db(sql => sql`UPDATE schools SET slug = 'mattos' WHERE slug = ${LOCAL}`)
    // Every synthetic child these tests open or save for; their Week 15 saves are cleared before and after.
    for (const key of ['g3-4:Ben', 'g3-4:Ada', 'g1-2:Ada']) studentIds.push(await studentId(`${LOCAL}:${key}`))
    for (const band of ['g1-2', 'g3-4']) {
      const day = await codingDayId(band, 15)
      links.push(await db(async sql => (await sql`SELECT id FROM curriculum_content WHERE curriculum_day_id = ${day} ORDER BY order_index ASC NULLS LAST LIMIT 1`)[0].id as string))
    }
    link34 = links[1]
    await db(sql => sql`DELETE FROM coding_projects WHERE student_id IN ${sql(studentIds)} AND curriculum_content_id IN ${sql(links)}`)
  })

  test.afterAll(async () => {
    await db(async sql => {
      if (studentIds.length && links.length) await sql`DELETE FROM coding_projects WHERE student_id IN ${sql(studentIds)} AND curriculum_content_id IN ${sql(links)}`
      await sql`UPDATE schools SET slug = ${LOCAL} WHERE slug = 'mattos'`
    })
  })

  test('G3-4 opens Storm Night from its own starter, and the solution wins and loses', async ({ page }) => {
    test.setTimeout(180_000)
    await apiLogin(page, logins()[`${LOCAL}:g3-4:Ada`])
    const starter = page.waitForResponse(r => r.url().includes(g34.starterUrl!))
    await page.goto(`/coding/day/${await codingDayId('g3-4', 15)}`)
    expect((await starter).status()).toBe(200)
    await waitForEditor(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Rooftop Drop')
    const instructions = page.getByRole('region', { name: 'Instructions' })
    await expect(instructions).toContainText(`Step 1 of ${g34.stretchFrom! - 1}`)
    await expect(instructions.getByRole('heading', { level: 2 })).toContainText('Storm Night')
    expect((await vmState(page)).sprites).toEqual(expect.arrayContaining(g34.spriteNames!))

    await loadSb3(page, 'tests/fixtures/coding-games/rooftop-drop-mattos-g34-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Lives')).toBe(3)
    expect(await variable(page, 'Delivered')).toBe(0)
    expect(Number(await variable(page, 'Time'))).toBeGreaterThan(55)
    // The wind sock shows the wind.
    const sock = await run(page, `(rt => { const w = Number(rt.getTargetForStage().lookupVariableByNameAndType('Wind','').value); const t = rt.getSpriteTargetByName('Wind Sock'); return [w, t.getCostumes()[t.currentCostume].name] })(${vmExpr}.runtime)`) as [number, string]
    expect(sock[1]).toBe(sock[0] > 0 ? 'right' : sock[0] < 0 ? 'left' : 'calm')

    // Arrow keys steer and turn the plane.
    const x0 = await run(page, `${vmExpr}.runtime.getSpriteTargetByName('Plane').x`) as number
    await tap(page, 'ArrowLeft', 400)
    expect(await run(page, `${vmExpr}.runtime.getSpriteTargetByName('Plane').x`)).toBeLessThan(x0 - 20)
    expect(await run(page, `${vmExpr}.runtime.getSpriteTargetByName('Plane').direction`)).toBe(-90)

    // One miss costs a life; ten hits win.
    await stormDrop(page, false)
    expect(await variable(page, 'Lives')).toBe(2)
    for (let i = 0; i < 14 && Number(await variable(page, 'Delivered')) < 10; i++) await stormDrop(page, true)
    expect(Number(await variable(page, 'Delivered'))).toBe(10)
    await expect.poll(() => bubble(page, 'Plane')).toBe('All 10 delivered! You win!')
    expect(await variable(page, 'Playing')).toBe(0)
    // After the win, space makes no more parcels.
    await tap(page, ' ')
    await page.waitForTimeout(200)
    expect(await run(page, `${vmExpr}.runtime.targets.filter(t => !t.isOriginal && t.getName() === 'Parcel').length`)).toBe(0)

    // The flag resets everything; three misses lose.
    await greenFlag(page)
    expect(await bubble(page, 'Plane')).toBe('')
    expect(await variable(page, 'Lives')).toBe(3)
    for (let i = 0; i < 3; i++) await stormDrop(page, false)
    await expect.poll(() => bubble(page, 'Plane')).toBe('Storm wins! Click the flag to try again.')

    // The Python view shows the clone scripts.
    await selectSprite(page, 'Parcel')
    await openPython(page)
    await expect(panel(page)).toContainText('def when_i_start_as_a_clone():')
    await expect(panel(page)).toContainText('sprite.delete_this_clone()')
  })

  test('G1-2 gets the longer version from the usual starter, and the solution wins at 5', async ({ page }) => {
    test.setTimeout(180_000)
    await apiLogin(page, logins()[`${LOCAL}:g1-2:Ada`])
    const starter = page.waitForResponse(r => r.url().includes(base.starterUrl))
    await page.goto(`/coding/day/${await codingDayId('g1-2', 15)}`)
    expect((await starter).status()).toBe(200)
    await waitForEditor(page)
    const instructions = page.getByRole('region', { name: 'Instructions' })
    await expect(instructions).toContainText(`Step 1 of ${g12.stretchFrom! - 1}`)
    expect((await vmState(page)).sprites).not.toContain('Wind Sock')

    await loadSb3(page, 'tests/fixtures/coding-games/rooftop-drop-mattos-g12-solution.sb3')
    await greenFlag(page)
    expect(await variable(page, 'Delivered')).toBe(0)
    expect(await variable(page, 'Speed')).toBe(5)
    for (let i = 0; i < 5; i++) await dropWhenOver(page)
    expect(await variable(page, 'Delivered')).toBe(5)
    expect(await variable(page, 'Speed')).toBe(10)
    await expect.poll(() => bubble(page, 'Plane')).toBe('You win!')
    // The plane has stopped.
    const x1 = await run(page, `${vmExpr}.runtime.getSpriteTargetByName('Plane').x`)
    await page.waitForTimeout(400)
    expect(await run(page, `${vmExpr}.runtime.getSpriteTargetByName('Plane').x`)).toBe(x1)
  })

  test('a G3-4 save from the base starter: untouched gives way to Storm Night, work is kept', async ({ page }) => {
    // Two children, so a late autosave from one editor can never land on the other case's save.
    const asDataUrl = (file: string) => `data:application/zip;base64,${readFileSync(file).toString('base64')}`
    const save = (id: string, file: string) => db(async sql => {
      await sql`DELETE FROM coding_projects WHERE student_id = ${id} AND curriculum_content_id = ${link34}`
      await sql`INSERT INTO coding_projects (student_id, curriculum_content_id, title, language, project_data)
        VALUES (${id}, ${link34}, 'Rooftop Drop', 'scratch', ${asDataUrl(file)})`
    })
    const url = `/coding/day/${await codingDayId('g3-4', 15)}`
    const [ben, ada] = studentIds
    await save(ben, 'public/scratch-starters/rooftop-drop-v1.sb3')
    await save(ada, 'tests/fixtures/coding-games/rooftop-drop-solution.sb3')

    // Ben opened the base starter and added nothing: he gets Storm Night.
    await apiLogin(page, logins()[`${LOCAL}:g3-4:Ben`])
    const starter = page.waitForResponse(r => r.url().includes(g34.starterUrl!))
    await page.goto(url)
    expect((await starter).status()).toBe(200)
    await waitForEditor(page)
    expect((await vmState(page)).sprites).toContain('Wind Sock')
    await expect(page.getByRole('region', { name: 'Instructions' }).getByRole('heading', { level: 2 })).toContainText('Storm Night')

    // Ada built the base game: she keeps her project and its steps.
    await page.goto('about:blank')
    await page.context().clearCookies()
    await apiLogin(page, logins()[`${LOCAL}:g3-4:Ada`])
    await page.goto(url)
    await waitForEditor(page)
    const s = await vmState(page)
    expect(s.sprites).not.toContain('Wind Sock')
    expect(s.sprites).toEqual(expect.arrayContaining(base.spriteNames))
    await expect(page.getByRole('region', { name: 'Instructions' }).getByRole('heading', { level: 2 })).toContainText('Look around')
  })
})
