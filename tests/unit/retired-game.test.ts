import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { getGame } from '@/lib/coding/games/catalog'
import { catalogCard, catalogTheme, catalogTitle, withCatalogLesson } from '@/lib/coding/games/lesson'
import { classifyRetiredSave } from '@/lib/coding/games/retired-save'

// Week 15 was published as Parcel Post (content_items.metadata.slug =
// 'parcel-post', day theme 'Parcel Post'). Rooftop Drop replaced it in code, so
// the stored rows teach the new game without a database write, and a child who
// already built something in Parcel Post keeps their project and its steps.

const ROOT = resolve(__dirname, '../..')
const parcelPost = getGame('parcel-post')!
const stored = { slug: 'parcel-post', language: 'scratch', steps: ['old step'], prompt: 'old prompt' }

/** A save as the editor stores it: the .sb3 as a base64 data URL. */
const saveOf = (file: string) => ({
  projectData: `data:application/zip;base64,${readFileSync(resolve(ROOT, file)).toString('base64')}`,
  r2Key: null,
})

describe('a lesson stored as Parcel Post', () => {
  it('teaches Rooftop Drop: steps, starter, prompt and title come from the new game', () => {
    for (const band of ['g1-2', 'g3-4'] as const) {
      const meta = withCatalogLesson(stored, band) as Record<string, unknown>
      expect(meta.slug).toBe('rooftop-drop')
      expect(meta.starterUrl).toBe('/scratch-starters/rooftop-drop-v1.sb3')
      expect(meta.challenge).toBe('Rooftop Drop')
      expect((meta.steps as { title: string }[])[1].title).toMatch(/plane/i)
    }
    expect(catalogTitle(stored, 'Parcel Post')).toBe('Rooftop Drop')
    expect(catalogCard(stored)).toMatchObject({ title: 'Rooftop Drop', coverUrl: '/images/coding/rooftop-drop-v1.svg' })
  })

  it('keeps the Parcel Post lesson for a child who saved work in it', () => {
    const meta = withCatalogLesson(stored, 'g3-4', { keepRetired: true }) as Record<string, unknown>
    expect(meta.slug).toBe('parcel-post')
    expect(meta.starterUrl).toBe(parcelPost.starterUrl)
    expect(catalogTitle(stored, 'Parcel Post', { keepRetired: true })).toBe('Parcel Post')
  })

  it('renames only the retired day theme', () => {
    expect(catalogTheme('Parcel Post')).toBe('Rooftop Drop')
    expect(catalogTheme('Lantern Lookout')).toBe('Lantern Lookout')
    expect(catalogTheme('Week 15 Coding')).toBe('Week 15 Coding')
    expect(catalogTheme(null)).toBeNull()
  })

  it('leaves other lessons alone', () => {
    const plain = { language: 'scratch', steps: ['x'] }
    expect(withCatalogLesson(plain, 'g3-4')).toBe(plain)
    expect(catalogCard(plain)).toBeNull()
    expect(catalogTitle(plain, 'Kart Smash!')).toBe('Kart Smash!')
    expect(catalogTitle({ slug: 'lantern-lookout' }, 'x')).toBe('Lantern Lookout')
  })
})

describe('classifyRetiredSave', () => {
  it('a Parcel Post project with blocks is work to keep', async () => {
    expect(await classifyRetiredSave(parcelPost, saveOf('tests/fixtures/coding-games/parcel-post-g12-solution.sb3'))).toBe('work')
    expect(await classifyRetiredSave(parcelPost, saveOf('tests/fixtures/coding-games/parcel-post-solution.sb3'))).toBe('work')
  })

  it('the untouched Parcel Post starter can give way to the new game', async () => {
    expect(await classifyRetiredSave(parcelPost, saveOf('public/scratch-starters/parcel-post-v1.sb3'))).toBe('empty')
    expect(await classifyRetiredSave(parcelPost, { projectData: null, r2Key: null })).toBe('empty')
  })

  it('a Rooftop Drop save is not the old game', async () => {
    expect(await classifyRetiredSave(parcelPost, saveOf('public/scratch-starters/rooftop-drop-v1.sb3'))).toBe('other')
    expect(await classifyRetiredSave(parcelPost, saveOf('tests/fixtures/coding-games/rooftop-drop-solution.sb3'))).toBe('other')
  })

  it('reads a raw project.json save too', async () => {
    const json = readFileSync(resolve(ROOT, 'tests/fixtures/coding-games/parcel-post-solution.project.json'), 'utf8')
    expect(await classifyRetiredSave(parcelPost, { projectData: json, r2Key: null })).toBe('work')
  })

  it('anything it cannot read is kept as work', async () => {
    expect(await classifyRetiredSave(parcelPost, { projectData: 'data:application/zip;base64,bm90IGEgemlw', r2Key: null })).toBe('work')
    expect(await classifyRetiredSave(parcelPost, { projectData: '{broken', r2Key: null })).toBe('work')
    expect(await classifyRetiredSave(parcelPost, { projectData: null, r2Key: 'projects/old.sb3' })).toBe('work')
  })
})

// Mabel Mattos teaches its own versions of Rooftop Drop. The live Week 15
// rows are still stored as Parcel Post, so the school variant must apply on
// top of the retired-game mapping.
describe('Mabel Mattos versions of Week 15', () => {
  type Meta = { starterUrl: string; steps: { title: string }[]; minutes?: number; tagline: string; slug: string }
  const forBand = (band: 'g1-2' | 'g3-4', opts = {}) => withCatalogLesson(stored, band, opts) as unknown as Meta

  it('Mattos G3-4 gets Storm Night with its own starter; G1-2 gets the 70-minute version', () => {
    const g34 = forBand('g3-4', { school: 'mattos' })
    expect(g34.slug).toBe('rooftop-drop')
    expect(g34.starterUrl).toBe('/scratch-starters/rooftop-drop-mattos-g34-v1.sb3')
    expect(g34.steps[0].title).toMatch(/Storm Night/)
    expect(g34.minutes).toBe(60)
    const g12 = forBand('g1-2', { school: 'mattos' })
    expect(g12.starterUrl).toBe('/scratch-starters/rooftop-drop-v1.sb3')
    expect(g12.minutes).toBe(70)
    expect(g12.steps.map((s) => s.title)).toContain('Win at 5')
  })

  it('other schools, no school, and a child keeping base or retired work get the usual lessons', () => {
    for (const opts of [{}, { school: 'sinnott' }, { school: null }, { school: 'mattos', keepBase: true }]) {
      expect(forBand('g3-4', opts).starterUrl).toBe('/scratch-starters/rooftop-drop-v1.sb3')
      expect(forBand('g3-4', opts).minutes).toBe(50)
      expect(forBand('g1-2', opts).minutes).toBe(50)
    }
    const kept = withCatalogLesson(stored, 'g3-4', { school: 'mattos', keepRetired: true }) as unknown as Meta
    expect(kept.slug).toBe('parcel-post')
  })

  it('tells a base-starter save from a Storm Night save', async () => {
    const storm = { spriteNames: ['Parcel', 'Chimney', 'Wind Sock', 'Plane'] }
    const rooftop = getGame('rooftop-drop')!
    // A Storm Night project is never mistaken for base work...
    expect(await classifyRetiredSave(storm, saveOf('tests/fixtures/coding-games/rooftop-drop-mattos-g34-solution.sb3'))).toBe('work')
    expect(await classifyRetiredSave(storm, saveOf('public/scratch-starters/rooftop-drop-mattos-g34-v1.sb3'))).toBe('empty')
    // ...and a base save lacks the Wind Sock, so it is classified against the base game.
    expect(await classifyRetiredSave(storm, saveOf('tests/fixtures/coding-games/rooftop-drop-solution.sb3'))).toBe('other')
    expect(await classifyRetiredSave(rooftop, saveOf('tests/fixtures/coding-games/rooftop-drop-solution.sb3'))).toBe('work')
    expect(await classifyRetiredSave(rooftop, saveOf('public/scratch-starters/rooftop-drop-v1.sb3'))).toBe('empty')
  })
})
