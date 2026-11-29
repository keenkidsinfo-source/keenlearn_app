// ── Level checks for auto-unlock ──────────────────────────────────────────
// Pure functions over a Scratch project JSON object (the shape returned by
// `vm.toJSON()`). No imports, no DOM, no React — so this file is unit-testable
// in plain Node and safe to reuse anywhere.
//
// Content contract: the lesson record's `meta.levels` array (written by the
// Week 10 patch script) is an array of LevelDef. The FIRST `steps.length`
// entries are the core levels and align 1:1 with `meta.steps` (step i is
// gated by levels[i].check); any entries after that are bonus levels and
// only award badges, never advance steps.
//
// Check semantics — every field present must pass (AND). A field that is
// absent is not checked. All checks are PRESENCE checks, never exact-script
// matches, because kids' code varies (extra blocks, different order).
//   sprites: each name must exist as a non-stage sprite.
//   variables: each name must exist in any target's variables (the stage
//     holds global variables like Score in project JSON).
//   spriteOpcodes: for a named sprite, that sprite's blocks must include
//     every listed opcode. For '*', there must exist ONE sprite whose
//     blocks include every listed opcode.
//   opcodeValues: there must exist a block ANYWHERE in the project with
//     that opcode and at least one literal input equal to `value`
//     (numeric-aware: "5" matches 5, "-16" matches -16). This is
//     project-wide existence, not co-located with spriteOpcodes — see
//     auto-unlock-spec.md for the known looseness this implies.
//   minSpritesWithPrefix: at least `count` non-stage sprites whose names
//     start with `prefix` (covers Scratch's duplicate naming, e.g. Banana2).
//
// evaluateLevel returns:
//   true  — the project satisfies the check
//   false — the project is well-formed but does not satisfy it yet
//   null  — inconclusive (malformed project JSON); the caller must NEVER
//           advance on null, only on true.

export interface LevelCheck {
  sprites?: string[]
  variables?: string[]
  spriteOpcodes?: Record<string, string[]>
  opcodeValues?: Array<{ opcode: string; value: number | string }>
  minSpritesWithPrefix?: { prefix: string; count: number }
}

export interface LevelDef {
  id: string
  title: string
  badge: string // e.g. '🎨 Scene Setter' — emoji + space + label, same shape as the seed script
  badgeType: string
  check: LevelCheck
}

interface Sb3Block {
  opcode?: unknown
  inputs?: Record<string, unknown>
}

interface Sb3Target {
  name?: unknown
  isStage?: unknown
  blocks?: Record<string, Sb3Block>
  variables?: Record<string, unknown>
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function allTargets(project: unknown): Sb3Target[] | null {
  if (!isRecord(project)) return null
  const targets = (project as Record<string, unknown>).targets
  if (!Array.isArray(targets)) return null
  return targets.filter((t): t is Sb3Target => isRecord(t))
}

function spriteTargets(targets: Sb3Target[]): Sb3Target[] {
  return targets.filter(t => t.isStage !== true)
}

function opcodeSet(target: Sb3Target): Set<string> {
  const out = new Set<string>()
  const blocks = target.blocks ?? {}
  for (const b of Object.values(blocks)) {
    if (isRecord(b) && typeof b.opcode === 'string') out.add(b.opcode)
  }
  return out
}

// Literal inputs of one block, unwrapped from Scratch's input shapes:
//   [shadow, primitive]            → primitive
//   [shadow, [type, literal]]      → literal  (e.g. [1, [4, -8]] → -8)
//   [shadow, [type, lit], ...rest] → literal  (shadow-block tails ignored)
// Anything else (a block reference such as a variable reporter) yields
// nothing — it is not a literal and can never match an opcodeValues value.
function inputLiterals(block: Sb3Block): unknown[] {
  const out: unknown[] = []
  const inputs = block.inputs ?? {}
  for (const v of Object.values(inputs)) {
    if (!Array.isArray(v) || v.length < 2) {
      if (typeof v === 'string' || typeof v === 'number') out.push(v)
      continue
    }
    const inner = v[1]
    if (Array.isArray(inner) && inner.length >= 2 && typeof inner[0] === 'number') {
      out.push(inner[1])
    } else if (typeof inner === 'string' || typeof inner === 'number') {
      out.push(inner)
    }
    // Otherwise: a block reference — not a literal, skip.
  }
  return out
}

function valuesEqual(a: unknown, b: number | string): boolean {
  const aNum = typeof a === 'number' || (typeof a === 'string' && a.trim() !== '' && !Number.isNaN(Number(a)))
  const bNum = typeof b === 'number' || (typeof b === 'string' && b.trim() !== '' && !Number.isNaN(Number(b)))
  if (aNum && bNum) return Number(a) === Number(b)
  return String(a) === String(b)
}

export function evaluateLevel(project: unknown, check: LevelCheck): boolean | null {
  const targets = allTargets(project)
  if (targets === null) return null
  const sprites = spriteTargets(targets)

  if (check.sprites) {
    const names = new Set(sprites.map(t => t.name))
    for (const s of check.sprites) {
      if (!names.has(s)) return false
    }
  }

  if (check.variables) {
    const vars = new Set<string>()
    for (const t of targets) {
      for (const v of Object.values(t.variables ?? {})) {
        if (Array.isArray(v) && typeof v[0] === 'string') vars.add(v[0])
      }
    }
    for (const v of check.variables) {
      if (!vars.has(v)) return false
    }
  }

  if (check.spriteOpcodes) {
    for (const [name, opcodes] of Object.entries(check.spriteOpcodes)) {
      if (name === '*') {
        const ok = sprites.some(t => {
          const set = opcodeSet(t)
          return opcodes.every(o => set.has(o))
        })
        if (!ok) return false
      } else {
        const t = sprites.find(t => t.name === name)
        if (!t) return false
        const set = opcodeSet(t)
        for (const o of opcodes) {
          if (!set.has(o)) return false
        }
      }
    }
  }

  if (check.opcodeValues) {
    for (const { opcode, value } of check.opcodeValues) {
      let found = false
      outer: for (const t of targets) {
        for (const b of Object.values(t.blocks ?? {})) {
          if (!isRecord(b) || b.opcode !== opcode) continue
          for (const lit of inputLiterals(b)) {
            if (valuesEqual(lit, value)) { found = true; break outer }
          }
        }
      }
      if (!found) return false
    }
  }

  if (check.minSpritesWithPrefix) {
    const { prefix, count } = check.minSpritesWithPrefix
    const n = sprites.filter(t => typeof t.name === 'string' && t.name.startsWith(prefix)).length
    if (n < count) return false
  }

  return true
}

// Split a seed-script badge string ('🎨 Scene Setter') into emoji + label,
// using the same derivation as the patch script (first token = emoji).
export function badgeDisplay(badge: string): { emoji: string; label: string } {
  const i = badge.indexOf(' ')
  if (i === -1) return { emoji: '', label: badge }
  return { emoji: badge.slice(0, i), label: badge.slice(i + 1).trim() }
}
