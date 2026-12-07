import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { listTargets, translateTarget, unsupportedOpcodes } from '@/lib/coding/python/translate'
import { GAMES } from '@/lib/coding/games/catalog'

const dir = 'tests/fixtures/coding-games'
const projects = [
  ...GAMES.map(g => ({ name: `${g.slug} solution`, file: `${dir}/${g.slug}-solution.project.json` })),
  ...GAMES.map(g => ({ name: `${g.slug} G1-2 solution`, file: `${dir}/${g.slug}-g12-solution.project.json` })),
  ...readdirSync(`${dir}/historic`).filter(f => f.endsWith('.project.json')).map(f => ({ name: `historic ${f}`, file: `${dir}/historic/${f}` })),
]

const parses = (src: string) => {
  try { execFileSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: src }); return true } catch { return false }
}

describe('Python coverage of real class projects', () => {
  for (const { name, file } of projects) {
    it(`${name}: every block has a Python rendering and every sprite parses`, () => {
      const p = JSON.parse(readFileSync(file, 'utf8'))
      expect(unsupportedOpcodes(p)).toEqual([])
      for (const t of listTargets(p)) {
        const tr = translateTarget(p, t.name, { isStage: t.isStage })
        expect(tr.found).toBe(true)
        expect(tr.diagnostics.filter(d => d.kind !== 'incomplete')).toEqual([])
        expect(parses(tr.pythonText)).toBe(true)
      }
    })
  }

  it('the taught opcodes of each game are all supported', () => {
    for (const g of GAMES) {
      const p = JSON.parse(readFileSync(`${dir}/${g.slug}-solution.project.json`, 'utf8'))
      const used = new Set<string>()
      for (const t of p.targets) for (const b of Object.values<any>(t.blocks)) if (b && !Array.isArray(b)) used.add(b.opcode)
      for (const op of g.taughtOpcodes) expect(used.has(op), `${g.slug} teaches ${op} but the solution never uses it`).toBe(true)
    }
  })
})

describe('teacher notes use the Python the panel actually shows', () => {
  for (const g of GAMES) {
    it(`${g.slug}: every def name and helper in pythonMapping appears in the solution's translation`, () => {
      const p = JSON.parse(readFileSync(`${dir}/${g.slug}-solution.project.json`, 'utf8'))
      const all = listTargets(p).map(t => translateTarget(p, t.name, { isStage: t.isStage }).pythonText).join('\n')
      for (const m of g.teacher.pythonMapping) {
        const pySide = m.split('→')[1] ?? ''
        const names = pySide.match(/def \w+\(\)|sprite\.\w+|\b(?:wait|wait_a_frame|broadcast|random_int|key_pressed)\b|\bwhile (?:not )?\w+/g) ?? []
        for (const n of names) expect(all, `${g.slug}: "${n}" from "${m}"`).toContain(n)
      }
    })
  }
})
