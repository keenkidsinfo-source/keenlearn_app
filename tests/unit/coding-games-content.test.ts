import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import JSZip from 'jszip'
import { GAMES, getGame } from '@/lib/coding/games/catalog'
import type { GameDefinition, GameStep } from '@/lib/coding/games/types'

// Content checks for the winter Scratch games: the lesson steps, the starter
// .sb3 and the teacher solution must agree with each other.
// Rebuild the projects with: node scripts/coding-games/build-games.mjs

const ROOT = resolve(__dirname, '../..')

interface Block { opcode: string; shadow: boolean; inputs: Record<string, unknown[]>; fields: Record<string, [string, string | null]> }
interface Costume { name: string; assetId: string; md5ext: string; dataFormat: string }
interface Target {
  isStage: boolean; name: string; blocks: Record<string, Block>; costumes: Costume[]; sounds: Costume[]
  variables: Record<string, [string, unknown]>; broadcasts: Record<string, string>
}
interface Project { targets: Target[] }

/** How each opcode is written in step text (the palette label). */
const LABELS: Record<string, RegExp> = {
  event_whenflagclicked: /when green flag clicked/,
  event_whenthisspriteclicked: /when this sprite clicked/,
  event_whenkeypressed: /when \[[a-z ]+\] key pressed/,
  event_whenbroadcastreceived: /when I receive \[/,
  event_broadcast: /(?<!receive )broadcast \[/,
  control_wait: /wait \([\d.]+\) seconds/,
  control_wait_until: /wait until </,
  control_if: /if < .*?> then|if < > then/,
  control_if_else: /if < > then else/,
  data_setvariableto: /set \[[A-Za-z]+\] to \(/,
  data_changevariableby: /change \[[A-Za-z]+\] by \(/,
  looks_switchcostumeto: /switch costume to \(/,
  looks_costumenumbername: /\(costume \[name\]\)/,
  looks_say: /say \([^)]*\)(?! for)/,
  looks_sayforsecs: /say \([^)]*\) for \([\d.]+\) seconds/,
  looks_seteffectto: /set \[brightness\] effect to \(/,
  looks_cleargraphiceffects: /clear graphic effects/,
  looks_show: /"show"/,
  motion_gotoxy: /go to x: \(/,
  motion_glidesecstoxy: /glide \([\d.]+\) secs to x: \(/,
  operator_random: /pick random \(/,
  operator_equals: /\) = \(/,
  operator_gt: /\) > \(/,
  operator_lt: /\) < \(/,
  operator_not: /not </,
  operator_or: /< > or < >/,
  sensing_keypressed: /key \[[a-z ]+\] pressed\?/,
}

const solutionOf = (slug: string): Project =>
  JSON.parse(readFileSync(resolve(ROOT, `tests/fixtures/coding-games/${slug}-solution.project.json`), 'utf8'))

async function starterOf(game: GameDefinition) {
  const zip = await JSZip.loadAsync(readFileSync(resolve(ROOT, 'public', game.starterUrl.replace(/^\//, ''))))
  const project: Project = JSON.parse(await zip.file('project.json')!.async('string'))
  const assets = new Map<string, Buffer>()
  for (const name of Object.keys(zip.files)) if (name !== 'project.json') assets.set(name, await zip.file(name)!.async('nodebuffer'))
  return { project, assets }
}

const opcodesOf = (p: Project) =>
  [...new Set(p.targets.flatMap((t) => Object.values(t.blocks).filter((b) => !b.shadow).map((b) => b.opcode)))].sort()

const introduced = (steps: GameStep[]) => new Set(steps.flatMap((s) => s.introduces ?? []))

describe('winter games catalog', () => {
  it('lists the three games in teaching order and finds them by slug', () => {
    expect(GAMES.map((g) => g.slug)).toEqual(['lantern-lookout', 'parcel-post', 'moon-signal'])
    for (const g of GAMES) expect(getGame(g.slug)).toBe(g)
    expect(getGame('nope')).toBeUndefined()
  })
})

describe.each(GAMES.map((g) => [g.slug, g] as const))('%s', (slug, game) => {
  const solution = solutionOf(slug)
  const solutionOps = opcodesOf(solution)
  const stage = solution.targets[0]
  const sprites = solution.targets.slice(1)

  it('taughtOpcodes is exactly what the solution uses', () => {
    expect([...game.taughtOpcodes].sort()).toEqual(solutionOps)
  })

  it('starter has the named sprites and backdrop, zero blocks and complete assets', async () => {
    const { project, assets } = await starterOf(game)
    const [st, ...sp] = project.targets
    expect(st.isStage).toBe(true)
    expect(st.costumes[0].name).toBe(game.backdropName)
    expect(sp.map((t) => t.name)).toEqual(game.spriteNames)
    expect(Object.keys(st.variables)).toEqual([])
    expect(Object.keys(st.broadcasts)).toEqual([])
    for (const t of project.targets) {
      expect(Object.keys(t.blocks), `${t.name} blocks`).toEqual([])
      for (const c of t.costumes) {
        const buf = assets.get(c.md5ext)
        expect(buf, `${t.name}/${c.name}`).toBeDefined()
        expect(createHash('md5').update(buf!).digest('hex')).toBe(c.assetId)
      }
    }
    // Starter and solution share the same stage, sprites and costumes.
    expect(project.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)])).toEqual(
      solution.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)]),
    )
  })

  it('cover image exists and is a 480x360 SVG', () => {
    const cover = readFileSync(resolve(ROOT, 'public', game.coverUrl.replace(/^\//, '')), 'utf8')
    expect(cover).toMatch(/viewBox="0 0 480 360"/)
    expect(game.coverUrl).toMatch(/-v\d+\.svg$/)
    expect(game.starterUrl).toMatch(/-v\d+\.sb3$/)
    expect(existsSync(resolve(ROOT, `tests/fixtures/coding-games/${slug}-solution.sb3`))).toBe(true)
  })

  describe.each(['g1-2', 'g3-4'] as const)('%s steps', (band) => {
    const lesson = game.bands[band]
    const steps = lesson.steps

    it('has a sensible size, first playable early and the stretch at the end', () => {
      const [min, max] = band === 'g1-2' ? [8, 12] : [12, 18]
      expect(steps.length).toBeGreaterThanOrEqual(min)
      expect(steps.length).toBeLessThanOrEqual(max)
      expect(lesson.firstPlayableAfter).toBeGreaterThanOrEqual(1)
      expect(lesson.firstPlayableAfter).toBeLessThanOrEqual(3)
      expect(lesson.stretchFrom).toBeGreaterThan(lesson.firstPlayableAfter)
      expect(lesson.stretchFrom).toBeLessThanOrEqual(steps.length)
      expect(steps[lesson.stretchFrom! - 1].title).toMatch(/^Stretch:/)
      for (const s of steps.slice(0, lesson.stretchFrom! - 1)) expect(s.title).not.toMatch(/Stretch/)
      expect(lesson.tagline.length).toBeGreaterThan(0)
      expect(lesson.description.length).toBeGreaterThan(0)
    })

    it('every step has a title, text with a check, and at most one emoji', () => {
      for (const s of steps) {
        expect(s.title.length).toBeGreaterThan(0)
        expect(s.text).toMatch(/Check:/)
        expect(s.text).not.toMatch(/embark|exciting journey|let's dive|awesome/i)
        expect(s.emoji ? [...s.emoji].length : 0).toBeLessThanOrEqual(2)
      }
    })

    it('every block a step introduces is in the solution and named in the step text', () => {
      for (const s of steps) {
        for (const op of s.introduces ?? []) {
          expect(solutionOps, `${s.title}: ${op}`).toContain(op)
          expect(LABELS[op], `no label pattern for ${op}`).toBeDefined()
          expect(s.text, `${s.title} should name ${op}`).toMatch(LABELS[op])
        }
      }
    })

    it('names only real costumes, variables, messages and sprites', () => {
      const costumes = new Set(sprites.flatMap((t) => t.costumes.map((c) => c.name)))
      const vars = new Set(Object.values(stage.variables).map(([name]) => name))
      const msgs = new Set(Object.values(stage.broadcasts))
      for (const s of steps) {
        for (const [, name] of s.text.matchAll(/switch costume to \(([^)]+)\)/g)) expect(costumes, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:set|change) \[([A-Za-z]+)\] (?:to|by)/g)) expect(vars, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:receive|broadcast) \[([^\]]+)\]/g)) if (name !== 'message1') expect(msgs, s.title).toContain(name)
      }
      expect(game.spriteNames).toEqual(sprites.map((t) => t.name))
      expect(stage.costumes[0].name).toBe(game.backdropName)
    })
  })

  it('the G3-4 steps teach every block in the solution; G1-2 teaches a subset', () => {
    expect([...introduced(game.bands['g3-4'].steps)].sort()).toEqual(solutionOps)
    for (const op of introduced(game.bands['g1-2'].steps)) expect(solutionOps).toContain(op)
  })

  it('the first playable step comes before any variable is made', () => {
    for (const band of ['g1-2', 'g3-4'] as const) {
      const { steps, firstPlayableAfter } = game.bands[band]
      const firstVar = steps.findIndex((s) => /Make a Variable|Make two variables|Make variables/.test(s.text))
      expect(firstVar + 1).toBeGreaterThan(firstPlayableAfter)
    }
  })

  it('teacher notes are complete', () => {
    expect(game.teacher.cue).toBe(game.prompt)
    expect(game.teacher.likelyMistake.length).toBeGreaterThan(0)
    expect(game.teacher.fix.length).toBeGreaterThan(0)
    expect(game.teacher.pythonMapping.length).toBeGreaterThanOrEqual(5)
  })
})
