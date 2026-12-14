import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { getGame } from '../../../src/lib/coding/games/catalog'
import { lessonMetadata } from '../../../src/lib/coding/games/lesson'
import { apiLogin, codingDayId, db, logins, vmState, waitForEditor } from './helpers'

// Production's Week 15 rows were published as Parcel Post and stay that way:
// Rooftop Drop replaced it in code. This puts the local Week 15 rows back in
// that exact shape (slug, title, steps and day theme of Parcel Post), then
// checks what three synthetic children get:
//   no save                          → Rooftop Drop, from its starter
//   a Parcel Post project with work  → their own project, with the Parcel Post steps
//   an untouched Parcel Post starter → Rooftop Drop, from its starter
// Everything is restored afterwards.

const parcelPost = getGame('parcel-post')!
const BANDS = ['g1-2', 'g3-4'] as const
type Saved = { itemId: string; title: string; metadata: unknown; dayId: string; theme: string | null; linkId: string }
const original: Partial<Record<(typeof BANDS)[number], Saved>> = {}
const studentIds: string[] = []

const asDataUrl = (file: string) => `data:application/zip;base64,${readFileSync(file).toString('base64')}`

async function studentId(key: string) {
  const who = logins()[key]
  return db(async sql => (await sql`SELECT id FROM users WHERE name = ${`${who.firstName} ${who.lastName}`}`)[0].id as string)
}

async function saveProject(key: string, band: (typeof BANDS)[number], file: string) {
  const id = await studentId(key)
  await db(sql => sql`INSERT INTO coding_projects (student_id, curriculum_content_id, title, language, project_data)
    VALUES (${id}, ${original[band]!.linkId}, 'Parcel Post', 'scratch', ${asDataUrl(file)})`)
}

test.describe.serial('Week 15 stored as Parcel Post', () => {
  test.beforeAll(async () => {
    for (const band of BANDS) {
      const dayId = await codingDayId(band, 15)
      await db(async sql => {
        const [r] = await sql`SELECT cc.id AS link_id, ci.id AS item_id, ci.title, ci.metadata, d.theme
          FROM curriculum_content cc JOIN content_items ci ON ci.id = cc.content_item_id
          JOIN curriculum_days d ON d.id = cc.curriculum_day_id
          WHERE cc.curriculum_day_id = ${dayId} ORDER BY cc.order_index ASC NULLS LAST LIMIT 1`
        original[band] = { itemId: r.item_id, title: r.title, metadata: r.metadata, dayId, theme: r.theme, linkId: r.link_id }
        await sql`UPDATE content_items SET title = 'Parcel Post', metadata = ${sql.json(lessonMetadata(parcelPost, band) as never)} WHERE id = ${r.item_id}`
        await sql`UPDATE curriculum_days SET theme = 'Parcel Post' WHERE id = ${dayId}`
      })
    }
    for (const key of ['local-archive:g1-2:Ada', 'local-archive:g1-2:Ben', 'local-archive:g3-4:Ben']) studentIds.push(await studentId(key))
    const links = BANDS.map(b => original[b]!.linkId)
    await db(sql => sql`DELETE FROM coding_projects WHERE student_id IN ${sql(studentIds)} AND curriculum_content_id IN ${sql(links)}`)
  })

  test.afterAll(async () => {
    const links = BANDS.flatMap(b => (original[b] ? [original[b]!.linkId] : []))
    await db(async sql => {
      if (studentIds.length && links.length) await sql`DELETE FROM coding_projects WHERE student_id IN ${sql(studentIds)} AND curriculum_content_id IN ${sql(links)}`
      for (const band of BANDS) {
        const o = original[band]
        if (!o) continue
        await sql`UPDATE content_items SET title = ${o.title}, metadata = ${sql.json(o.metadata as never)} WHERE id = ${o.itemId}`
        await sql`UPDATE curriculum_days SET theme = ${o.theme} WHERE id = ${o.dayId}`
      }
    })
  })

  test('a child with no save gets Rooftop Drop, on the lesson page and the dashboard', async ({ page }) => {
    await apiLogin(page, logins()['local-archive:g1-2:Ada'])
    const starter = page.waitForResponse(r => r.url().includes('/scratch-starters/rooftop-drop-v1.sb3'))
    await page.goto(`/coding/day/${original['g1-2']!.dayId}`)
    expect((await starter).status()).toBe(200)
    await waitForEditor(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Rooftop Drop')
    await expect(page.getByRole('region', { name: 'Instructions' }).getByRole('heading', { level: 2 })).toContainText('Meet the rooftops')
    expect((await vmState(page)).sprites).toEqual(expect.arrayContaining(['Plane', 'Chimney', 'Parcel']))

    await page.goto('/dashboard')
    const body = page.locator('body')
    await expect(body).toContainText('Rooftop Drop')
    await expect(body).not.toContainText('Parcel Post')
    await expect(page.locator('img[src="/images/coding/rooftop-drop-v1.svg"]').first()).toBeAttached()
  })

  test('a child who built something in Parcel Post keeps it, with the Parcel Post steps', async ({ page }) => {
    await saveProject('local-archive:g3-4:Ben', 'g3-4', 'tests/fixtures/coding-games/parcel-post-solution.sb3')
    await apiLogin(page, logins()['local-archive:g3-4:Ben'])
    await page.goto(`/coding/day/${original['g3-4']!.dayId}`)
    await waitForEditor(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Parcel Post')
    await expect(page.getByRole('region', { name: 'Instructions' }).getByRole('heading', { level: 2 })).toContainText('Look around')
    const s = await vmState(page)
    expect(s.sprites).toEqual(expect.arrayContaining(['Moon Bin', 'Parcel']))
    expect(s.blockCount).toBeGreaterThan(10)
  })

  test('an untouched Parcel Post starter gives way to Rooftop Drop', async ({ page }) => {
    await saveProject('local-archive:g1-2:Ben', 'g1-2', 'public/scratch-starters/parcel-post-v1.sb3')
    await apiLogin(page, logins()['local-archive:g1-2:Ben'])
    const starter = page.waitForResponse(r => r.url().includes('/scratch-starters/rooftop-drop-v1.sb3'))
    await page.goto(`/coding/day/${original['g1-2']!.dayId}`)
    expect((await starter).status()).toBe(200)
    await waitForEditor(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Rooftop Drop')
    const s = await vmState(page)
    expect(s.sprites).toEqual(expect.arrayContaining(['Plane', 'Chimney']))
    expect(s.sprites).not.toContain('Moon Bin')
  })
})
