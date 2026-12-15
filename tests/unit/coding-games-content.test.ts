import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import JSZip from 'jszip'
import { GAMES, RETIRED_GAMES, currentGame, getGame, isRetiredSlug } from '@/lib/coding/games/catalog'
import type { Band, GameDefinition, GameStep } from '@/lib/coding/games/types'
import { SCHOOL_VARIANTS, forSchool } from '@/lib/coding/games/variants'
import { SUPPORTED_OPCODES } from '@/lib/coding/python/translate'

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
  sensing_touchingobject: /touching \([A-Za-z]+\)\?/,
  control_forever: /"forever"/,
  control_repeat: /repeat \(\d+\)/,
  motion_movesteps: /move \(\d+\) steps/,
  motion_ifonedgebounce: /if on edge, bounce/,
  motion_goto: /go to \([A-Za-z]+\)/,
  motion_changeyby: /change y by \(/,
  looks_hide: /"hide"/,
  operator_and: /< > and < >/,
  control_repeat_until: /repeat until </,
  control_create_clone_of: /create clone of \(/,
  control_start_as_clone: /when I start as a clone/,
  control_delete_this_clone: /delete this clone/,
  motion_pointindirection: /point in direction \(/,
  motion_yposition: /\(y position\)/,
  operator_or: /< < > or < > >|< > or < >/,
  // Optional challenges only (beyond the solution):
  looks_changesizeby: /change size by \(/,
  looks_setsizeto: /set size to \(/,
  motion_changexby: /change x by \(/,
  sensing_resettimer: /"reset timer"/,
  sensing_timer: /"\(timer\)"/,
}

const solutionOf = (slug: string, band: 'g1-2' | 'g3-4' = 'g3-4'): Project =>
  JSON.parse(readFileSync(resolve(ROOT, `tests/fixtures/coding-games/${slug}${band === 'g1-2' ? '-g12' : ''}-solution.project.json`), 'utf8'))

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
    expect(GAMES.map((g) => g.slug)).toEqual(['lantern-lookout', 'rooftop-drop', 'moon-signal'])
    for (const g of [...GAMES, ...RETIRED_GAMES]) expect(getGame(g.slug)).toBe(g)
    expect(getGame('nope')).toBeUndefined()
  })

  it('a lesson stored under the retired Parcel Post teaches Rooftop Drop', () => {
    expect(RETIRED_GAMES.map((g) => g.slug)).toEqual(['parcel-post'])
    expect(isRetiredSlug('parcel-post')).toBe(true)
    expect(isRetiredSlug('rooftop-drop')).toBe(false)
    expect(currentGame('parcel-post')?.slug).toBe('rooftop-drop')
    expect(getGame('parcel-post')?.title).toBe('Parcel Post')
    for (const g of GAMES) expect(currentGame(g.slug)).toBe(g)
  })
})

describe.each([...GAMES, ...RETIRED_GAMES].map((g) => [g.slug, g] as const))('%s', (slug, game) => {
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
    const bandSolution = solutionOf(slug, band)
    const bandOps = opcodesOf(bandSolution)
    const optional = band === 'g1-2' ? /^Bonus:/ : /^Challenge:/

    it('has a sensible size, first playable early and the optional steps at the end', () => {
      // G1-2: a short game for one ~50-minute class plus one bonus.
      // G3-4: the full game plus at least four optional challenges.
      const core = lesson.stretchFrom! - 1
      const [minCore, maxCore] = band === 'g1-2' ? [6, 9] : [11, 16]
      expect(core).toBeGreaterThanOrEqual(minCore)
      expect(core).toBeLessThanOrEqual(maxCore)
      expect(steps.length - core).toBeGreaterThanOrEqual(band === 'g1-2' ? 1 : 4)
      expect(lesson.minutes).toBe(50)
      expect(lesson.firstPlayableAfter).toBeGreaterThanOrEqual(1)
      expect(lesson.firstPlayableAfter).toBeLessThanOrEqual(3)
      expect(lesson.stretchFrom).toBeGreaterThan(lesson.firstPlayableAfter)
      for (const s of steps.slice(core)) expect(s.title).toMatch(optional)
      for (const s of steps.slice(0, core)) expect(s.title).not.toMatch(/^(Bonus|Challenge|Stretch):/)
      expect(lesson.tagline.length).toBeGreaterThan(0)
      expect(lesson.description.length).toBeGreaterThan(0)
    })

    it('G1-2 is simpler: fewer steps and fewer kinds of blocks than G3-4', () => {
      if (band !== 'g1-2') return
      expect(game.bands['g1-2'].stretchFrom!).toBeLessThan(game.bands['g3-4'].stretchFrom!)
      expect(bandOps.length).toBeLessThan(solutionOps.length)
      for (const op of bandOps) expect(solutionOps).toContain(op)
    })

    it('the steps teach exactly the blocks of this band\'s solution', () => {
      expect([...introduced(steps)].sort()).toEqual(bandOps)
    })

    it('optional challenges use only blocks the Python panel can show, named in the text', () => {
      for (const s of steps) {
        for (const op of s.uses ?? []) {
          expect(SUPPORTED_OPCODES.has(op), `${s.title}: ${op}`).toBe(true)
          expect(LABELS[op], `no label pattern for ${op}`).toBeDefined()
          expect(s.text, `${s.title} should name ${op}`).toMatch(LABELS[op])
        }
        if (s.uses?.length) expect(s.title).toMatch(optional)
      }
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
          expect(bandOps, `${s.title}: ${op}`).toContain(op)
          expect(LABELS[op], `no label pattern for ${op}`).toBeDefined()
          expect(s.text, `${s.title} should name ${op}`).toMatch(LABELS[op])
        }
      }
    })

    it('names only real costumes, variables, messages and sprites', () => {
      const costumes = new Set(sprites.flatMap((t) => t.costumes.map((c) => c.name)))
      const vars = new Set(Object.values(bandSolution.targets[0].variables).map(([name]) => name))
      const msgs = new Set(Object.values(bandSolution.targets[0].broadcasts))
      for (const s of steps) {
        // An optional challenge may make its own variable ("Make a Variable called Wins").
        for (const [, name] of s.text.matchAll(/Make a Variable called ([A-Za-z]+)/g)) vars.add(name)
        for (const [, name] of s.text.matchAll(/switch costume to \(([^)]+)\)/g)) expect(costumes, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:set|change) \[([A-Za-z]+)\] (?:to|by)/g)) expect(vars, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:receive|broadcast) \[([^\]]+)\]/g)) if (name !== 'message1') expect(msgs, s.title).toContain(name)
      }
      expect(game.spriteNames).toEqual(sprites.map((t) => t.name))
      expect(stage.costumes[0].name).toBe(game.backdropName)
    })
  })

  it('the G1-2 solution uses the same stage, sprites and costumes', () => {
    const g12 = solutionOf(slug, 'g1-2')
    expect(g12.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)])).toEqual(
      solution.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)]),
    )
  })

  it('the first playable step comes before any variable is made', () => {
    for (const band of ['g1-2', 'g3-4'] as const) {
      const { steps, firstPlayableAfter } = game.bands[band]
      const firstVar = steps.findIndex((s) => /Make a Variable|Make two variables|Make variables/.test(s.text))
      if (firstVar >= 0) expect(firstVar + 1).toBeGreaterThan(firstPlayableAfter)
    }
  })

  it('teacher notes are complete', () => {
    expect(game.teacher.cue).toBe(game.prompt)
    expect(game.teacher.likelyMistake.length).toBeGreaterThan(0)
    expect(game.teacher.fix.length).toBeGreaterThan(0)
    expect(game.teacher.pythonMapping.length).toBeGreaterThanOrEqual(5)
  })
})

// ── School variants (Mabel Mattos) ───────────────────────────────────────────
// Same content rules as the catalog games, sized for their own class time:
// G1-2 runs about 70 minutes, G3-4 is the harder Storm Night (about 60).

const variantSolution = (id: string, band: Band): Project =>
  JSON.parse(readFileSync(resolve(ROOT, `tests/fixtures/coding-games/${id}-${band === 'g1-2' ? 'g12' : 'g34'}-solution.project.json`), 'utf8'))

describe.each(SCHOOL_VARIANTS.map((v) => [v.id, v] as const))('%s', (id, variant) => {
  const base = getGame(variant.base)!
  const game = forSchool(base, variant.school)

  it('resolves for its school only', () => {
    expect(game.variant).toBe(id)
    expect(forSchool(base, 'sinnott')).toBe(base)
    expect(forSchool(base, null)).toBe(base)
    expect(game.title).toBe(base.title)
  })

  describe.each(Object.keys(variant.bands) as Band[])('%s', (band) => {
    const lesson = variant.bands[band]!
    const steps = lesson.steps
    const sol = variantSolution(id, band)
    const ops = opcodesOf(sol)
    const optional = band === 'g1-2' ? /^Bonus:/ : /^Challenge:/
    const spriteNames = lesson.spriteNames ?? base.spriteNames

    it('taughtOpcodes is exactly what the solution uses, and the steps teach all of it', () => {
      expect([...(lesson.taughtOpcodes ?? [])].sort()).toEqual(ops)
      expect([...introduced(steps)].sort()).toEqual(ops)
      for (const op of ops) expect(SUPPORTED_OPCODES.has(op), op).toBe(true)
    })

    it('is sized for its class time with the optional steps at the end', () => {
      const core = lesson.stretchFrom! - 1
      if (band === 'g1-2') {
        expect(lesson.minutes).toBe(70)
        expect(core).toBeGreaterThan(base.bands['g1-2'].stretchFrom! - 1)
        expect(core).toBeLessThanOrEqual(14)
      } else {
        expect(lesson.minutes).toBe(60)
        expect(core).toBeGreaterThanOrEqual(12)
        expect(core).toBeLessThanOrEqual(16)
        expect(steps.length - core).toBeGreaterThanOrEqual(4)
        // Harder than the base G3-4 game: more kinds of blocks, and clones.
        expect(ops.length).toBeGreaterThan(base.taughtOpcodes.length)
        expect(ops).toContain('control_create_clone_of')
      }
      expect(lesson.firstPlayableAfter).toBeLessThanOrEqual(5)
      for (const s of steps.slice(core)) expect(s.title).toMatch(optional)
      for (const s of steps.slice(0, core)) expect(s.title).not.toMatch(/^(Bonus|Challenge|Stretch):/)
    })

    it('every step names its blocks and ends with a check', () => {
      for (const s of steps) {
        expect(s.text).toMatch(/Check:/)
        for (const op of [...(s.introduces ?? []), ...(s.uses ?? [])]) {
          expect(LABELS[op], `no label pattern for ${op}`).toBeDefined()
          expect(s.text, `${s.title} should name ${op}`).toMatch(LABELS[op])
        }
        for (const op of s.uses ?? []) expect(SUPPORTED_OPCODES.has(op)).toBe(true)
      }
    })

    it('names only real costumes, variables, messages and sprites', () => {
      const costumes = new Set(sol.targets.slice(1).flatMap((t) => t.costumes.map((c) => c.name)))
      const vars = new Set(Object.values(sol.targets[0].variables).map(([name]) => name))
      const msgs = new Set(Object.values(sol.targets[0].broadcasts))
      for (const s of steps) {
        for (const [, name] of s.text.matchAll(/Make a Variable called ([A-Za-z]+)/g)) vars.add(name)
        for (const [, name] of s.text.matchAll(/switch costume to \(([^)]+)\)/g)) expect(costumes, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:set|change) \[([A-Za-z]+)\] (?:to|by)/g)) expect(vars, s.title).toContain(name)
        for (const [, name] of s.text.matchAll(/(?:receive|broadcast) \[([^\]]+)\]/g)) expect(msgs, s.title).toContain(name)
      }
      expect(sol.targets.slice(1).map((t) => t.name)).toEqual(spriteNames)
    })

    it('starts from its own zero-block starter, or the base game\'s', async () => {
      const starterUrl = lesson.starterUrl ?? base.starterUrl
      const { project } = await starterOf({ ...base, starterUrl })
      expect(project.targets.slice(1).map((t) => t.name)).toEqual(spriteNames)
      for (const t of project.targets) expect(Object.keys(t.blocks)).toEqual([])
      expect(project.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)])).toEqual(
        sol.targets.map((t) => [t.name, t.costumes.map((c) => c.md5ext)]),
      )
      if (lesson.starterUrl) {
        expect(lesson.starterUrl).toMatch(/-v\d+\.sb3$/)
        // A save from the base starter must be told apart from one made from this starter.
        expect(spriteNames.some((n) => !base.spriteNames.includes(n))).toBe(true)
      }
    })
  })
})
