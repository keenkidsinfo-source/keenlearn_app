/**
 * CLI for the winter games publisher (logic: src/lib/coding/games/publish.ts).
 *
 *   node --import tsx scripts/coding-games/publish-winter-games.ts            # dry run (default)
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --apply --confirm-host=<db host>
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --rollback --apply --confirm-host=<db host>
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --inspect      # read-only calendar
 *   node --import tsx scripts/coding-games/publish-winter-games.ts --assign-week=14 --start=2026-12-07 --on-coding-day [--apply --confirm-host=<db host>]
 *
 * NEVER run scripts/seed.ts against production. See publish.ts for exactly
 * which rows this touches.
 */
import postgres from 'postgres'
import { assignMissingWeek, inspectCalendar, runPublisher, type AssignReport, type Summary } from '../../src/lib/coding/games/publish'

export async function run(argv: string[], url = process.env.DATABASE_URL): Promise<Summary | AssignReport | unknown> {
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
    const flag = (name: string) => argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1]
    if (argv.includes('--inspect')) return await inspectCalendar(sql, [13, 14, 15, 16])
    const week = flag('assign-week')
    if (week) return await assignMissingWeek(sql, { week: Number(week), start: flag('start') ?? '', apply, onCodingDay: argv.includes('--on-coding-day') })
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
