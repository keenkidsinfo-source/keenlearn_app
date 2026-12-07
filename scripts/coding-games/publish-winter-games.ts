/**
 * CLI for the winter games publisher (logic: src/lib/coding/games/publish.ts).
 *
 *   node --import tsx scripts/coding-games/publish-winter-games.ts            # dry run (default)
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --apply --confirm-host=<db host>
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --rollback --apply --confirm-host=<db host>
 *
 * NEVER run scripts/seed.ts against production. See publish.ts for exactly
 * which rows this touches.
 */
import postgres from 'postgres'
import { runPublisher, type Summary } from '../../src/lib/coding/games/publish'

export async function run(argv: string[], url = process.env.DATABASE_URL): Promise<Summary> {
  if (!url) throw new Error('DATABASE_URL is not set')
  const apply = argv.includes('--apply')
  const action = argv.includes('--rollback') ? 'rollback' : 'publish'
  const host = new URL(url).hostname
  const local = host === 'localhost' || host === '127.0.0.1'
  if (apply && !local) {
    const confirm = argv.find(a => a.startsWith('--confirm-host='))?.split('=')[1]
    if (confirm !== host) throw new Error(`Refusing to write to ${host} without --confirm-host=${host}`)
  }
  const sql = postgres(url, { ssl: local ? false : 'require', max: 1, prepare: false, onnotice: () => {} })
  try {
    return await runPublisher(sql, { apply, action })
  } finally {
    await sql.end({ timeout: 5 })
  }
}

const invokedDirectly = process.argv[1]?.endsWith('publish-winter-games.ts')
if (invokedDirectly) {
  run(process.argv.slice(2))
    .then(s => { console.log(JSON.stringify(s, null, 2)) })
    .catch(e => { console.error(e instanceof Error ? e.message : e); process.exit(1) })
}
