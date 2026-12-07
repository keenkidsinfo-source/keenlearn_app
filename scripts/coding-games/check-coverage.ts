// Dev check: every opcode in the game solutions and historic class projects
// must have a Python rendering (no "not shown in Python yet" notes), and every
// sprite's text must parse as Python.  node --import tsx scripts/coding-games/check-coverage.ts
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { unsupportedOpcodes, listTargets, translateTarget } from '../../src/lib/coding/python/translate'

const dir = 'tests/fixtures/coding-games'
const files = [
  ...readdirSync(dir).filter(f => f.endsWith('-solution.project.json')).map(f => `${dir}/${f}`),
  ...readdirSync(`${dir}/historic`).filter(f => f.endsWith('.project.json')).map(f => `${dir}/historic/${f}`),
]
let bad = 0
for (const f of files) {
  const p = JSON.parse(readFileSync(f, 'utf8'))
  const uns = unsupportedOpcodes(p)
  let parseErr = 0, diag = 0
  for (const t of listTargets(p)) {
    const tr = translateTarget(p, t.name, { isStage: t.isStage })
    diag += tr.diagnostics.filter(d => d.kind !== 'incomplete').length
    try { execFileSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: tr.pythonText }) } catch { parseErr++ }
  }
  if (uns.length || parseErr) bad++
  console.log(`${f.replace(dir + '/', '')}: unsupported=${JSON.stringify(uns)} diagnostics=${diag} parseErrors=${parseErr}`)
}
process.exit(bad ? 1 : 0)
