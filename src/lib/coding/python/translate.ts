// Scratch blocks → read-only Python, for a child reading alongside Scratch.
//
// Pure and deterministic: no DOM, no network, no eval. The display dialect:
//   • every hat script becomes its own `def` under a "# When …" comment, so
//     scripts that Scratch runs at the same time never look sequential;
//   • real Python for assignment, +=, if/else, comparisons, for/range, while;
//   • small helpers (sprite.move, wait, broadcast, key_pressed, …) where plain
//     Python would teach the wrong behaviour on the Scratch stage;
//   • blocks with no Python view yet stay visible as scratch_block("opcode")
//     with a comment, and empty slots render as `...` so the text stays parseable.

import { parseProject, type SbBlock, type SbPrimitive, type SbProject, type SbTarget, type SbVariable } from './sb3'

export interface Diagnostic {
  blockId: string
  opcode: string
  kind: 'unsupported' | 'incomplete' | 'broken'
  message: string
}

export interface PyLine {
  text: string
  /** Scratch block ids this line came from (statement first) */
  blockIds: string[]
  /** Set on a line that holds an unsupported/incomplete block */
  note?: string
}

export interface PyScript {
  /** Top block id — stable across edits, used as a React key */
  id: string
  kind: 'hat' | 'loose' | 'procedure'
  hatLabel: string
  functionName: string
  lines: PyLine[]
  pythonText: string
  lineToBlockIds: string[][]
  diagnostics: Diagnostic[]
}

export interface TargetTranslation {
  targetName: string
  isStage: boolean
  found: boolean
  scripts: PyScript[]
  diagnostics: Diagnostic[]
  /** The whole sprite as one Python module (header + every script) */
  pythonText: string
  blockCount: number
}

export interface TargetSummary { name: string; isStage: boolean }

const MAX_DEPTH = 48
const MAX_BLOCKS = 4000

// ── Python names ─────────────────────────────────────────────────────────────

const PY_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue',
  'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in',
  'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
  'match', 'case', 'type', '_',
])
// Helper and builtin names the dialect uses; a variable may not shadow them.
const RESERVED = new Set([
  'sprite', 'stage', 'wait', 'wait_a_frame', 'broadcast', 'broadcast_and_wait', 'random_int', 'pick_random',
  'key_pressed', 'mouse_down', 'mouse_x', 'mouse_y', 'stop_all', 'stop_other_scripts', 'join', 'letter',
  'length', 'contains', 'to_number', 'scratch_round', 'timer', 'reset_timer', 'ask', 'answer', 'item',
  'delete_item', 'insert_item', 'replace_item', 'item_number', 'show_variable', 'hide_variable',
  'show_list', 'hide_list', 'scratch_block', 'scratch_reporter', 'math', 'len', 'abs', 'range', 'round',
  'print', 'count', 'pen', 'days_since_2000', 'current', 'loudness', 'username', 'stop_all_sounds',
  'create_clone_of', 'touching', 'property_of',
])

// Built with RegExp() because the TS target predates the /u literal flag.
const NON_IDENT = new RegExp('[^\\p{L}\\p{Nd}_]+', 'gu')
const LEADING_DIGIT = new RegExp('^\\p{Nd}', 'u')

export function toPythonName(raw: string, fallback = 'value'): string {
  let s = raw.normalize('NFKC').trim().toLowerCase()
  s = s.replace(NON_IDENT, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '')
  if (!s) s = fallback
  if (LEADING_DIGIT.test(s)) s = `v_${s}`
  if (PY_KEYWORDS.has(s) || RESERVED.has(s)) s = `${s}_`
  return s
}

class NameTable {
  private used = new Set<string>()
  claim(base: string): string {
    let name = base
    for (let i = 2; this.used.has(name); i++) name = `${base}_${i}`
    this.used.add(name)
    return name
  }
}

// ── Literals ─────────────────────────────────────────────────────────────────

export function pyString(s: string): string {
  let out = '"'
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    const ch = s[i]
    if (ch === '\\') out += '\\\\'
    else if (ch === '"') out += '\\"'
    else if (ch === '\n') out += '\\n'
    else if (ch === '\r') out += '\\r'
    else if (ch === '\t') out += '\\t'
    else if (c < 0x20 || c === 0x7f) out += `\\x${c.toString(16).padStart(2, '0')}`
    else if (c >= 0xd800 && c <= 0xdbff) {
      const n = s.charCodeAt(i + 1)
      if (n >= 0xdc00 && n <= 0xdfff) { out += ch + s[i + 1]; i++ }
      else out += `\\u${c.toString(16)}`
    } else if (c >= 0xdc00 && c <= 0xdfff) out += `\\u${c.toString(16)}`
    else if (c === 0x2028 || c === 0x2029) out += `\\u${c.toString(16)}`
    else out += ch
  }
  return out + '"'
}

/** Scratch number-slot text → a Python number literal, or a coercion helper. */
function numberLiteral(raw: string): Expr {
  const s = raw.trim()
  if (s === '') return atom('0')
  const n = Number(s)
  if (Number.isFinite(n)) {
    let text = Number.isInteger(n) && Math.abs(n) < 1e16 ? String(n) : String(n)
    if (text === '-0') text = '0'
    return n < 0 ? { code: text, prec: P.UNARY } : atom(text)
  }
  return atom(`to_number(${pyString(raw)})`)
}

// ── Expressions with Python precedence ───────────────────────────────────────

const P = { OR: 1, AND: 2, NOT: 3, CMP: 4, ADD: 6, MUL: 7, UNARY: 8, ATOM: 10 } as const
interface Expr { code: string; prec: number; ids?: string[] }
const atom = (code: string, ids?: string[]): Expr => ({ code, prec: P.ATOM, ids })
const ELLIPSIS: Expr = atom('...')

function wrap(e: Expr, min: number): string {
  return e.prec < min ? `(${e.code})` : e.code
}

// ── Labels ───────────────────────────────────────────────────────────────────

const KEY_LABEL: Record<string, string> = {
  space: 'space', 'left arrow': 'left arrow', 'right arrow': 'right arrow',
  'up arrow': 'up arrow', 'down arrow': 'down arrow', any: 'any',
}

// Opcodes with a Python view. Hats, statements and reporters.
export const SUPPORTED_OPCODES: ReadonlySet<string> = new Set([
  // hats
  'event_whenflagclicked', 'event_whenkeypressed', 'event_whenthisspriteclicked', 'event_whenstageclicked',
  'event_whenbroadcastreceived', 'event_whenbackdropswitchesto', 'event_whengreaterthan',
  'control_start_as_clone', 'procedures_definition',
  // events
  'event_broadcast', 'event_broadcastandwait',
  // control
  'control_wait', 'control_repeat', 'control_forever', 'control_if', 'control_if_else', 'control_wait_until',
  'control_repeat_until', 'control_while', 'control_stop', 'control_create_clone_of', 'control_delete_this_clone',
  // motion
  'motion_movesteps', 'motion_turnright', 'motion_turnleft', 'motion_goto', 'motion_gotoxy', 'motion_glideto',
  'motion_glidesecstoxy', 'motion_pointindirection', 'motion_pointtowards', 'motion_changexby', 'motion_setx',
  'motion_changeyby', 'motion_sety', 'motion_ifonedgebounce', 'motion_setrotationstyle', 'motion_xposition',
  'motion_yposition', 'motion_direction',
  // looks
  'looks_say', 'looks_sayforsecs', 'looks_think', 'looks_thinkforsecs', 'looks_switchcostumeto', 'looks_nextcostume',
  'looks_switchbackdropto', 'looks_switchbackdroptoandwait', 'looks_nextbackdrop', 'looks_changesizeby', 'looks_setsizeto',
  'looks_changeeffectby', 'looks_seteffectto', 'looks_cleargraphiceffects', 'looks_show', 'looks_hide',
  'looks_gotofrontback', 'looks_goforwardbackwardlayers', 'looks_costumenumbername', 'looks_backdropnumbername',
  'looks_size',
  // sound
  'sound_play', 'sound_playuntildone', 'sound_stopallsounds', 'sound_changevolumeby', 'sound_setvolumeto', 'sound_volume',
  // sensing
  'sensing_touchingobject', 'sensing_touchingcolor', 'sensing_coloristouchingcolor', 'sensing_distanceto',
  'sensing_askandwait', 'sensing_answer', 'sensing_keypressed', 'sensing_mousedown', 'sensing_mousex',
  'sensing_mousey', 'sensing_timer', 'sensing_resettimer', 'sensing_dayssince2000', 'sensing_current',
  'sensing_loudness', 'sensing_username', 'sensing_of', 'sensing_setdragmode',
  // operators
  'operator_add', 'operator_subtract', 'operator_multiply', 'operator_divide', 'operator_random', 'operator_gt',
  'operator_lt', 'operator_equals', 'operator_and', 'operator_or', 'operator_not', 'operator_join',
  'operator_letter_of', 'operator_length', 'operator_contains', 'operator_mod', 'operator_round', 'operator_mathop',
  // data
  'data_variable', 'data_setvariableto', 'data_changevariableby', 'data_showvariable', 'data_hidevariable',
  'data_listcontents', 'data_addtolist', 'data_deleteoflist', 'data_deletealloflist', 'data_insertatlist',
  'data_replaceitemoflist', 'data_itemoflist', 'data_itemnumoflist', 'data_lengthoflist', 'data_listcontainsitem',
  'data_showlist', 'data_hidelist',
  // custom blocks
  'procedures_call', 'argument_reporter_string_number', 'argument_reporter_boolean',
  // pen basics
  'pen_clear', 'pen_stamp', 'pen_penDown', 'pen_penUp',
])

const HAT_OPCODES = new Set([
  'event_whenflagclicked', 'event_whenkeypressed', 'event_whenthisspriteclicked', 'event_whenstageclicked',
  'event_whenbroadcastreceived', 'event_whenbackdropswitchesto', 'event_whengreaterthan',
  'control_start_as_clone', 'procedures_definition',
])

function looksLikeHat(opcode: string): boolean {
  if (HAT_OPCODES.has(opcode)) return true
  const [, rest = ''] = opcode.split(/_(.+)/)
  return /^when/i.test(rest)
}

/** "looks_switchcostumeto" → "looks: switchcostumeto" — names the block for a teacher. */
function friendlyOpcode(opcode: string): string {
  const i = opcode.indexOf('_')
  return i > 0 ? `${opcode.slice(0, i)}: ${opcode.slice(i + 1)}` : opcode
}

// ── Translation context ──────────────────────────────────────────────────────

interface VarInfo { py: string; scope: 'stage' | 'sprite'; isList: boolean }

class Ctx {
  diagnostics: Diagnostic[] = []
  visited = new Set<string>()
  assigned = new Set<string>()
  loopDepth = 0
  blockBudget = MAX_BLOCKS
  constructor(
    readonly target: SbTarget,
    readonly stage: SbTarget | null,
    readonly vars: Map<string, VarInfo>,
    readonly varsByName: Map<string, VarInfo>,
    readonly procNames: Map<string, string>,
    readonly argNames: Map<string, string>,
  ) {}

  block(id: string): SbBlock | undefined {
    return this.target.blocks.get(id)
  }
  diag(b: { id: string; opcode: string }, kind: Diagnostic['kind'], message: string) {
    this.diagnostics.push({ blockId: b.id, opcode: b.opcode, kind, message })
  }
}

// ── Inputs ───────────────────────────────────────────────────────────────────

type Slot = { kind: 'empty' } | { kind: 'prim'; prim: SbPrimitive } | { kind: 'block'; block: SbBlock } | { kind: 'missing'; id: string }

function slot(ctx: Ctx, b: SbBlock, name: string): Slot {
  const inp = b.inputs[name]
  if (!inp) return { kind: 'empty' }
  const s = inp.block ?? inp.shadow
  if (s === null) return { kind: 'empty' }
  if (typeof s === 'object') return { kind: 'prim', prim: s }
  const blk = ctx.block(s)
  if (!blk) return { kind: 'missing', id: s }
  return { kind: 'block', block: blk }
}

/** The literal text of a menu/shadow slot, or null when a reporter sits in it. */
function menuText(ctx: Ctx, b: SbBlock, name: string): string | null {
  const s = slot(ctx, b, name)
  if (s.kind === 'prim') return primText(s.prim)
  if (s.kind === 'block' && s.block.shadow) {
    const f = Object.values(s.block.fields)[0]
    return f ? f.value : ''
  }
  return null
}

function primText(p: SbPrimitive): string {
  return p.kind === 'broadcast' || p.kind === 'variable' || p.kind === 'list' ? p.name : p.value
}

type Mode = 'number' | 'text' | 'auto'

const CANONICAL_NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?$/

/** Literal text → Python, by slot kind. 'auto' (comparisons, set variable) shows numbers as numbers. */
function literal(text: string, mode: Mode, ids?: string[]): Expr {
  if (mode === 'number') return numberLiteral(text)
  if (mode === 'auto' && CANONICAL_NUMBER.test(text.trim()) && text.trim() === text) return numberLiteral(text)
  return atom(pyString(text), ids)
}

function primExpr(ctx: Ctx, p: SbPrimitive, mode: Mode, owner: SbBlock): Expr {
  switch (p.kind) {
    case 'number': return literal(p.value, mode === 'text' ? 'auto' : mode)
    case 'text': return literal(p.value, mode)
    case 'color': return atom(pyString(p.value))
    case 'broadcast': return atom(pyString(p.name))
    case 'variable':
    case 'list': return varExpr(ctx, p.id, p.name, p.kind === 'list', owner)
  }
}

function input(ctx: Ctx, b: SbBlock, name: string, mode: Mode | boolean, depth: number, what = 'slot'): Expr {
  const m: Mode = mode === true ? 'number' : mode === false ? 'text' : mode
  const s = slot(ctx, b, name)
  if (s.kind === 'empty') {
    ctx.diag(b, 'incomplete', `The ${what} in this block is empty.`)
    return ELLIPSIS
  }
  if (s.kind === 'missing') {
    ctx.diag(b, 'broken', `This block points at a missing block (${s.id}).`)
    return ELLIPSIS
  }
  if (s.kind === 'prim') return primExpr(ctx, s.prim, m, b)
  const blk = s.block
  if (blk.shadow) {
    const f = blk.fields.NUM ?? blk.fields.TEXT ?? blk.fields.COLOUR ?? Object.values(blk.fields)[0]
    const text = f ? f.value : ''
    if (blk.opcode.startsWith('math_')) return literal(text, m === 'text' ? 'auto' : 'number', [blk.id])
    if (blk.opcode === 'text') return literal(text, m, [blk.id])
    return atom(pyString(text), [blk.id])
  }
  return reporter(ctx, blk, depth + 1)
}

/** Boolean slot: empty means false in Scratch, but we show it as incomplete. */
function condition(ctx: Ctx, b: SbBlock, name: string, depth: number): Expr {
  const s = slot(ctx, b, name)
  if (s.kind === 'empty') {
    ctx.diag(b, 'incomplete', 'Put a condition block in the empty hexagon.')
    return ELLIPSIS
  }
  return input(ctx, b, name, false, depth, 'condition')
}

/**
 * The `while` header for "wait until" / "repeat until": `while not <cond>:`,
 * except that "until not X" reads as `while X:` instead of `while not not X:`.
 */
function untilHeader(ctx: Ctx, b: SbBlock, d: number): string {
  const s = slot(ctx, b, 'CONDITION')
  if (s.kind === 'block' && s.block.opcode === 'operator_not' && slot(ctx, s.block, 'OPERAND').kind === 'block') {
    return `while ${condition(ctx, s.block, 'OPERAND', d + 1).code}:`
  }
  const c = condition(ctx, b, 'CONDITION', d)
  return `while not ${wrap(c, P.NOT)}:`
}

function varExpr(ctx: Ctx, id: string | null, name: string, isList: boolean, owner: { id: string; opcode: string }): Expr {
  const info = (id ? ctx.vars.get(id) : undefined) ?? ctx.varsByName.get(`${isList ? 'L' : 'V'}:${name}`)
  if (!info) {
    ctx.diag(owner, 'broken', `The variable "${name}" no longer exists.`)
    return atom(toPythonName(name, isList ? 'items' : 'value'))
  }
  return atom(info.py)
}

function fieldVar(ctx: Ctx, b: SbBlock, field: string, isList: boolean): { expr: Expr; info?: VarInfo } {
  const f = b.fields[field]
  if (!f) {
    ctx.diag(b, 'broken', 'This block has lost its variable.')
    return { expr: atom(isList ? 'items' : 'value') }
  }
  const info = (f.id ? ctx.vars.get(f.id) : undefined) ?? ctx.varsByName.get(`${isList ? 'L' : 'V'}:${f.value}`)
  if (!info) ctx.diag(b, 'broken', `The variable "${f.value}" no longer exists.`)
  return { expr: atom(info?.py ?? toPythonName(f.value, isList ? 'items' : 'value')), info }
}

function objectName(value: string, special: Record<string, string>): string {
  return special[value] ?? pyString(value)
}

function binary(ctx: Ctx, b: SbBlock, op: string, prec: number, depth: number, aName = 'NUM1', bName = 'NUM2', mode: Mode = 'number'): Expr {
  const l = input(ctx, b, aName, mode, depth)
  const r = input(ctx, b, bName, mode, depth)
  return { code: `${wrap(l, prec)} ${op} ${wrap(r, prec + 1)}`, prec }
}

function isIntegerLiteral(e: Expr): boolean {
  return /^-?\d+$/.test(e.code)
}

function reporter(ctx: Ctx, b: SbBlock, depth: number): Expr {
  if (depth > MAX_DEPTH) {
    ctx.diag(b, 'broken', 'These blocks are nested too deeply to show.')
    return ELLIPSIS
  }
  if (ctx.visited.has(b.id)) {
    ctx.diag(b, 'broken', 'This block is connected to itself.')
    return ELLIPSIS
  }
  if (--ctx.blockBudget < 0) return ELLIPSIS
  ctx.visited.add(b.id)
  try {
    return reporterInner(ctx, b, depth)
  } finally {
    ctx.visited.delete(b.id)
  }
}

function reporterInner(ctx: Ctx, b: SbBlock, d: number): Expr {
  const num = (n: string) => input(ctx, b, n, true, d)
  const txt = (n: string) => input(ctx, b, n, false, d)
  switch (b.opcode) {
    case 'data_variable':
      return b.primitive && b.primitive.kind === 'variable'
        ? varExpr(ctx, b.primitive.id, b.primitive.name, false, b)
        : fieldVar(ctx, b, 'VARIABLE', false).expr
    case 'data_listcontents':
      return b.primitive && b.primitive.kind === 'list'
        ? varExpr(ctx, b.primitive.id, b.primitive.name, true, b)
        : fieldVar(ctx, b, 'LIST', true).expr
    case 'motion_xposition': return atom('sprite.x')
    case 'motion_yposition': return atom('sprite.y')
    case 'motion_direction': return atom('sprite.direction')
    case 'looks_size': return atom('sprite.size')
    case 'sound_volume': return atom('sprite.volume')
    case 'looks_costumenumbername':
      return atom((b.fields.NUMBER_NAME?.value ?? 'number') === 'name' ? 'sprite.costume_name' : 'sprite.costume_number')
    case 'looks_backdropnumbername':
      return atom((b.fields.NUMBER_NAME?.value ?? 'number') === 'name' ? 'stage.backdrop_name' : 'stage.backdrop_number')
    case 'operator_add': return binary(ctx, b, '+', P.ADD, d)
    case 'operator_subtract': return binary(ctx, b, '-', P.ADD, d)
    case 'operator_multiply': return binary(ctx, b, '*', P.MUL, d)
    case 'operator_divide': return binary(ctx, b, '/', P.MUL, d)
    case 'operator_mod': return binary(ctx, b, '%', P.MUL, d)
    case 'operator_gt': return binary(ctx, b, '>', P.CMP, d, 'OPERAND1', 'OPERAND2', 'auto')
    case 'operator_lt': return binary(ctx, b, '<', P.CMP, d, 'OPERAND1', 'OPERAND2', 'auto')
    case 'operator_equals': return binary(ctx, b, '==', P.CMP, d, 'OPERAND1', 'OPERAND2', 'auto')
    case 'operator_and': {
      const l = condition(ctx, b, 'OPERAND1', d), r = condition(ctx, b, 'OPERAND2', d)
      return { code: `${wrap(l, P.AND)} and ${wrap(r, P.AND + 1)}`, prec: P.AND }
    }
    case 'operator_or': {
      const l = condition(ctx, b, 'OPERAND1', d), r = condition(ctx, b, 'OPERAND2', d)
      return { code: `${wrap(l, P.OR)} or ${wrap(r, P.OR + 1)}`, prec: P.OR }
    }
    case 'operator_not': {
      const x = condition(ctx, b, 'OPERAND', d)
      return { code: `not ${wrap(x, P.NOT)}`, prec: P.NOT }
    }
    case 'operator_random': {
      const lo = num('FROM'), hi = num('TO')
      // Scratch picks a whole number when both ends are whole numbers.
      const fn = isIntegerLiteral(lo) && isIntegerLiteral(hi) ? 'random_int' : 'pick_random'
      return atom(`${fn}(${lo.code}, ${hi.code})`)
    }
    case 'operator_join': return atom(`join(${txt('STRING1').code}, ${txt('STRING2').code})`)
    case 'operator_letter_of': return atom(`letter(${num('LETTER').code}, ${txt('STRING').code})`)
    case 'operator_length': return atom(`length(${txt('STRING').code})`)
    case 'operator_contains': return atom(`contains(${txt('STRING1').code}, ${txt('STRING2').code})`)
    case 'operator_round': return atom(`scratch_round(${num('NUM').code})`)
    case 'operator_mathop': {
      const op = (b.fields.OPERATOR?.value ?? 'abs').toLowerCase()
      const x = num('NUM').code
      const map: Record<string, string> = {
        abs: `abs(${x})`, floor: `math.floor(${x})`, ceiling: `math.ceil(${x})`, sqrt: `math.sqrt(${x})`,
        sin: `math.sin_degrees(${x})`, cos: `math.cos_degrees(${x})`, tan: `math.tan_degrees(${x})`,
        asin: `math.asin_degrees(${x})`, acos: `math.acos_degrees(${x})`, atan: `math.atan_degrees(${x})`,
        ln: `math.log(${x})`, log: `math.log10(${x})`, 'e ^': `math.exp(${x})`, '10 ^': `math.pow(10, ${x})`,
      }
      return atom(map[op] ?? `math.${toPythonName(op)}(${x})`)
    }
    case 'sensing_touchingobject': {
      const m = menuText(ctx, b, 'TOUCHINGOBJECTMENU')
      if (m === '_mouse_') return atom('sprite.touching_mouse()')
      if (m === '_edge_') return atom('sprite.touching_edge()')
      return atom(`sprite.touching(${m === null ? txt('TOUCHINGOBJECTMENU').code : pyString(m)})`)
    }
    case 'sensing_touchingcolor': return atom(`sprite.touching_color(${txt('COLOR').code})`)
    case 'sensing_coloristouchingcolor': return atom(`sprite.color_touching_color(${txt('COLOR').code}, ${txt('COLOR2').code})`)
    case 'sensing_distanceto': {
      const m = menuText(ctx, b, 'DISTANCETOMENU')
      return atom(`sprite.distance_to(${m === '_mouse_' ? '"mouse-pointer"' : m === null ? txt('DISTANCETOMENU').code : pyString(m)})`)
    }
    case 'sensing_keypressed': {
      const m = menuText(ctx, b, 'KEY_OPTION')
      return atom(`key_pressed(${m === null ? txt('KEY_OPTION').code : pyString(KEY_LABEL[m] ?? m)})`)
    }
    case 'sensing_mousedown': return atom('mouse_down()')
    case 'sensing_mousex': return atom('mouse_x()')
    case 'sensing_mousey': return atom('mouse_y()')
    case 'sensing_timer': return atom('timer()')
    case 'sensing_answer': return atom('answer()')
    case 'sensing_loudness': return atom('loudness()')
    case 'sensing_username': return atom('username()')
    case 'sensing_dayssince2000': return atom('days_since_2000()')
    case 'sensing_current': return atom(`current(${pyString((b.fields.CURRENTMENU?.value ?? 'year').toLowerCase())})`)
    case 'sensing_of': {
      const prop = b.fields.PROPERTY?.value ?? ''
      const obj = menuText(ctx, b, 'OBJECT')
      return atom(`property_of(${pyString(prop)}, ${obj === null ? txt('OBJECT').code : pyString(obj === '_stage_' ? 'Stage' : obj)})`)
    }
    case 'data_itemoflist': return atom(`item(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${num('INDEX').code})`)
    case 'data_itemnumoflist': return atom(`item_number(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${txt('ITEM').code})`)
    case 'data_lengthoflist': return atom(`len(${fieldVar(ctx, b, 'LIST', true).expr.code})`)
    case 'data_listcontainsitem': return atom(`contains(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${txt('ITEM').code})`)
    case 'argument_reporter_string_number':
    case 'argument_reporter_boolean': {
      const name = b.fields.VALUE?.value ?? ''
      return atom(ctx.argNames.get(name) ?? toPythonName(name, 'arg'))
    }
    default:
      ctx.diag(b, 'unsupported', `Python view can't show the ${friendlyOpcode(b.opcode)} block yet.`)
      return atom(`scratch_reporter(${pyString(b.opcode)})`)
  }
}

// ── Statements ───────────────────────────────────────────────────────────────

const IND = '    '

function line(indent: number, text: string, ids: string[], note?: string): PyLine {
  return note ? { text: IND.repeat(indent) + text, blockIds: ids, note } : { text: IND.repeat(indent) + text, blockIds: ids }
}

function stack(ctx: Ctx, firstId: string | null, indent: number, depth: number, owner: SbBlock | null): PyLine[] {
  const out: PyLine[] = []
  let id = firstId
  const seen = new Set<string>()
  while (id) {
    if (seen.has(id) || ctx.visited.has(id)) {
      if (owner) ctx.diag(owner, 'broken', 'These blocks loop back on themselves.')
      out.push(line(indent, '...  # these blocks loop back on themselves', [id], 'broken'))
      break
    }
    const b = ctx.block(id)
    if (!b) {
      if (owner) ctx.diag(owner, 'broken', `A block in this stack is missing (${id}).`)
      out.push(line(indent, '...  # a block here is missing', [id], 'broken'))
      break
    }
    if (--ctx.blockBudget < 0) {
      out.push(line(indent, '...  # too many blocks to show', [id], 'broken'))
      break
    }
    seen.add(id)
    ctx.visited.add(id)
    out.push(...statement(ctx, b, indent, depth))
    ctx.visited.delete(id)
    id = b.next
  }
  return out
}

function body(ctx: Ctx, b: SbBlock, name: string, indent: number, depth: number): PyLine[] {
  if (depth > MAX_DEPTH) {
    ctx.diag(b, 'broken', 'These blocks are nested too deeply to show.')
    return [line(indent, '...  # nested too deeply to show', [b.id], 'broken')]
  }
  const s = slot(ctx, b, name)
  if (s.kind === 'missing') {
    ctx.diag(b, 'broken', `A block inside is missing (${s.id}).`)
    return [line(indent, 'pass  # a block here is missing', [b.id], 'broken')]
  }
  const first = s.kind === 'block' ? s.block.id : null
  const lines = first ? stack(ctx, first, indent, depth + 1, b) : []
  return lines.length ? lines : [line(indent, 'pass', [b.id])]
}

function loopVar(ctx: Ctx): string {
  const n = ctx.loopDepth
  return n === 0 ? 'count' : `count_${n + 1}`
}

function statement(ctx: Ctx, b: SbBlock, ind: number, d: number): PyLine[] {
  const ids = [b.id]
  const L = (text: string, note?: string) => [line(ind, text, ids, note)]
  const num = (n: string) => input(ctx, b, n, true, d)
  const txt = (n: string) => input(ctx, b, n, false, d)
  const menuOr = (n: string, special: Record<string, string> = {}) => {
    const m = menuText(ctx, b, n)
    return m === null ? txt(n).code : objectName(m, special)
  }

  switch (b.opcode) {
    // events
    case 'event_broadcast':
    case 'event_broadcastandwait': {
      const fn = b.opcode === 'event_broadcast' ? 'broadcast' : 'broadcast_and_wait'
      return L(`${fn}(${menuOr('BROADCAST_INPUT')})`)
    }
    // control
    case 'control_wait': return L(`wait(${num('DURATION').code})`)
    case 'control_repeat': {
      const times = num('TIMES')
      const v = loopVar(ctx)
      const range = isIntegerLiteral(times) ? times.code : `scratch_round(${times.code})`
      ctx.loopDepth++
      const inner = body(ctx, b, 'SUBSTACK', ind + 1, d)
      ctx.loopDepth--
      return [line(ind, `for ${v} in range(${range}):`, ids), ...inner]
    }
    case 'control_forever':
      return [line(ind, 'while True:', ids), ...body(ctx, b, 'SUBSTACK', ind + 1, d)]
    case 'control_if':
      return [line(ind, `if ${condition(ctx, b, 'CONDITION', d).code}:`, ids), ...body(ctx, b, 'SUBSTACK', ind + 1, d)]
    case 'control_if_else':
      return [
        line(ind, `if ${condition(ctx, b, 'CONDITION', d).code}:`, ids),
        ...body(ctx, b, 'SUBSTACK', ind + 1, d),
        line(ind, 'else:', ids),
        ...body(ctx, b, 'SUBSTACK2', ind + 1, d),
      ]
    case 'control_wait_until':
      return [line(ind, untilHeader(ctx, b, d), ids), line(ind + 1, 'wait_a_frame()', ids)]
    case 'control_repeat_until': {
      return [line(ind, untilHeader(ctx, b, d), ids), ...body(ctx, b, 'SUBSTACK', ind + 1, d)]
    }
    case 'control_while':
      return [line(ind, `while ${condition(ctx, b, 'CONDITION', d).code}:`, ids), ...body(ctx, b, 'SUBSTACK', ind + 1, d)]
    case 'control_stop': {
      const opt = b.fields.STOP_OPTION?.value ?? 'all'
      if (opt === 'all') return L('stop_all()')
      if (opt === 'this script') return L('return')
      return L('stop_other_scripts()')
    }
    case 'control_create_clone_of': {
      const m = menuText(ctx, b, 'CLONE_OPTION')
      if (m === '_myself_') return L('sprite.create_clone()')
      return L(`create_clone_of(${m === null ? txt('CLONE_OPTION').code : pyString(m)})`)
    }
    case 'control_delete_this_clone': return L('sprite.delete_this_clone()')
    // motion
    case 'motion_movesteps': return L(`sprite.move(${num('STEPS').code})`)
    case 'motion_turnright': return L(`sprite.turn_right(${num('DEGREES').code})`)
    case 'motion_turnleft': return L(`sprite.turn_left(${num('DEGREES').code})`)
    case 'motion_goto': {
      const m = menuText(ctx, b, 'TO')
      if (m === '_random_') return L('sprite.go_to_random_position()')
      if (m === '_mouse_') return L('sprite.go_to_mouse_pointer()')
      return L(`sprite.go_to_sprite(${m === null ? txt('TO').code : pyString(m)})`)
    }
    case 'motion_gotoxy': return L(`sprite.go_to(${num('X').code}, ${num('Y').code})`)
    case 'motion_glidesecstoxy': return L(`sprite.glide(${num('SECS').code}, ${num('X').code}, ${num('Y').code})`)
    case 'motion_glideto': {
      const m = menuText(ctx, b, 'TO')
      const where = m === '_random_' ? '"random position"' : m === '_mouse_' ? '"mouse-pointer"' : m === null ? txt('TO').code : pyString(m)
      return L(`sprite.glide_to(${num('SECS').code}, ${where})`)
    }
    case 'motion_pointindirection': return L(`sprite.point_in_direction(${num('DIRECTION').code})`)
    case 'motion_pointtowards': {
      const m = menuText(ctx, b, 'TOWARDS')
      return L(`sprite.point_towards(${m === '_mouse_' ? '"mouse-pointer"' : m === null ? txt('TOWARDS').code : pyString(m)})`)
    }
    case 'motion_changexby': return L(`sprite.change_x(${num('DX').code})`)
    case 'motion_setx': return L(`sprite.set_x(${num('X').code})`)
    case 'motion_changeyby': return L(`sprite.change_y(${num('DY').code})`)
    case 'motion_sety': return L(`sprite.set_y(${num('Y').code})`)
    case 'motion_ifonedgebounce': return L('sprite.bounce_if_on_edge()')
    case 'motion_setrotationstyle': return L(`sprite.set_rotation_style(${pyString(b.fields.STYLE?.value ?? 'all around')})`)
    // looks
    case 'looks_say': return L(`sprite.say(${txt('MESSAGE').code})`)
    case 'looks_sayforsecs': return L(`sprite.say(${txt('MESSAGE').code}, ${num('SECS').code})`)
    case 'looks_think': return L(`sprite.think(${txt('MESSAGE').code})`)
    case 'looks_thinkforsecs': return L(`sprite.think(${txt('MESSAGE').code}, ${num('SECS').code})`)
    case 'looks_switchcostumeto': return L(`sprite.switch_costume(${menuOr('COSTUME')})`)
    case 'looks_nextcostume': return L('sprite.next_costume()')
    case 'looks_switchbackdropto': return L(`stage.switch_backdrop(${menuOr('BACKDROP')})`)
    case 'looks_switchbackdroptoandwait': return L(`stage.switch_backdrop_and_wait(${menuOr('BACKDROP')})`)
    case 'looks_nextbackdrop': return L('stage.next_backdrop()')
    case 'looks_changesizeby': return L(`sprite.change_size(${num('CHANGE').code})`)
    case 'looks_setsizeto': return L(`sprite.set_size(${num('SIZE').code})`)
    case 'looks_changeeffectby':
      return L(`sprite.change_effect(${pyString((b.fields.EFFECT?.value ?? 'color').toLowerCase())}, ${num('CHANGE').code})`)
    case 'looks_seteffectto':
      return L(`sprite.set_effect(${pyString((b.fields.EFFECT?.value ?? 'color').toLowerCase())}, ${num('VALUE').code})`)
    case 'looks_cleargraphiceffects': return L('sprite.clear_effects()')
    case 'looks_show': return L('sprite.show()')
    case 'looks_hide': return L('sprite.hide()')
    case 'looks_gotofrontback':
      return L((b.fields.FRONT_BACK?.value ?? 'front') === 'back' ? 'sprite.go_to_back()' : 'sprite.go_to_front()')
    case 'looks_goforwardbackwardlayers': {
      const dir = (b.fields.FORWARD_BACKWARD?.value ?? 'forward') === 'backward' ? 'backward' : 'forward'
      return L(`sprite.go_${dir}(${num('NUM').code})`)
    }
    // sound
    case 'sound_play': return L(`sprite.start_sound(${menuOr('SOUND_MENU')})`)
    case 'sound_playuntildone': return L(`sprite.play_sound_until_done(${menuOr('SOUND_MENU')})`)
    case 'sound_stopallsounds': return L('stop_all_sounds()')
    case 'sound_changevolumeby': return L(`sprite.change_volume(${num('VOLUME').code})`)
    case 'sound_setvolumeto': return L(`sprite.set_volume(${num('VOLUME').code})`)
    // sensing
    case 'sensing_askandwait': return L(`ask(${txt('QUESTION').code})`)
    case 'sensing_resettimer': return L('reset_timer()')
    case 'sensing_setdragmode': return L(`sprite.set_draggable(${(b.fields.DRAG_MODE?.value ?? '') === 'draggable' ? 'True' : 'False'})`)
    // data
    case 'data_setvariableto':
    case 'data_changevariableby': {
      const { expr, info } = fieldVar(ctx, b, 'VARIABLE', false)
      if (info) ctx.assigned.add(info.py)
      else ctx.assigned.add(expr.code)
      return b.opcode === 'data_setvariableto'
        ? L(`${expr.code} = ${input(ctx, b, 'VALUE', 'auto', d).code}`)
        : L(`${expr.code} += ${num('VALUE').code}`)
    }
    case 'data_showvariable':
    case 'data_hidevariable':
      return L(`${b.opcode === 'data_showvariable' ? 'show_variable' : 'hide_variable'}(${pyString(b.fields.VARIABLE?.value ?? '')})`)
    case 'data_showlist':
    case 'data_hidelist':
      return L(`${b.opcode === 'data_showlist' ? 'show_list' : 'hide_list'}(${pyString(b.fields.LIST?.value ?? '')})`)
    case 'data_addtolist': return L(`${fieldVar(ctx, b, 'LIST', true).expr.code}.append(${txt('ITEM').code})`)
    case 'data_deleteoflist': return L(`delete_item(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${txt('INDEX').code})`)
    case 'data_deletealloflist': return L(`${fieldVar(ctx, b, 'LIST', true).expr.code}.clear()`)
    case 'data_insertatlist':
      return L(`insert_item(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${txt('INDEX').code}, ${txt('ITEM').code})`)
    case 'data_replaceitemoflist':
      return L(`replace_item(${fieldVar(ctx, b, 'LIST', true).expr.code}, ${txt('INDEX').code}, ${txt('ITEM').code})`)
    // custom blocks
    case 'procedures_call': {
      const proccode = String(b.mutation?.proccode ?? '')
      const name = ctx.procNames.get(proccode) ?? toPythonName(proccode.replace(/%[snb]/g, ' '), 'my_block')
      let argIds: string[] = []
      try { argIds = JSON.parse(String(b.mutation?.argumentids ?? '[]')) } catch { argIds = [] }
      const args = argIds.map(aid => b.inputs[aid] ? input(ctx, b, aid, false, d).code : '...')
      return L(`${name}(${args.join(', ')})`)
    }
    // pen
    case 'pen_clear': return L('pen.clear()')
    case 'pen_stamp': return L('pen.stamp()')
    case 'pen_penDown': return L('pen.down()')
    case 'pen_penUp': return L('pen.up()')
    default: {
      if (HAT_OPCODES.has(b.opcode)) {
        ctx.diag(b, 'broken', 'A hat block is stuck in the middle of a stack.')
        return L(`scratch_block(${pyString(b.opcode)})  # a hat block in the middle of a stack`, 'broken')
      }
      const note = `Python view can't show the ${friendlyOpcode(b.opcode)} block yet.`
      ctx.diag(b, 'unsupported', note)
      if (b.inputs.SUBSTACK) {
        return [
          line(ind, `with scratch_block(${pyString(b.opcode)}):  # not shown in Python yet`, ids, 'unsupported'),
          ...body(ctx, b, 'SUBSTACK', ind + 1, d),
        ]
      }
      // Reporters dragged loose stay readable as an expression statement.
      if (!b.next && !b.parent && b.topLevel) return L(`${reporter(ctx, b, d).code}`)
      return L(`scratch_block(${pyString(b.opcode)})  # not shown in Python yet`, 'unsupported')
    }
  }
}

// ── Hats ─────────────────────────────────────────────────────────────────────

interface HatInfo { label: string; fn: string }

function hatInfo(ctx: Ctx, b: SbBlock): HatInfo {
  switch (b.opcode) {
    case 'event_whenflagclicked': return { label: 'When the green flag is clicked', fn: 'when_green_flag_clicked' }
    case 'event_whenthisspriteclicked': return { label: 'When this sprite is clicked', fn: 'when_this_sprite_clicked' }
    case 'event_whenstageclicked': return { label: 'When the stage is clicked', fn: 'when_stage_clicked' }
    case 'event_whenkeypressed': {
      const k = b.fields.KEY_OPTION?.value ?? 'space'
      return { label: `When the ${KEY_LABEL[k] ?? k} key is pressed`, fn: `when_${toPythonName(k, 'key')}_key_pressed`.replace(/__+/g, '_') }
    }
    case 'event_whenbroadcastreceived': {
      const m = b.fields.BROADCAST_OPTION?.value ?? 'message'
      return { label: `When I receive "${m}"`, fn: `when_i_receive_${toPythonName(m, 'message').replace(/_$/, '')}` }
    }
    case 'event_whenbackdropswitchesto': {
      const m = b.fields.BACKDROP?.value ?? 'backdrop'
      return { label: `When the backdrop switches to "${m}"`, fn: `when_backdrop_is_${toPythonName(m, 'backdrop').replace(/_$/, '')}` }
    }
    case 'event_whengreaterthan':
      return { label: `When ${(b.fields.WHENGREATERTHANMENU?.value ?? 'timer').toLowerCase()} > a value`, fn: 'when_greater_than' }
    case 'control_start_as_clone': return { label: 'When I start as a clone', fn: 'when_i_start_as_a_clone' }
    default:
      ctx.diag(b, 'unsupported', `Python view can't show the ${friendlyOpcode(b.opcode)} hat yet.`)
      return { label: `When … (${b.opcode})`, fn: 'when_something_happens' }
  }
}

// ── Target translation ───────────────────────────────────────────────────────

function buildVarTables(target: SbTarget, stage: SbTarget | null, names: NameTable) {
  const vars = new Map<string, VarInfo>()
  const varsByName = new Map<string, VarInfo>()
  const add = (v: SbVariable, scope: VarInfo['scope']) => {
    const info: VarInfo = { py: names.claim(toPythonName(v.name, v.isList ? 'items' : 'value')), scope, isList: v.isList }
    vars.set(v.id, info)
    const key = `${v.isList ? 'L' : 'V'}:${v.name}`
    // Sprite-local wins over a same-named global, as in Scratch.
    if (scope === 'sprite' || !varsByName.has(key)) varsByName.set(key, info)
  }
  const sorted = (t: SbTarget) => Array.from(t.variables.values()).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  if (stage && stage !== target) for (const v of sorted(stage)) add(v, 'stage')
  for (const v of sorted(target)) add(v, target.isStage ? 'stage' : 'sprite')
  return { vars, varsByName }
}

function topBlocks(target: SbTarget): SbBlock[] {
  return Array.from(target.blocks.values())
    .filter(b => b.topLevel && !b.shadow)
    .sort((a, b) => a.y - b.y || a.x - b.x || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}

export function listTargets(projectInput: SbProject | unknown): TargetSummary[] {
  const project = isProject(projectInput) ? projectInput : parseProject(projectInput)
  const out: TargetSummary[] = []
  if (project.stage) out.push({ name: 'Stage', isStage: true })
  for (const s of project.sprites) out.push({ name: s.name, isStage: false })
  return out
}

function isProject(x: unknown): x is SbProject {
  return !!x && typeof x === 'object' && 'sprites' in (x as object) && Array.isArray((x as SbProject).sprites)
}

/**
 * Translate one sprite (or the Stage) to Python.
 * @param projectInput a parsed SbProject, a project.json object, or its JSON string
 * @param targetName sprite name as shown in Scratch, or "Stage"
 */
export function translateTarget(projectInput: SbProject | unknown, targetName: string, opts: { isStage?: boolean } = {}): TargetTranslation {
  const project = isProject(projectInput) ? projectInput : parseProject(projectInput)
  const wantStage = opts.isStage ?? targetName === 'Stage'
  const target = wantStage ? project.stage : project.sprites.find(s => s.name === targetName) ?? null
  if (!target) {
    return { targetName, isStage: wantStage, found: false, scripts: [], diagnostics: [], pythonText: '', blockCount: 0 }
  }

  const names = new NameTable()
  RESERVED.forEach(r => names.claim(r))
  const { vars, varsByName } = buildVarTables(target, project.stage, names)

  // Custom block names and their parameters.
  const procNames = new Map<string, string>()
  const tops = topBlocks(target)
  for (const b of tops) {
    if (b.opcode !== 'procedures_definition') continue
    const protoId = b.inputs.custom_block?.block ?? b.inputs.custom_block?.shadow
    const proto = typeof protoId === 'string' ? target.blocks.get(protoId) : undefined
    const proccode = String(proto?.mutation?.proccode ?? '')
    if (proccode && !procNames.has(proccode)) {
      procNames.set(proccode, names.claim(toPythonName(proccode.replace(/%[snb]/g, ' '), 'my_block')))
    }
  }

  const scripts: PyScript[] = []
  const allDiagnostics: Diagnostic[] = []
  let looseCount = 0
  const hatScripts = tops.filter(b => looksLikeHat(b.opcode))
  const looseScripts = tops.filter(b => !looksLikeHat(b.opcode))

  for (const top of [...hatScripts, ...looseScripts]) {
    const argNames = new Map<string, string>()
    let header: PyLine[]
    let kind: PyScript['kind']
    let hatLabel: string
    let fnName: string
    let firstBody: string | null
    const ctx = new Ctx(target, project.stage, vars, varsByName, procNames, argNames)

    if (top.opcode === 'procedures_definition') {
      kind = 'procedure'
      const protoId = top.inputs.custom_block?.block ?? top.inputs.custom_block?.shadow
      const proto = typeof protoId === 'string' ? target.blocks.get(protoId) : undefined
      const proccode = String(proto?.mutation?.proccode ?? '')
      let argList: string[] = []
      try { argList = JSON.parse(String(proto?.mutation?.argumentnames ?? '[]')) } catch { argList = [] }
      const argTable = new NameTable()
      const params = argList.map(a => {
        const py = argTable.claim(toPythonName(String(a), 'arg'))
        argNames.set(String(a), py)
        return py
      })
      fnName = procNames.get(proccode) ?? names.claim('my_block')
      hatLabel = `Define "${proccode.replace(/%[snb]/g, '( )').trim() || 'my block'}"`
      header = [line(0, `def ${fnName}(${params.join(', ')}):`, [top.id])]
      firstBody = top.next
    } else if (looksLikeHat(top.opcode)) {
      kind = 'hat'
      const h = hatInfo(ctx, top)
      hatLabel = h.label
      fnName = names.claim(h.fn)
      header = [line(0, `def ${fnName}():`, [top.id])]
      firstBody = top.next
    } else {
      kind = 'loose'
      looseCount++
      hatLabel = 'Loose blocks'
      fnName = names.claim(looseCount === 1 ? 'loose_blocks' : `loose_blocks_${looseCount}`)
      header = [line(0, `def ${fnName}():`, [top.id])]
      firstBody = top.id
    }

    const bodyLines = firstBody ? stack(ctx, firstBody, 1, 0, top) : []
    if (bodyLines.length === 0) bodyLines.push(line(1, 'pass', [top.id]))
    const globals = Array.from(ctx.assigned).sort()
    const globalLine = globals.length ? [line(1, `global ${globals.join(', ')}`, [top.id])] : []

    const comment = kind === 'loose'
      ? '# Loose blocks: not under a hat block, so the green flag does not run them'
      : `# ${hatLabel}`
    const lines: PyLine[] = [line(0, comment, [top.id]), ...header, ...globalLine, ...bodyLines]
    const diagnostics = dedupe(ctx.diagnostics)
    allDiagnostics.push(...diagnostics)
    scripts.push({
      id: top.id,
      kind,
      hatLabel,
      functionName: fnName,
      lines,
      pythonText: lines.map(l => l.text).join('\n'),
      lineToBlockIds: lines.map(l => l.blockIds),
      diagnostics,
    })
  }

  const blockCount = Array.from(target.blocks.values()).filter(b => !b.shadow).length
  const headerLines = [`# ${target.isStage ? 'Stage' : `Sprite: ${target.name}`}`]
  if (hatScripts.filter(b => b.opcode !== 'procedures_definition').length > 1) {
    headerLines.push('# Scratch runs each "when" script at the same time as the others.')
  }
  const pythonText = scripts.length
    ? [headerLines.join('\n'), ...scripts.map(s => s.pythonText)].join('\n\n') + '\n'
    : ''

  return {
    targetName: target.name,
    isStage: target.isStage,
    found: true,
    scripts,
    diagnostics: allDiagnostics,
    pythonText,
    blockCount,
  }
}

function dedupe(ds: Diagnostic[]): Diagnostic[] {
  const seen = new Set<string>()
  return ds.filter(d => {
    const k = `${d.blockId}|${d.kind}|${d.message}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/** Every opcode in the project that has no Python view (for coverage tests). */
export function unsupportedOpcodes(projectInput: SbProject | unknown): string[] {
  const project = isProject(projectInput) ? projectInput : parseProject(projectInput)
  const out = new Set<string>()
  for (const t of [project.stage, ...project.sprites]) {
    if (!t) continue
    for (const b of Array.from(t.blocks.values())) {
      if (b.shadow || b.opcode.startsWith('primitive_')) continue
      if (b.opcode === 'procedures_prototype') continue
      if (!SUPPORTED_OPCODES.has(b.opcode)) out.add(b.opcode)
    }
  }
  return Array.from(out).sort()
}
