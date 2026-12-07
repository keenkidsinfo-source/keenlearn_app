// Reading the Scratch 3 serialized project format (vm.toJSON() / project.json)
// into a small normalized block graph. Pure functions, no DOM.
//
// Serialized input encoding (scratch-vm src/serialization/sb3.js):
//   [1, shadow]            unobscured shadow (shadow is a primitive array or block id)
//   [2, blockId]           no shadow, a block in the slot
//   [3, blockId, shadow]   a reporter obscuring a shadow
// Compressed primitives: [4..8, "num"] numbers, [9, "#hex"] colour, [10, "text"],
//   [11, name, id] broadcast menu, [12, name, id] variable, [13, name, id] list.
// A top-level variable/list reporter is stored in the blocks map as an array
// [12|13, name, id, x, y] instead of a block object.

export interface SbField { value: string; id: string | null }

export type SbPrimitive =
  | { kind: 'number'; value: string }
  | { kind: 'text'; value: string }
  | { kind: 'color'; value: string }
  | { kind: 'broadcast'; name: string; id: string | null }
  | { kind: 'variable'; name: string; id: string | null }
  | { kind: 'list'; name: string; id: string | null }

/** What occupies an input slot. `block` wins over `shadow` (the obscured case). */
export interface SbInput {
  block: string | SbPrimitive | null
  shadow: string | SbPrimitive | null
}

export interface SbBlock {
  id: string
  opcode: string
  next: string | null
  parent: string | null
  topLevel: boolean
  shadow: boolean
  inputs: Record<string, SbInput>
  fields: Record<string, SbField>
  mutation: Record<string, unknown> | null
  x: number
  y: number
  /** Set when the block came from a compressed top-level primitive */
  primitive?: SbPrimitive
}

export interface SbVariable { id: string; name: string; isList: boolean; isCloud: boolean }

export interface SbTarget {
  name: string
  isStage: boolean
  blocks: Map<string, SbBlock>
  variables: Map<string, SbVariable>
  broadcasts: Map<string, string>
  costumes: string[]
  sounds: string[]
  layerOrder: number
}

export interface SbProject {
  stage: SbTarget | null
  sprites: SbTarget[]
}

const NUMBER_CODES = new Set([4, 5, 6, 7, 8])

function asString(v: unknown): string {
  if (v === null || v === undefined) return ''
  return typeof v === 'string' ? v : String(v)
}

export function parsePrimitive(raw: unknown): SbPrimitive | null {
  if (!Array.isArray(raw) || typeof raw[0] !== 'number') return null
  const code = raw[0]
  if (NUMBER_CODES.has(code)) return { kind: 'number', value: asString(raw[1]) }
  if (code === 9) return { kind: 'color', value: asString(raw[1]) }
  if (code === 10) return { kind: 'text', value: asString(raw[1]) }
  if (code === 11) return { kind: 'broadcast', name: asString(raw[1]), id: raw[2] == null ? null : asString(raw[2]) }
  if (code === 12) return { kind: 'variable', name: asString(raw[1]), id: raw[2] == null ? null : asString(raw[2]) }
  if (code === 13) return { kind: 'list', name: asString(raw[1]), id: raw[2] == null ? null : asString(raw[2]) }
  return null
}

function parseSlot(raw: unknown): string | SbPrimitive | null {
  if (typeof raw === 'string') return raw
  if (raw === null || raw === undefined) return null
  return parsePrimitive(raw)
}

function parseInput(raw: unknown): SbInput | null {
  if (!Array.isArray(raw)) return null
  const mode = raw[0]
  if (mode === 1) {
    // [1, shadow] — but scratch-vm also writes [1, blockId] for a non-shadow
    // block whose shadow equals itself; the block map tells us which.
    const slot = parseSlot(raw[1])
    return { block: slot, shadow: slot }
  }
  if (mode === 2) return { block: parseSlot(raw[1]), shadow: null }
  if (mode === 3) return { block: parseSlot(raw[1]), shadow: parseSlot(raw[2]) }
  return null
}

function parseFields(raw: unknown): Record<string, SbField> {
  const out: Record<string, SbField> = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [name, val] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(val)) out[name] = { value: asString(val[0]), id: val[1] == null ? null : asString(val[1]) }
    else if (val && typeof val === 'object' && 'value' in (val as object)) {
      const v = val as { value: unknown; id?: unknown }
      out[name] = { value: asString(v.value), id: v.id == null ? null : asString(v.id) }
    }
  }
  return out
}

function parseBlocks(raw: unknown): Map<string, SbBlock> {
  const blocks = new Map<string, SbBlock>()
  if (!raw || typeof raw !== 'object') return blocks
  for (const [id, b] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(b)) {
      const prim = parsePrimitive(b)
      if (!prim) continue
      blocks.set(id, {
        id, opcode: prim.kind === 'list' ? 'data_listcontents' : prim.kind === 'variable' ? 'data_variable' : `primitive_${prim.kind}`,
        next: null, parent: null, topLevel: true, shadow: false, inputs: {}, fields: {}, mutation: null,
        x: Number(b[3]) || 0, y: Number(b[4]) || 0, primitive: prim,
      })
      continue
    }
    if (!b || typeof b !== 'object') continue
    const o = b as Record<string, unknown>
    if (typeof o.opcode !== 'string') continue
    const inputs: Record<string, SbInput> = {}
    if (o.inputs && typeof o.inputs === 'object') {
      for (const [name, inp] of Object.entries(o.inputs as Record<string, unknown>)) {
        const parsed = parseInput(inp)
        if (parsed) inputs[name] = parsed
      }
    }
    blocks.set(id, {
      id,
      opcode: o.opcode,
      next: typeof o.next === 'string' ? o.next : null,
      parent: typeof o.parent === 'string' ? o.parent : null,
      topLevel: o.topLevel === true,
      shadow: o.shadow === true,
      inputs,
      fields: parseFields(o.fields),
      mutation: o.mutation && typeof o.mutation === 'object' ? o.mutation as Record<string, unknown> : null,
      x: Number(o.x) || 0,
      y: Number(o.y) || 0,
    })
  }
  return blocks
}

function parseVariables(rawVars: unknown, rawLists: unknown): Map<string, SbVariable> {
  const out = new Map<string, SbVariable>()
  const add = (raw: unknown, isList: boolean) => {
    if (!raw || typeof raw !== 'object') return
    for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!Array.isArray(v)) continue
      out.set(id, { id, name: asString(v[0]), isList, isCloud: !isList && v[2] === true })
    }
  }
  add(rawVars, false)
  add(rawLists, true)
  return out
}

function parseTarget(raw: unknown): SbTarget | null {
  if (!raw || typeof raw !== 'object') return null
  const t = raw as Record<string, unknown>
  const broadcasts = new Map<string, string>()
  if (t.broadcasts && typeof t.broadcasts === 'object') {
    for (const [id, name] of Object.entries(t.broadcasts as Record<string, unknown>)) broadcasts.set(id, asString(name))
  }
  const names = (arr: unknown) => Array.isArray(arr) ? arr.map(c => asString((c as { name?: unknown })?.name)) : []
  return {
    name: t.isStage === true ? 'Stage' : asString(t.name) || 'Sprite',
    isStage: t.isStage === true,
    blocks: parseBlocks(t.blocks),
    variables: parseVariables(t.variables, t.lists),
    broadcasts,
    costumes: names(t.costumes),
    sounds: names(t.sounds),
    layerOrder: Number(t.layerOrder) || 0,
  }
}

/** Parse a serialized project (object or JSON string). Never throws; malformed input gives an empty project. */
export function parseProject(input: unknown): SbProject {
  let obj = input
  if (typeof input === 'string') {
    try { obj = JSON.parse(input) } catch { return { stage: null, sprites: [] } }
  }
  const targets = obj && typeof obj === 'object' && Array.isArray((obj as { targets?: unknown }).targets)
    ? (obj as { targets: unknown[] }).targets
    : []
  let stage: SbTarget | null = null
  const sprites: SbTarget[] = []
  for (const raw of targets) {
    const t = parseTarget(raw)
    if (!t) continue
    // Runtime clones are never serialized; an extra "isOriginal:false" entry
    // from a hand-built snapshot is dropped here too.
    if ((raw as { isOriginal?: unknown }).isOriginal === false) continue
    if (t.isStage) { if (!stage) stage = t }
    else sprites.push(t)
  }
  sprites.sort((a, b) => a.layerOrder - b.layerOrder)
  return { stage, sprites }
}
