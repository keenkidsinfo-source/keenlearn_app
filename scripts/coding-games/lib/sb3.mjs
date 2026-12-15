// Tiny deterministic Scratch 3 project builder: a block DSL, a project.json
// assembler, a structural validator and a byte-stable .sb3 zipper.
//
// Block format follows what Scratch 3 / TurboWarp save (see
// tests/fixtures/coding-games/historic/*.project.json):
//   literal inputs   [1, [4, "10"]]                (4 number, 5 positive, 6 whole, 10 text)
//   reporter inputs  [3, "<blockId>", [4, "0"]]    (reporter covering its shadow)
//   variable inputs  [3, [12, "Score", "<varId>"], [10, ""]]
//   boolean / stack  [2, "<blockId>"]
//   menu shadows     [1, "<shadowId>"]  or  [3, "<reporterId>", "<shadowId>"]
//   broadcast input  [1, [11, "blink red", "<broadcastId>"]]

import { createHash } from 'node:crypto'
import JSZip from 'jszip'

export const md5 = (buf) => createHash('md5').update(buf).digest('hex')
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

// ── DSL: plain objects, compiled later ───────────────────────────────────────

/** A statement or reporter block. */
export const blk = (opcode, { inputs = {}, fields = {}, mutation } = {}) => ({ kind: 'block', opcode, inputs, fields, mutation })
/** A reference to a global (stage) variable by name. */
export const v = (name) => ({ kind: 'var', name })

// Input slot helpers.
export const num = (value) => ({ slot: 'prim', type: 4, value })
export const pos = (value) => ({ slot: 'prim', type: 5, value })
export const whole = (value) => ({ slot: 'prim', type: 6, value })
export const txt = (value) => ({ slot: 'prim', type: 10, value })
export const bool = (node) => ({ slot: 'bool', node })
export const stack = (...nodes) => ({ slot: 'stack', nodes })
export const bcast = (name) => ({ slot: 'bcast', name })
export const menu = (opcode, field, value, cover) => ({ slot: 'menu', opcode, field, value, cover })

// Statement helpers (only the opcodes these games use).
export const whenFlag = () => blk('event_whenflagclicked')
export const whenClicked = () => blk('event_whenthisspriteclicked')
export const whenKey = (key) => blk('event_whenkeypressed', { fields: { KEY_OPTION: [key, null] } })
export const whenReceive = (msg) => blk('event_whenbroadcastreceived', { fields: { BROADCAST_OPTION: { bcast: msg } } })
export const broadcast = (msg) => blk('event_broadcast', { inputs: { BROADCAST_INPUT: bcast(msg) } })
export const wait = (secs) => blk('control_wait', { inputs: { DURATION: pos(secs) } })
export const waitUntil = (cond) => blk('control_wait_until', { inputs: { CONDITION: bool(cond) } })
export const ifThen = (cond, ...body) => blk('control_if', { inputs: { CONDITION: bool(cond), SUBSTACK: stack(...body) } })
export const ifElse = (cond, thenBody, elseBody) =>
  blk('control_if_else', { inputs: { CONDITION: bool(cond), SUBSTACK: stack(...thenBody), SUBSTACK2: stack(...elseBody) } })
export const goTo = (x, y) => blk('motion_gotoxy', { inputs: { X: num(x), Y: num(y) } })
export const glide = (secs, x, y) => blk('motion_glidesecstoxy', { inputs: { SECS: num(secs), X: num(x), Y: num(y) } })
export const switchCostume = (nameOrReporter) =>
  typeof nameOrReporter === 'string'
    ? blk('looks_switchcostumeto', { inputs: { COSTUME: menu('looks_costume', 'COSTUME', nameOrReporter) } })
    : blk('looks_switchcostumeto', { inputs: { COSTUME: menu('looks_costume', 'COSTUME', nameOrReporter.defaultCostume, nameOrReporter.node) } })
export const costumeName = () => blk('looks_costumenumbername', { fields: { NUMBER_NAME: ['name', null] } })
export const say = (msg) => blk('looks_say', { inputs: { MESSAGE: txt(msg) } })
export const sayFor = (msg, secs) => blk('looks_sayforsecs', { inputs: { MESSAGE: txt(msg), SECS: num(secs) } })
export const show = () => blk('looks_show')
export const setEffect = (effect, value) => blk('looks_seteffectto', { inputs: { VALUE: num(value) }, fields: { EFFECT: [effect, null] } })
export const clearEffects = () => blk('looks_cleargraphiceffects')
export const setVar = (name, value) => blk('data_setvariableto', { inputs: { VALUE: txt(value) }, fields: { VARIABLE: { varName: name } } })
export const changeVar = (name, by) => blk('data_changevariableby', { inputs: { VALUE: num(by) }, fields: { VARIABLE: { varName: name } } })
export const random = (from, to) => blk('operator_random', { inputs: { FROM: num(from), TO: num(to) } })
export const eq = (a, b) => blk('operator_equals', { inputs: { OPERAND1: txt(a), OPERAND2: txt(b) } })
export const gt = (a, b) => blk('operator_gt', { inputs: { OPERAND1: txt(a), OPERAND2: txt(b) } })
export const lt = (a, b) => blk('operator_lt', { inputs: { OPERAND1: txt(a), OPERAND2: txt(b) } })
export const or = (a, b) => blk('operator_or', { inputs: { OPERAND1: bool(a), OPERAND2: bool(b) } })
export const not = (a) => blk('operator_not', { inputs: { OPERAND: bool(a) } })
export const keyPressed = (key) => blk('sensing_keypressed', { inputs: { KEY_OPTION: menu('sensing_keyoptions', 'KEY_OPTION', key) } })
/** Costume reporter for switch costume, e.g. switchCostume(costumeFrom(random(1, 2), 'snowflake stamp')). */
export const and = (a, b) => blk('operator_and', { inputs: { OPERAND1: bool(a), OPERAND2: bool(b) } })
export const forever = (...body) => blk('control_forever', { inputs: { SUBSTACK: stack(...body) } })
export const repeat = (times, ...body) => blk('control_repeat', { inputs: { TIMES: whole(times), SUBSTACK: stack(...body) } })
export const repeatUntil = (cond, ...body) => blk('control_repeat_until', { inputs: { CONDITION: bool(cond), SUBSTACK: stack(...body) } })
export const moveSteps = (steps) => blk('motion_movesteps', { inputs: { STEPS: num(steps) } })
export const bounce = () => blk('motion_ifonedgebounce')
export const changeY = (dy) => blk('motion_changeyby', { inputs: { DY: num(dy) } })
export const yPosition = () => blk('motion_yposition')
export const goToSprite = (name) => blk('motion_goto', { inputs: { TO: menu('motion_goto_menu', 'TO', name) } })
export const touching = (name) => blk('sensing_touchingobject', { inputs: { TOUCHINGOBJECTMENU: menu('sensing_touchingobjectmenu', 'TOUCHINGOBJECTMENU', name) } })
export const hide = () => blk('looks_hide')
export const changeX = (dx) => blk('motion_changexby', { inputs: { DX: num(dx) } })
export const pointDir = (deg) => blk('motion_pointindirection', { inputs: { DIRECTION: { slot: 'prim', type: 8, value: deg } } })
export const createCloneOf = (name) => blk('control_create_clone_of', { inputs: { CLONE_OPTION: menu('control_create_clone_of_menu', 'CLONE_OPTION', name) } })
export const whenCloneStarts = () => blk('control_start_as_clone')
export const deleteClone = () => blk('control_delete_this_clone')
export const costumeFrom = (node, defaultCostume) => ({ node, defaultCostume })

// ── Compiler ─────────────────────────────────────────────────────────────────

const C_BLOCKS = new Set(['control_if', 'control_if_else', 'control_forever', 'control_repeat', 'control_repeat_until'])

/** Rough editor height of a statement list, used only to lay scripts out without overlap. */
function stackHeight(nodes) {
  let h = 0
  for (const n of nodes) {
    h += 48
    if (C_BLOCKS.has(n.opcode)) {
      h += stackHeight(n.inputs.SUBSTACK?.nodes ?? []) + 24
      if (n.inputs.SUBSTACK2) h += stackHeight(n.inputs.SUBSTACK2.nodes) + 32
    }
  }
  return h
}

/**
 * Compile scripts for one target into a Scratch `blocks` map.
 * ctx: { prefix, vars: Map<name,id>, msgs: Map<name,id> }
 */
export function compileScripts(scripts, ctx) {
  const blocks = {}
  let n = 0
  const nextId = () => `${ctx.prefix}${String(++n).padStart(3, '0')}`

  const varPrim = (name) => {
    const id = ctx.vars.get(name)
    if (!id) throw new Error(`unknown variable ${name}`)
    return [12, name, id]
  }
  const msgId = (name) => {
    const id = ctx.msgs.get(name)
    if (!id) throw new Error(`unknown broadcast ${name}`)
    return id
  }

  function emitInput(slot, parentId) {
    if (slot.slot === 'prim') {
      const shadow = [slot.type, typeof slot.value === 'object' ? '' : String(slot.value)]
      if (slot.value && slot.value.kind === 'var') return [3, varPrim(slot.value.name), [slot.type, '']]
      if (slot.value && slot.value.kind === 'block') return [3, emit(slot.value, parentId, false), [slot.type, slot.type === 10 ? '' : '0']]
      return [1, shadow]
    }
    if (slot.slot === 'bool') return [2, emit(slot.node, parentId, false)]
    if (slot.slot === 'stack') return [2, emitStack(slot.nodes, parentId)]
    if (slot.slot === 'bcast') return [1, [11, slot.name, msgId(slot.name)]]
    if (slot.slot === 'menu') {
      const shadowId = nextId()
      blocks[shadowId] = {
        opcode: slot.opcode, next: null, parent: parentId, inputs: {},
        fields: { [slot.field]: [slot.value, null] }, shadow: true, topLevel: false,
      }
      if (slot.cover) return [3, emit(slot.cover, parentId, false), shadowId]
      return [1, shadowId]
    }
    throw new Error(`bad slot ${JSON.stringify(slot)}`)
  }

  function emit(node, parentId, isTop, pos) {
    const id = nextId()
    const b = { opcode: node.opcode, next: null, parent: parentId, inputs: {}, fields: {}, shadow: false, topLevel: isTop }
    blocks[id] = b
    if (isTop) { b.x = pos.x; b.y = pos.y }
    for (const [name, slot] of Object.entries(node.inputs)) {
      if (slot.slot === 'stack' && slot.nodes.length === 0) continue
      b.inputs[name] = emitInput(slot, id)
    }
    for (const [name, val] of Object.entries(node.fields)) {
      if (val && val.varName) b.fields[name] = [val.varName, varPrim(val.varName)[2]]
      else if (val && val.bcast) b.fields[name] = [val.bcast, msgId(val.bcast)]
      else b.fields[name] = val
    }
    if (node.opcode === 'control_stop') b.mutation = { tagName: 'mutation', children: [], hasnext: 'false' }
    if (node.mutation) b.mutation = node.mutation
    return id
  }

  function emitStack(nodes, parentId) {
    let firstId = null
    let prevId = null
    for (const node of nodes) {
      const id = emit(node, prevId ?? parentId, false)
      if (prevId) blocks[prevId].next = id
      else firstId = id
      prevId = id
    }
    return firstId
  }

  let y = 40
  for (const [hat, ...body] of scripts) {
    const hatId = emit(hat, null, true, { x: 40, y })
    if (body.length) {
      const first = emitStack(body, hatId)
      blocks[hatId].next = first
    }
    y += stackHeight([hat, ...body]) + 72
  }
  return blocks
}

// ── Project assembly ─────────────────────────────────────────────────────────

const slugId = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * Build { projectJson, assets } for a game.
 * game: { slug, prefix, backdrop: {name, svg}, sprites: [{ name, costumes:[{name,svg,cx,cy}], currentCostume, x, y, size,
 *         direction, rotationStyle, visible, scripts }], variables: [{name, monitor}], messages: [names], stageScripts }
 * withCode=false produces the starter: same targets, zero blocks, no variables, no broadcasts, no monitors.
 */
export function buildProject(game, { withCode }) {
  const assets = new Map() // md5ext -> Buffer
  const costume = ({ name, svg, cx, cy }) => {
    const buf = Buffer.from(svg, 'utf8')
    const id = md5(buf)
    assets.set(`${id}.svg`, buf)
    return { name, bitmapResolution: 1, dataFormat: 'svg', assetId: id, md5ext: `${id}.svg`, rotationCenterX: cx, rotationCenterY: cy }
  }

  const vars = new Map(withCode ? game.variables.map(({ name }) => [name, `${game.prefix}var-${slugId(name)}`]) : [])
  const msgs = new Map(withCode ? game.messages.map((m) => [m, `${game.prefix}msg-${slugId(m)}`]) : [])

  const stage = {
    isStage: true,
    name: 'Stage',
    variables: Object.fromEntries([...vars].map(([name, id]) => [id, [name, 0]])),
    lists: {},
    broadcasts: Object.fromEntries([...msgs].map(([name, id]) => [id, name])),
    blocks: {},
    comments: {},
    currentCostume: 0,
    costumes: [costume({ name: game.backdrop.name, svg: game.backdrop.svg, cx: 240, cy: 180 })],
    sounds: [],
    volume: 100,
    layerOrder: 0,
    tempo: 60,
    videoTransparency: 50,
    videoState: 'on',
    textToSpeechLanguage: null,
  }

  const sprites = game.sprites.map((s, i) => ({
    isStage: false,
    name: s.name,
    variables: {},
    lists: {},
    broadcasts: {},
    blocks: withCode ? compileScripts(s.scripts ?? [], { prefix: `${game.prefix}${slugId(s.name)}-`, vars, msgs }) : {},
    comments: {},
    currentCostume: s.currentCostume ?? 0,
    costumes: s.costumes.map(costume),
    sounds: [],
    volume: 100,
    layerOrder: i + 1,
    visible: s.visible ?? true,
    x: s.x,
    y: s.y,
    size: s.size ?? 100,
    direction: s.direction ?? 90,
    draggable: false,
    rotationStyle: s.rotationStyle ?? "don't rotate",
  }))

  const monitors = withCode
    ? game.variables.filter((vv) => vv.monitor).map((vv, i) => ({
        id: vars.get(vv.name), mode: 'default', opcode: 'data_variable', params: { VARIABLE: vv.name },
        spriteName: null, value: 0, width: 0, height: 0, x: 5, y: 5 + i * 30, visible: true,
        sliderMin: 0, sliderMax: 100, isDiscrete: true,
      }))
    : []

  const projectJson = { targets: [stage, ...sprites], monitors, extensions: [], meta: { semver: '3.0.0', vm: '0.2.0', agent: '' } }
  return { projectJson, assets }
}

// ── Validation ───────────────────────────────────────────────────────────────

const PRIM_VAR = 12
const PRIM_BCAST = 11

/** Throws with a list of problems if the project is structurally broken. */
export function validateProject(projectJson, assets, { allowedOpcodes, expectZeroBlocks = false } = {}) {
  const problems = []
  const [stage, ...sprites] = projectJson.targets
  if (!stage?.isStage) problems.push('targets[0] is not the stage')
  if (projectJson.meta?.semver !== '3.0.0') problems.push('meta.semver must be 3.0.0')
  const globalVars = stage.variables
  const globalMsgs = stage.broadcasts

  for (const t of projectJson.targets) {
    const where = t.name
    for (const c of [...t.costumes, ...t.sounds]) {
      const buf = assets.get(c.md5ext)
      if (!buf) problems.push(`${where}: missing asset ${c.md5ext}`)
      else if (md5(buf) !== c.assetId || c.md5ext !== `${c.assetId}.${c.dataFormat}`) problems.push(`${where}: md5 mismatch for ${c.name}`)
    }
    if (t.currentCostume < 0 || t.currentCostume >= t.costumes.length) problems.push(`${where}: currentCostume out of range`)
    if (expectZeroBlocks && Object.keys(t.blocks).length) problems.push(`${where}: starter must have zero blocks`)
    if (!t.isStage) {
      for (const k of ['x', 'y', 'size', 'direction', 'rotationStyle', 'visible', 'layerOrder']) {
        if (t[k] === undefined) problems.push(`${where}: missing ${k}`)
      }
    }

    const costumeNames = new Set(t.costumes.map((c) => c.name))
    const spriteNames = new Set(sprites.map((s) => s.name))
    const checkVar = (name, id, ctx) => {
      const local = t.variables[id]
      const global = globalVars[id]
      const hit = local ?? global
      if (!hit) problems.push(`${where}/${ctx}: variable ${name} (${id}) not declared`)
      else if (hit[0] !== name) problems.push(`${where}/${ctx}: variable id ${id} is named ${hit[0]}, not ${name}`)
    }
    const checkMsg = (name, id, ctx) => {
      if (globalMsgs[id] !== name) problems.push(`${where}/${ctx}: broadcast ${name} (${id}) not in stage.broadcasts`)
    }

    for (const [id, b] of Object.entries(t.blocks)) {
      const ctx = `${id}:${b.opcode}`
      if (b.topLevel) {
        if (b.parent !== null) problems.push(`${ctx}: top-level block has a parent`)
        if (typeof b.x !== 'number' || typeof b.y !== 'number') problems.push(`${ctx}: top-level block missing x/y`)
      } else if (!b.parent || !t.blocks[b.parent]) problems.push(`${ctx}: parent ${b.parent} missing`)
      if (b.next) {
        if (!t.blocks[b.next]) problems.push(`${ctx}: next ${b.next} missing`)
        else if (t.blocks[b.next].parent !== id) problems.push(`${ctx}: next block's parent is not ${id}`)
      }
      for (const [name, input] of Object.entries(b.inputs)) {
        for (const ref of input.slice(1)) {
          if (typeof ref === 'string') {
            if (!t.blocks[ref]) problems.push(`${ctx}: input ${name} -> missing block ${ref}`)
            else if (t.blocks[ref].parent !== id) problems.push(`${ctx}: input ${name} child ${ref} has wrong parent`)
          } else if (Array.isArray(ref)) {
            if (ref[0] === PRIM_VAR) checkVar(ref[1], ref[2], ctx)
            if (ref[0] === PRIM_BCAST) checkMsg(ref[1], ref[2], ctx)
          }
        }
      }
      if (b.fields.VARIABLE) checkVar(b.fields.VARIABLE[0], b.fields.VARIABLE[1], ctx)
      if (b.fields.BROADCAST_OPTION) checkMsg(b.fields.BROADCAST_OPTION[0], b.fields.BROADCAST_OPTION[1], ctx)
      if (b.opcode === 'looks_costume' && !costumeNames.has(b.fields.COSTUME[0])) problems.push(`${ctx}: costume ${b.fields.COSTUME[0]} not on ${where}`)
      if (b.opcode === 'sensing_touchingobjectmenu' && !['_mouse_', '_edge_'].includes(b.fields.TOUCHINGOBJECTMENU[0]) && !spriteNames.has(b.fields.TOUCHINGOBJECTMENU[0])) problems.push(`${ctx}: touching unknown sprite`)
      if (!b.shadow && allowedOpcodes && !allowedOpcodes.has(b.opcode)) problems.push(`${ctx}: opcode outside the translator set`)
    }
  }
  if (problems.length) throw new Error(`invalid project:\n  ${problems.join('\n  ')}`)
}

/** Sorted list of non-shadow opcodes a project uses. */
export function usedOpcodes(projectJson) {
  const s = new Set()
  for (const t of projectJson.targets) for (const b of Object.values(t.blocks)) if (!b.shadow) s.add(b.opcode)
  return [...s].sort()
}

// ── Zip ──────────────────────────────────────────────────────────────────────

const FIXED_DATE = new Date(Date.UTC(2026, 11, 1, 0, 0, 0))

/** Byte-stable .sb3: sorted entries, fixed dates, fixed compression level. */
export async function zipProject(projectJson, assets) {
  const zip = new JSZip()
  const files = new Map(assets)
  files.set('project.json', Buffer.from(JSON.stringify(projectJson), 'utf8'))
  for (const name of [...files.keys()].sort()) {
    zip.file(name, files.get(name), { date: FIXED_DATE, createFolders: false })
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, platform: 'DOS' })
}
