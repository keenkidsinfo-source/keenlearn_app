import { expect, type Page, type FrameLocator } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import postgres from 'postgres'

export interface LocalLogin { lastName: string; firstName: string; pin: string; band: string; school: string }

export function logins(): Record<string, LocalLogin> {
  return JSON.parse(readFileSync(resolve(process.env.KK_LOCAL_LOGINS ?? 'test-results/local-logins.json'), 'utf8'))
}

export async function db<T>(fn: (sql: postgres.Sql) => Promise<T>): Promise<T> {
  const sql = postgres(process.env.DATABASE_URL!, { ssl: false, max: 1, onnotice: () => {} })
  try { return await fn(sql) } finally { await sql.end() }
}

/** Coding day id for a band + week (the /coding/day/<id> route). */
export async function codingDayId(band: string, week: number): Promise<string> {
  return db(async sql => {
    const [r] = await sql`SELECT d.id FROM curriculum_days d JOIN curriculum c ON c.id = d.curriculum_id
      WHERE c.grade_band = ${band} AND c.week_number = ${week} AND d.subject = 'coding' ORDER BY c.created_at LIMIT 1`
    return r.id as string
  })
}

/** Log in through the real login API (the same calls the login page makes). */
export async function apiLogin(page: Page, who: LocalLogin) {
  const first = await page.request.post('/api/v1/auth/login', { data: { type: 'student', lastName: who.lastName } })
  const j = await first.json()
  const userId = j.data.options ? j.data.options.find((o: { firstName: string }) => o.firstName.startsWith(who.firstName)).id : j.data.userId
  const res = await page.request.post('/api/v1/auth/login', { data: { type: 'student', userId, pin: who.pin } })
  expect(res.ok()).toBeTruthy()
}

export const editor = (page: Page): FrameLocator => page.frameLocator('iframe[title="Scratch Editor"]')

export async function waitForEditor(page: Page) {
  await page.waitForFunction(() => {
    const w = (document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement | null)?.contentWindow as any
    return !!(w && w.__kkProjectLoaded && w.vm)
  }, null, { timeout: 90_000 })
  await editor(page).locator('.blocklyFlyout').first().waitFor()
}

/** Read live VM state (targets, editing target, stage variables). */
export function vmState(page: Page) {
  return page.evaluate(() => {
    const vm = ((document.querySelector('iframe[title="Scratch Editor"]') as HTMLIFrameElement).contentWindow as any).vm
    const stage = vm.runtime.getTargetForStage()
    return {
      renderer: !!vm.renderer,
      sprites: vm.runtime.targets.filter((t: any) => !t.isStage && t.isOriginal).map((t: any) => t.getName()),
      backdrop: stage.getCostumes()[stage.currentCostume]?.name,
      editing: vm.editingTarget?.getName(),
      blockCount: vm.runtime.targets.reduce((n: number, t: any) => n + Object.values(t.blocks._blocks).filter((b: any) => !b.shadow).length, 0),
    }
  })
}

export async function selectSprite(page: Page, name: string) {
  await editor(page).locator('[class*="sprite-selector-item_sprite-name"]', { hasText: new RegExp(`^${name}$`) }).click()
  await expect.poll(async () => (await vmState(page)).editing).toBe(name)
}

export async function openCategory(page: Page, name: string) {
  await editor(page).locator('.scratchCategoryMenuItem', { hasText: name }).first().click()
  await page.waitForTimeout(400)
}

/**
 * Drag a palette block (matched by its concatenated text, e.g. "10movesteps")
 * to a point in the code area, relative to its top-left.
 */
export async function dragFromPalette(page: Page, text: RegExp, to: { x: number; y: number } | { under: RegExp } | { into: RegExp }) {
  const f = editor(page)
  const block = f.locator('.blocklyFlyout .blocklyBlockCanvas > g.blocklyDraggable').filter({ hasText: text }).first()
  await block.scrollIntoViewIfNeeded().catch(() => {})
  const b = (await block.boundingBox())!
  let dest: { x: number; y: number }
  if ('into' in to) {
    // Inside a C block's mouth (repeat, forever, if).
    const c = (await f.locator('.blocklyWorkspace > .blocklyBlockCanvas g.blocklyDraggable').filter({ hasText: to.into }).last().boundingBox())!
    dest = { x: c.x + 24, y: c.y + 46 }
  } else if ('under' in to) {
    const anchor = (await f.locator('.blocklyWorkspace > .blocklyBlockCanvas g.blocklyDraggable').filter({ hasText: to.under }).last().boundingBox())!
    dest = { x: anchor.x + 6, y: anchor.y + anchor.height + 10 }
  } else {
    const ws = (await f.locator('.blocklyWorkspace > .blocklyBlockCanvas').first().boundingBox())!
    const area = (await f.locator('.injectionDiv .blocklyMainBackground').first().boundingBox())!
    dest = { x: Math.max(area.x, ws.x) + to.x, y: area.y + to.y }
  }
  await page.mouse.move(b.x + 6, b.y + 10)
  await page.mouse.down()
  await page.mouse.move(b.x + 120, b.y + 40, { steps: 6 })
  await page.mouse.move(dest.x, dest.y, { steps: 12 })
  await page.mouse.up()
  await page.waitForTimeout(400)
}

export const panel = (page: Page) => page.locator('#python-panel')

export async function openPython(page: Page) {
  await page.getByRole('button', { name: 'Show Python' }).click()
  await expect(panel(page)).toBeVisible()
}
