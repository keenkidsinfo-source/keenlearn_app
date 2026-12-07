import { execFileSync } from 'node:child_process'

// Fresh synthetic classroom + the winter games published exactly as production would be.
export default async function globalSetup() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL must point at the local test database')
  const host = new URL(url).hostname
  if (host !== 'localhost' && host !== '127.0.0.1') throw new Error(`Local E2E refuses database host ${host}`)
  const run = (file: string, args: string[] = []) =>
    execFileSync(process.execPath, ['--import', 'tsx', file, ...args], { stdio: 'inherit', env: process.env })
  run('tests/e2e/local/seed-local.ts')
  run('scripts/coding-games/publish-winter-games.ts', ['--apply'])
}
