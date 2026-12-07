import { describe, it, expect } from 'vitest'
import { execFileSync } from 'node:child_process'
import { translateTarget, listTargets, unsupportedOpcodes, toPythonName, pyString } from '@/lib/coding/python/translate'

// ── tiny sb3 builder ─────────────────────────────────────────────────────────
type B = Record<string, unknown>
let n = 0
const id = (p = 'b') => `${p}${++n}`

function num(v: string | number) { return [1, [4, String(v)]] }
function text(v: string) { return [1, [10, v]] }

function sprite(name: string, blocks: Record<string, B>, extra: Partial<B> = {}) {
  return { isStage: false, name, variables: {}, lists: {}, broadcasts: {}, blocks, comments: {}, currentCostume: 0, costumes: [], sounds: [], layerOrder: 1, ...extra }
}
function stage(blocks: Record<string, B> = {}, extra: Partial<B> = {}) {
  return { isStage: true, name: 'Stage', variables: {}, lists: {}, broadcasts: {}, blocks, comments: {}, currentCostume: 0, costumes: [], sounds: [], layerOrder: 0, ...extra }
}
function project(...targets: unknown[]) { return { targets, meta: { semver: '3.0.0' } } }

/** Chain statement blocks under a hat; returns the blocks map. */
function script(hat: B | null, stmts: [string, B][], at = { x: 0, y: 0 }): Record<string, B> {
  const out: Record<string, B> = {}
  let prev: string | null = null
  const all: [string, B][] = hat ? [[id('hat'), hat], ...stmts] : stmts
  all.forEach(([bid, b], i) => {
    out[bid] = { next: null, parent: prev, inputs: {}, fields: {}, shadow: false, topLevel: i === 0, ...b, ...(i === 0 ? at : {}) }
    if (prev) (out[prev] as B).next = bid
    prev = bid
  })
  return out
}
const flag = { opcode: 'event_whenflagclicked' }

function py(projectJson: unknown, target: string) {
  return translateTarget(projectJson, target)
}

function assertParses(src: string) {
  try {
    execFileSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: src, stdio: ['pipe', 'pipe', 'pipe'] })
  } catch (e: any) {
    throw new Error(`Python did not parse:\n${src}\n${e.stderr?.toString() ?? e}`)
  }
}

let hasPython = true
try { execFileSync('python3', ['-c', 'pass']) } catch { hasPython = false }
const parses = (src: string) => { if (hasPython) assertParses(src) }

// ── the vertical slice ───────────────────────────────────────────────────────
describe('vertical slice: repeat + move', () => {
  const rep = id('rep'), mv = id('mv')
  const build = (steps: string) => project(stage(), sprite('Lantern', {
    ...script(flag, [[rep, { opcode: 'control_repeat', inputs: { TIMES: num(3), SUBSTACK: [2, mv] } }]]),
    [mv]: { opcode: 'motion_movesteps', next: null, parent: rep, inputs: { STEPS: num(steps) }, fields: {}, shadow: false, topLevel: false },
  }))

  it('renders the green-flag script as a labeled def with a for/range loop', () => {
    const t = py(build('10'), 'Lantern')
    expect(t.scripts).toHaveLength(1)
    expect(t.scripts[0].pythonText).toBe([
      '# When the green flag is clicked',
      'def when_green_flag_clicked():',
      '    for count in range(3):',
      '        sprite.move(10)',
    ].join('\n'))
    parses(t.pythonText)
  })

  it('changing 10 to 25 changes the last line to sprite.move(25)', () => {
    const lines = py(build('25'), 'Lantern').scripts[0].lines
    expect(lines[lines.length - 1].text.trim()).toBe('sprite.move(25)')
    expect(lines[lines.length - 1].blockIds).toEqual([mv])
  })
})

describe('literals and escaping', () => {
  it('escapes quotes, backslashes, newlines and keeps Unicode', () => {
    expect(pyString('He said "hi"\\\n')).toBe('"He said \\"hi\\"\\\\\\n"')
    const p = project(stage(), sprite('Chef', script(flag, [[id(), { opcode: 'looks_say', inputs: { MESSAGE: text('Olá "chef" 🍂\tdone') } }]])))
    const t = py(p, 'Chef')
    expect(t.pythonText).toContain('sprite.say("Olá \\"chef\\" 🍂\\tdone")')
    parses(t.pythonText)
  })

  it('renders empty, negative, decimal and non-numeric number slots safely', () => {
    const p = project(stage(), sprite('A', script(flag, [
      [id(), { opcode: 'motion_gotoxy', inputs: { X: num(''), Y: num('-130') } }],
      [id(), { opcode: 'control_wait', inputs: { DURATION: num('0.5') } }],
      [id(), { opcode: 'motion_changexby', inputs: { DX: num('abc') } }],
    ])))
    const t = py(p, 'A').pythonText
    expect(t).toContain('sprite.go_to(0, -130)')
    expect(t).toContain('wait(0.5)')
    expect(t).toContain('sprite.change_x(to_number("abc"))')
    parses(t)
  })
})

describe('variables', () => {
  const score = 'var-score', lives = 'var-lives'
  const proj = () => project(
    stage({}, { variables: { [score]: ['Score', 0] } }),
    sprite('Lantern', script(flag, [
      [id(), { opcode: 'data_setvariableto', fields: { VARIABLE: ['Score', score] }, inputs: { VALUE: text('0') } }],
      [id(), { opcode: 'data_changevariableby', fields: { VARIABLE: ['Score', score] }, inputs: { VALUE: num(1) } }],
      [id(), { opcode: 'data_setvariableto', fields: { VARIABLE: ['my lives', lives] }, inputs: { VALUE: text('three') } }],
    ]), { variables: { [lives]: ['my lives', 3] } }),
  )

  it('uses assignment, augmented assignment and a global line', () => {
    const t = py(proj(), 'Lantern').scripts[0].pythonText
    expect(t).toContain('    global my_lives, score')
    expect(t).toContain('    score = 0')
    expect(t).toContain('    score += 1')
    expect(t).toContain('    my_lives = "three"')
    parses(t)
  })

  it('resolves scope by id when a sprite variable and a global share a name', () => {
    const g = 'g1', l = 'l1'
    const p = project(
      stage({}, { variables: { [g]: ['score', 0] } }),
      sprite('S', script(flag, [
        [id(), { opcode: 'data_changevariableby', fields: { VARIABLE: ['score', g] }, inputs: { VALUE: num(1) } }],
        [id(), { opcode: 'data_changevariableby', fields: { VARIABLE: ['Score', l] }, inputs: { VALUE: num(2) } }],
      ]), { variables: { [l]: ['Score', 0] } }),
    )
    const t = py(p, 'S').pythonText
    expect(t).toContain('score += 1')
    expect(t).toContain('score_2 += 2')
    parses(t)
  })

  it('renames Python keywords, helper names, digits and symbols', () => {
    expect(toPythonName('if')).toBe('if_')
    expect(toPythonName('sprite')).toBe('sprite_')
    expect(toPythonName('3 lives')).toBe('v_3_lives')
    expect(toPythonName('café ☕ count')).toBe('café_count')
    expect(toPythonName('!!!')).toBe('value')
  })

  it('flags a deleted variable instead of guessing', () => {
    const p = project(stage(), sprite('S', script(flag, [
      [id(), { opcode: 'data_changevariableby', fields: { VARIABLE: ['Gone', 'nope'] }, inputs: { VALUE: num(1) } }],
    ])))
    const t = py(p, 'S')
    expect(t.diagnostics.some(d => d.kind === 'broken' && d.message.includes('Gone'))).toBe(true)
    parses(t.pythonText)
  })
})

describe('control flow', () => {
  it('nests reporters with correct precedence', () => {
    const add = id('add'), mul = id('mul'), xp = id('xp')
    const sub = id('sub')
    const blocks: Record<string, B> = {
      ...script(flag, [[id('set'), { opcode: 'motion_setx', inputs: { X: [3, sub, [4, '0']] } }]]),
      // (x position) - ((2 + 3) * 4)
      [sub]: { opcode: 'operator_subtract', parent: null, next: null, topLevel: false, shadow: false, fields: {}, inputs: { NUM1: [3, xp, [4, '']], NUM2: [3, mul, [4, '']] } },
      [mul]: { opcode: 'operator_multiply', parent: sub, next: null, topLevel: false, shadow: false, fields: {}, inputs: { NUM1: [3, add, [4, '']], NUM2: num(4) } },
      [add]: { opcode: 'operator_add', parent: mul, next: null, topLevel: false, shadow: false, fields: {}, inputs: { NUM1: num(2), NUM2: num(3) } },
      [xp]: { opcode: 'motion_xposition', parent: sub, next: null, topLevel: false, shadow: false, fields: {}, inputs: {} },
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S').pythonText
    expect(t).toContain('sprite.set_x(sprite.x - (2 + 3) * 4)')
    parses(t)
  })

  it('renders if/else with both branches, an empty branch as pass, and key/touching conditions', () => {
    const ife = id('ife'), cond = id('and'), key = id('key'), touch = id('touch'), menu = id('menu'), say = id('say')
    const blocks: Record<string, B> = {
      ...script({ opcode: 'event_whenkeypressed', fields: { KEY_OPTION: ['left arrow', null] } }, [
        [ife, { opcode: 'control_if_else', inputs: { CONDITION: [2, cond], SUBSTACK: [2, say] } }],
      ]),
      [cond]: { opcode: 'operator_and', parent: ife, next: null, topLevel: false, shadow: false, fields: {}, inputs: { OPERAND1: [2, key], OPERAND2: [2, touch] } },
      [key]: { opcode: 'sensing_keypressed', parent: cond, next: null, topLevel: false, shadow: false, fields: {}, inputs: { KEY_OPTION: [1, [10, 'space']] } },
      [touch]: { opcode: 'sensing_touchingobject', parent: cond, next: null, topLevel: false, shadow: false, fields: {}, inputs: { TOUCHINGOBJECTMENU: [1, menu] } },
      [menu]: { opcode: 'sensing_touchingobjectmenu', parent: touch, next: null, topLevel: false, shadow: true, inputs: {}, fields: { TOUCHINGOBJECTMENU: ['Snow Bin', null] } },
      [say]: { opcode: 'looks_sayforsecs', parent: ife, next: null, topLevel: false, shadow: false, fields: {}, inputs: { MESSAGE: text('Delivered!'), SECS: num(2) } },
    }
    const t = py(project(stage(), sprite('Parcel', blocks)), 'Parcel').pythonText
    expect(t).toContain('# When the left arrow key is pressed')
    expect(t).toContain('def when_left_arrow_key_pressed():')
    expect(t).toContain('    if key_pressed("space") and sprite.touching("Snow Bin"):')
    expect(t).toContain('        sprite.say("Delivered!", 2)')
    expect(t).toMatch(/    else:\n        pass/)
    parses(t)
  })

  it('marks an empty condition as incomplete but keeps parseable Python', () => {
    const t = py(project(stage(), sprite('S', script(flag, [[id(), { opcode: 'control_if', inputs: {} }]]))), 'S')
    expect(t.pythonText).toContain('    if ...:\n        pass')
    expect(t.diagnostics[0].kind).toBe('incomplete')
    parses(t.pythonText)
  })

  it('renders forever, wait until, repeat until and stop options', () => {
    const fv = id('fv'), wu = id('wu'), gt = id('gt'), yp = id('yp'), st = id('st')
    const blocks: Record<string, B> = {
      ...script(flag, [[fv, { opcode: 'control_forever', inputs: { SUBSTACK: [2, wu] } }]]),
      [wu]: { opcode: 'control_wait_until', parent: fv, next: st, topLevel: false, shadow: false, fields: {}, inputs: { CONDITION: [2, gt] } },
      [gt]: { opcode: 'operator_gt', parent: wu, next: null, topLevel: false, shadow: false, fields: {}, inputs: { OPERAND1: [3, yp, [10, '']], OPERAND2: [1, [10, '150']] } },
      [yp]: { opcode: 'motion_yposition', parent: gt, next: null, topLevel: false, shadow: false, fields: {}, inputs: {} },
      [st]: { opcode: 'control_stop', parent: wu, next: null, topLevel: false, shadow: false, inputs: {}, fields: { STOP_OPTION: ['this script', null] }, mutation: { hasnext: 'false' } },
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S').pythonText
    expect(t).toContain('    while True:\n        while not sprite.y > 150:\n            wait_a_frame()\n        return')
    parses(t)
  })

  it('reads "wait until not key pressed" as while key_pressed, not while not not', () => {
    const wu = id('wu'), nt = id('nt'), key = id('key')
    const blocks: Record<string, B> = {
      ...script(flag, [[wu, { opcode: 'control_wait_until', inputs: { CONDITION: [2, nt] } }]]),
      [nt]: { opcode: 'operator_not', parent: wu, next: null, topLevel: false, shadow: false, fields: {}, inputs: { OPERAND: [2, key] } },
      [key]: { opcode: 'sensing_keypressed', parent: nt, next: null, topLevel: false, shadow: false, fields: {}, inputs: { KEY_OPTION: [1, [10, 'left arrow']] } },
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S').pythonText
    expect(t).toContain('    while key_pressed("left arrow"):\n        wait_a_frame()')
    expect(t).not.toContain('not not')
    parses(t)
  })

  it('names nested repeat counters distinctly', () => {
    const r1 = id('r1'), r2 = id('r2'), mv = id('mv')
    const blocks: Record<string, B> = {
      ...script(flag, [[r1, { opcode: 'control_repeat', inputs: { TIMES: num(2), SUBSTACK: [2, r2] } }]]),
      [r2]: { opcode: 'control_repeat', parent: r1, next: null, topLevel: false, shadow: false, fields: {}, inputs: { TIMES: num(4.5), SUBSTACK: [2, mv] } },
      [mv]: { opcode: 'motion_turnright', parent: r2, next: null, topLevel: false, shadow: false, fields: {}, inputs: { DEGREES: num(90) } },
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S').pythonText
    expect(t).toContain('for count in range(2):')
    expect(t).toContain('for count_2 in range(scratch_round(4.5)):')
    parses(t)
  })
})

describe('scripts, hats and targets', () => {
  it('keeps several hats as separate defs with unique names, ordered top to bottom', () => {
    const blocks = {
      ...script(flag, [[id(), { opcode: 'looks_show' }]], { x: 0, y: 300 }),
      ...script(flag, [[id(), { opcode: 'looks_hide' }]], { x: 0, y: 10 }),
      ...script({ opcode: 'event_whenbroadcastreceived', fields: { BROADCAST_OPTION: ['blink red', 'm1'] } }, [
        [id(), { opcode: 'looks_switchcostumeto', inputs: { COSTUME: [1, [10, 'glow']] } }],
      ], { x: 0, y: 500 }),
    }
    const t = py(project(stage({}, { broadcasts: { m1: 'blink red' } }), sprite('Red Beacon', blocks)), 'Red Beacon')
    expect(t.scripts.map(s => s.functionName)).toEqual(['when_green_flag_clicked', 'when_green_flag_clicked_2', 'when_i_receive_blink_red'])
    expect(t.scripts[0].pythonText).toContain('sprite.hide()')
    expect(t.pythonText).toContain('# Scratch runs each "when" script at the same time as the others.')
    expect(t.pythonText).toContain('# When I receive "blink red"')
    parses(t.pythonText)
  })

  it('labels loose blocks so a child can see why the flag skipped them', () => {
    const blocks = {
      ...script(flag, [[id(), { opcode: 'looks_show' }]]),
      ...script(null, [[id('loose'), { opcode: 'motion_movesteps', inputs: { STEPS: num(10) } }]], { x: 0, y: 400 }),
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S')
    expect(t.scripts[1].kind).toBe('loose')
    expect(t.scripts[1].pythonText).toContain('# Loose blocks: not under a hat block, so the green flag does not run them')
    parses(t.pythonText)
  })

  it('handles clones and broadcasts', () => {
    const cr = id('cr'), cm = id('cm')
    const blocks: Record<string, B> = {
      ...script(flag, [
        [cr, { opcode: 'control_create_clone_of', inputs: { CLONE_OPTION: [1, cm] } }],
        [id(), { opcode: 'event_broadcast', inputs: { BROADCAST_INPUT: [1, [11, 'start', 'b1']] } }],
      ]),
      [cm]: { opcode: 'control_create_clone_of_menu', parent: cr, next: null, topLevel: false, shadow: true, inputs: {}, fields: { CLONE_OPTION: ['_myself_', null] } },
      ...script({ opcode: 'control_start_as_clone' }, [[id(), { opcode: 'control_delete_this_clone' }]], { x: 0, y: 300 }),
    }
    const t = py(project(stage(), sprite('Snow', blocks)), 'Snow').pythonText
    expect(t).toContain('sprite.create_clone()')
    expect(t).toContain('broadcast("start")')
    expect(t).toContain('def when_i_start_as_a_clone():\n    sprite.delete_this_clone()')
    parses(t)
  })

  it('excludes runtime clones from the target list and shows the Stage', () => {
    const p = project(stage(), sprite('A', {}), { ...sprite('A', {}), isOriginal: false })
    expect(listTargets(p)).toEqual([{ name: 'Stage', isStage: true }, { name: 'A', isStage: false }])
    expect(py(p, 'Stage').found).toBe(true)
    expect(py(p, 'Nope').found).toBe(false)
  })

  it('returns no scripts for a blank sprite (empty state)', () => {
    const t = py(project(stage(), sprite('Lantern', {})), 'Lantern')
    expect(t.scripts).toEqual([])
    expect(t.pythonText).toBe('')
  })
})

describe('unsupported and broken graphs', () => {
  it('keeps surrounding code and names the unsupported statement and reporter', () => {
    const say = id('say'), loud = id('loud')
    const blocks: Record<string, B> = {
      ...script(flag, [
        [id(), { opcode: 'looks_show' }],
        [id('ext'), { opcode: 'music_playDrumForBeats', inputs: { BEATS: num(0.25) } }],
        [say, { opcode: 'looks_say', inputs: { MESSAGE: [3, loud, [10, 'hi']] } }],
      ]),
      [loud]: { opcode: 'videoSensing_videoOn', parent: say, next: null, topLevel: false, shadow: false, fields: {}, inputs: {} },
    }
    const p = project(stage(), sprite('S', blocks))
    const t = py(p, 'S')
    expect(t.pythonText).toContain('sprite.show()')
    expect(t.pythonText).toContain('scratch_block("music_playDrumForBeats")  # not shown in Python yet')
    expect(t.pythonText).toContain('sprite.say(scratch_reporter("videoSensing_videoOn"))')
    expect(t.diagnostics.filter(d => d.kind === 'unsupported').map(d => d.opcode).sort()).toEqual(['music_playDrumForBeats', 'videoSensing_videoOn'])
    expect(unsupportedOpcodes(p)).toEqual(['music_playDrumForBeats', 'videoSensing_videoOn'])
    parses(t.pythonText)
  })

  it('survives cycles, missing blocks and malformed input', () => {
    const a = id('a'), b = id('b')
    const blocks: Record<string, B> = {
      [a]: { opcode: 'event_whenflagclicked', next: b, parent: null, topLevel: true, shadow: false, inputs: {}, fields: {}, x: 0, y: 0 },
      [b]: { opcode: 'looks_show', next: a, parent: a, topLevel: false, shadow: false, inputs: {}, fields: {} },
      ...script(flag, [[id(), { opcode: 'control_repeat', inputs: { TIMES: num(2), SUBSTACK: [2, 'ghost'] } }]], { x: 0, y: 200 }),
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S')
    expect(t.diagnostics.some(d => d.kind === 'broken')).toBe(true)
    parses(t.pythonText)
    expect(translateTarget('{not json', 'S').found).toBe(false)
    expect(translateTarget({ targets: 'nope' }, 'S').found).toBe(false)
    expect(translateTarget(null, 'S').found).toBe(false)
  })

  it('caps very deep nesting', () => {
    const blocks: Record<string, B> = { ...script(flag, []) }
    const hat = Object.keys(blocks)[0]
    let parent = hat
    for (let i = 0; i < 80; i++) {
      const r = `deep${i}`
      blocks[r] = { opcode: 'control_forever', parent, next: null, topLevel: false, shadow: false, fields: {}, inputs: {} }
      if (i === 0) (blocks[hat] as B).next = r
      else (blocks[parent] as B).inputs = { SUBSTACK: [2, r] }
      parent = r
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S')
    expect(t.diagnostics.some(d => d.message.includes('too deeply'))).toBe(true)
    parses(t.pythonText)
  })
})

describe('custom blocks', () => {
  it('renders a definition with parameters and a call', () => {
    const def = id('def'), proto = id('proto'), arg = id('arg'), mv = id('mv'), call = id('call')
    const blocks: Record<string, B> = {
      [def]: { opcode: 'procedures_definition', next: mv, parent: null, topLevel: true, shadow: false, fields: {}, inputs: { custom_block: [1, proto] }, x: 0, y: 200 },
      [proto]: { opcode: 'procedures_prototype', next: null, parent: def, topLevel: false, shadow: true, fields: {}, inputs: {}, mutation: { tagName: 'mutation', proccode: 'hop %s', argumentids: '["a1"]', argumentnames: '["height"]', argumentdefaults: '[""]', warp: 'false' } },
      [mv]: { opcode: 'motion_changeyby', next: null, parent: def, topLevel: false, shadow: false, fields: {}, inputs: { DY: [3, arg, [4, '10']] } },
      [arg]: { opcode: 'argument_reporter_string_number', next: null, parent: mv, topLevel: false, shadow: false, inputs: {}, fields: { VALUE: ['height', null] } },
      ...script(flag, [[call, { opcode: 'procedures_call', inputs: { a1: num(30) }, mutation: { tagName: 'mutation', proccode: 'hop %s', argumentids: '["a1"]', warp: 'false' } }]]),
    }
    const t = py(project(stage(), sprite('S', blocks)), 'S').pythonText
    expect(t).toContain('def hop(height):\n    sprite.change_y(height)')
    expect(t).toContain('    hop(30)')
    parses(t)
  })
})
