#!/usr/bin/env node
/**
 * build-games.mjs: builds the three winter Scratch games, deterministically.
 *
 * For each game (Lantern Lookout, Rooftop Drop, Moon Signal, and the retired
 * Parcel Post, still built for kids who saved work in it) it writes:
 *   public/scratch-starters/<slug>-v1.sb3                    starter, zero blocks
 *   tests/fixtures/coding-games/<slug>-solution.sb3          teacher solution
 *   tests/fixtures/coding-games/<slug>-solution.project.json the same project.json, pretty-printed
 *   public/images/coding/<slug>-v1.svg                       cover from the real backdrop + sprites
 *
 * The starter contains no scripts, no variables and no broadcasts. Kids make
 * all of them in class (the steps say "Make a Variable" / "New message").
 * There are no hidden helper scripts.
 *
 * Validation (the script exits 1 on any failure):
 *   - every md5ext exists in the zip and matches the md5 of its bytes
 *   - every block's parent / next / input reference exists and points back
 *   - top-level blocks have x/y
 *   - variable fields/inputs reference a declared variable with the same name + id
 *   - broadcast fields/inputs reference stage.broadcasts
 *   - costume menus name a costume of that sprite
 *   - solutions use only the translator's opcode set
 *   - the solution's opcodes equal `taughtOpcodes` in src/lib/coding/games/<slug>.ts
 *   - starters have zero blocks
 *
 * Output is byte-identical across runs (fixed zip dates, sorted entries, no
 * random ids). Run:  node scripts/coding-games/build-games.mjs [--check]
 *   --check  build in memory and fail if any committed file differs (no writes)
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BUILT_GAMES as GAMES, VARIANT_BUILDS, g12Game } from './games.mjs'
import { buildProject, validateProject, usedOpcodes, zipProject, sha256 } from './lib/sb3.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const CHECK = process.argv.includes('--check')

export const ALLOWED_OPCODES = new Set([
  'event_whenflagclicked', 'event_whenthisspriteclicked', 'event_whenkeypressed', 'event_whenbroadcastreceived',
  'event_broadcast', 'event_broadcastandwait', 'control_wait', 'control_repeat', 'control_forever', 'control_if',
  'control_if_else', 'control_wait_until', 'control_repeat_until', 'control_stop', 'motion_gotoxy',
  'motion_glidesecstoxy', 'motion_changexby', 'motion_changeyby', 'motion_setx', 'motion_sety', 'motion_xposition',
  'motion_yposition', 'motion_pointindirection', 'motion_movesteps', 'motion_ifonedgebounce', 'motion_goto', 'looks_switchcostumeto', 'looks_nextcostume',
  'looks_costumenumbername', 'looks_say', 'looks_sayforsecs', 'looks_think', 'looks_show', 'looks_hide',
  'looks_seteffectto', 'looks_changeeffectby', 'looks_cleargraphiceffects', 'looks_setsizeto', 'looks_gotofrontback',
  'data_setvariableto', 'data_changevariableby', 'data_showvariable', 'data_hidevariable', 'operator_add',
  'operator_subtract', 'operator_equals', 'operator_gt', 'operator_lt', 'operator_and', 'operator_or', 'operator_not',
  'operator_random', 'operator_join', 'sensing_keypressed', 'sensing_mousedown', 'sensing_touchingobject',
  'control_create_clone_of', 'control_start_as_clone', 'control_delete_this_clone',
])

/** taughtOpcodes as written in the TypeScript lesson file (kept in sync by this check). */
function declaredTaughtOpcodes(slug) {
  const src = readFileSync(resolve(ROOT, `src/lib/coding/games/${slug}.ts`), 'utf8')
  const m = src.match(/taughtOpcodes:\s*\[([^\]]*)\]/)
  if (!m) throw new Error(`${slug}.ts: taughtOpcodes array not found`)
  return [...m[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort()
}

/** Cover: the real backdrop with each visible sprite's current costume at its stage x/y. */
function buildCover(game, projectJson) {
  const inner = (svg) => {
    const open = svg.match(/<svg\b[^>]*>/)[0]
    const viewBox = open.match(/viewBox="([^"]+)"/)[1]
    const body = svg.slice(svg.indexOf(open) + open.length, svg.lastIndexOf('</svg>')).trim()
    return { viewBox, body }
  }
  const costumeSvg = (spriteName, costumeName) => {
    if (spriteName === 'Stage') return game.backdrop.svg
    return game.sprites.find((s) => s.name === spriteName).costumes.find((c) => c.name === costumeName).svg
  }
  const [stage, ...sprites] = projectJson.targets
  const parts = [inner(costumeSvg('Stage')).body]
  for (const s of [...sprites].sort((a, b) => a.layerOrder - b.layerOrder)) {
    if (!s.visible) continue
    const c = s.costumes[s.currentCostume]
    const { viewBox, body } = inner(costumeSvg(s.name, c.name))
    const [, , w, h] = viewBox.split(/\s+/).map(Number)
    const k = s.size / 100
    const left = 240 + s.x - c.rotationCenterX * k
    const top = 180 - s.y - c.rotationCenterY * k
    parts.push(`<svg x="${left}" y="${top}" width="${w * k}" height="${h * k}" viewBox="${viewBox}">\n${body}\n</svg>`)
  }
  void stage
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">\n` +
    `<!-- Generated by scripts/coding-games/build-games.mjs from the ${game.slug} solution's backdrop and sprites at their starting positions. -->\n` +
    `${parts.join('\n')}\n</svg>\n`
}

async function buildGame(game) {
  const starter = buildProject(game, { withCode: false })
  const solution = buildProject(game, { withCode: true })

  validateProject(starter.projectJson, starter.assets, { expectZeroBlocks: true })
  validateProject(solution.projectJson, solution.assets, { allowedOpcodes: ALLOWED_OPCODES })

  const starterTargets = starter.projectJson.targets
  if (Object.keys(starterTargets[0].variables).length || Object.keys(starterTargets[0].broadcasts).length) {
    throw new Error(`${game.slug}: starter must not pre-create variables or broadcasts`)
  }

  const opcodes = usedOpcodes(solution.projectJson)
  const declared = declaredTaughtOpcodes(game.slug)
  if (JSON.stringify(opcodes) !== JSON.stringify(declared)) {
    throw new Error(`${game.slug}: taughtOpcodes mismatch\n  solution: ${opcodes.join(', ')}\n  declared: ${declared.join(', ')}`)
  }

  const starterZip = await zipProject(starter.projectJson, starter.assets)
  const solutionZip = await zipProject(solution.projectJson, solution.assets)

  // Round-trip: the zip must contain every referenced asset and the same project.json.
  for (const [label, zipBuf, project] of [['starter', starterZip, starter.projectJson], ['solution', solutionZip, solution.projectJson]]) {
    const { default: JSZip } = await import('jszip')
    const z = await JSZip.loadAsync(zipBuf)
    const pj = JSON.parse(await z.file('project.json').async('string'))
    const assets = new Map()
    for (const name of Object.keys(z.files)) if (name !== 'project.json') assets.set(name, await z.file(name).async('nodebuffer'))
    validateProject(pj, assets, label === 'starter' ? { expectZeroBlocks: true } : { allowedOpcodes: ALLOWED_OPCODES })
    if (JSON.stringify(pj) !== JSON.stringify(project)) throw new Error(`${game.slug} ${label}: zip round-trip changed project.json`)
  }

  // Grades 1–2: the simpler game. Same starter; its blocks are a subset of the G3-4 game's.
  const g12 = buildProject(g12Game(game), { withCode: true })
  validateProject(g12.projectJson, g12.assets, { allowedOpcodes: ALLOWED_OPCODES })
  const extra = usedOpcodes(g12.projectJson).filter((op) => !opcodes.includes(op))
  if (extra.length) throw new Error(`${game.slug}: the G1-2 game uses blocks the G3-4 game does not: ${extra.join(', ')}`)
  const g12Starter = buildProject(g12Game(game), { withCode: false })
  if (JSON.stringify(g12Starter.projectJson) !== JSON.stringify(starter.projectJson)) {
    throw new Error(`${game.slug}: the G1-2 game must use the same starter`)
  }
  const g12Zip = await zipProject(g12.projectJson, g12.assets)

  return {
    files: {
      [`tests/fixtures/coding-games/${game.slug}-g12-solution.sb3`]: g12Zip,
      [`tests/fixtures/coding-games/${game.slug}-g12-solution.project.json`]: Buffer.from(JSON.stringify(g12.projectJson, null, 2) + '\n'),
      [`public/scratch-starters/${game.slug}-v1.sb3`]: starterZip,
      [`tests/fixtures/coding-games/${game.slug}-solution.sb3`]: solutionZip,
      [`tests/fixtures/coding-games/${game.slug}-solution.project.json`]: Buffer.from(JSON.stringify(solution.projectJson, null, 2) + '\n'),
      [`public/images/coding/${game.slug}-v1.svg`]: Buffer.from(buildCover(game, solution.projectJson)),
    },
    opcodes,
    blockCount: solution.projectJson.targets.reduce((n, t) => n + Object.values(t.blocks).filter((b) => !b.shadow).length, 0),
  }
}

/**
 * A school variant's band opcodes as written in its lesson file
 * (src/lib/coding/games/<base>-<school>.ts): the G1-2 band's taughtOpcodes
 * come first in the file, the G3-4 band's second.
 */
function declaredVariantOpcodes(id) {
  const [, stem, band] = id.match(/^(.*)-(g12|g34)$/)
  const src = readFileSync(resolve(ROOT, `src/lib/coding/games/${stem}.ts`), 'utf8')
  const all = [...src.matchAll(/taughtOpcodes:\s*\[([^\]]*)\]/g)].map((m) => [...m[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort())
  const found = all[band === 'g12' ? 0 : 1]
  if (!found) throw new Error(`${stem}.ts: ${band} taughtOpcodes not found`)
  return found
}

function checkDeclared(id, projectJson) {
  const opcodes = usedOpcodes(projectJson)
  const declared = declaredVariantOpcodes(id)
  if (JSON.stringify(opcodes) !== JSON.stringify(declared)) {
    throw new Error(`${id}: taughtOpcodes mismatch\n  solution: ${opcodes.join(', ')}\n  declared: ${declared.join(', ')}`)
  }
  return opcodes
}

const fixtureFiles = (id, zip, projectJson) => ({
  [`tests/fixtures/coding-games/${id}-solution.sb3`]: zip,
  [`tests/fixtures/coding-games/${id}-solution.project.json`]: Buffer.from(JSON.stringify(projectJson, null, 2) + '\n'),
})

/** G1-2 variant: new scripts on the base game's sprites; it must use the base starter. */
async function buildG12Variant(variant) {
  const game = {
    ...variant.base,
    variables: variant.variables,
    messages: variant.messages,
    sprites: variant.base.sprites.map((s) => ({ ...s, scripts: variant.scripts[s.name] ?? [] })),
  }
  const solution = buildProject(game, { withCode: true })
  validateProject(solution.projectJson, solution.assets, { allowedOpcodes: ALLOWED_OPCODES })
  const starter = buildProject(game, { withCode: false })
  const baseStarter = buildProject(variant.base, { withCode: false })
  if (JSON.stringify(starter.projectJson) !== JSON.stringify(baseStarter.projectJson)) {
    throw new Error(`${variant.id}: must use the base game's starter`)
  }
  const opcodes = checkDeclared(variant.id, solution.projectJson)
  const zip = await zipProject(solution.projectJson, solution.assets)
  return { files: fixtureFiles(variant.id, zip, solution.projectJson), opcodes, blockCount: countBlocks(solution.projectJson) }
}

/** G3-4 variant: a full game with its own starter. */
async function buildG34Variant(game) {
  const starter = buildProject(game, { withCode: false })
  const solution = buildProject(game, { withCode: true })
  validateProject(starter.projectJson, starter.assets, { expectZeroBlocks: true })
  validateProject(solution.projectJson, solution.assets, { allowedOpcodes: ALLOWED_OPCODES })
  const opcodes = checkDeclared(game.slug, solution.projectJson)
  const starterZip = await zipProject(starter.projectJson, starter.assets)
  const solutionZip = await zipProject(solution.projectJson, solution.assets)
  return {
    files: { [`public/scratch-starters/${game.slug}-v1.sb3`]: starterZip, ...fixtureFiles(game.slug, solutionZip, solution.projectJson) },
    opcodes,
    blockCount: countBlocks(solution.projectJson),
  }
}

function countBlocks(projectJson) {
  return projectJson.targets.reduce((n, t) => n + Object.values(t.blocks).filter((b) => !b.shadow).length, 0)
}

const JOBS = [
  ...GAMES.map((game) => [game.slug, () => buildGame(game)]),
  ...VARIANT_BUILDS.g12.map((v) => [v.id, () => buildG12Variant(v)]),
  ...VARIANT_BUILDS.g34.map((g) => [g.slug, () => buildG34Variant(g)]),
]

let failed = false
for (const [name, job] of JOBS) {
  const game = { slug: name }
  try {
    const { files, opcodes, blockCount } = await job()
    for (const [rel, buf] of Object.entries(files)) {
      const abs = resolve(ROOT, rel)
      if (CHECK) {
        if (!existsSync(abs) || sha256(readFileSync(abs)) !== sha256(buf)) {
          console.error(`✗ ${rel} is stale; run node scripts/coding-games/build-games.mjs`)
          failed = true
        }
      } else {
        mkdirSync(dirname(abs), { recursive: true })
        writeFileSync(abs, buf)
      }
      if (rel.endsWith('.sb3')) console.log(`  ${sha256(buf)}  ${rel} (${buf.length} bytes)`)
    }
    console.log(`✓ ${game.slug}: ${blockCount} solution blocks, ${opcodes.length} opcodes: ${opcodes.join(', ')}`)
  } catch (err) {
    console.error(`✗ ${game.slug}: ${err.message}`)
    failed = true
  }
}
process.exit(failed ? 1 : 0)
