/**
 * publish.ts — narrowly scoped publisher for the three winter
 * Scratch games (Lantern Lookout, Parcel Post, Moon Signal).
 *
 * NEVER run scripts/seed.ts against production: it deletes schedules and
 * rewrites users. This script touches only:
 *   • content_items whose metadata->>'slug' is one of the three games
 *     (one row per game × grade band; upserted by slug + band)
 *   • curriculum_content links from a target week's CODING day to those items
 *   • a coding curriculum_day / curriculum week ONLY if that week has none
 * It never changes classroom_curriculum dates, other subjects, schedules,
 * users, or any coding_projects row (student saves).
 *
 * Teaching weeks (Week 13 = Ski to the Lodge, coding Mon Nov 30 / Tue Dec 1):
 *   Week 14 → lantern-lookout   (target Mon Dec 7 / Tue Dec 8, 2026)
 *   Week 15 → parcel-post       (target Mon Dec 14 / Tue Dec 15, 2026)
 *   Week 16 → moon-signal       (next instructional week — date to be confirmed)
 *
 * Usage (from the repo root; DATABASE_URL in the environment):
 *   npx tsx scripts/coding-games/publish-winter-games.ts            # dry run (default)
 *   npx tsx scripts/coding-games/publish-winter-games.ts --apply --confirm-host=<db host>
 *   npx tsx scripts/coding-games/publish-winter-games.ts --rollback --apply --confirm-host=<db host>
 *
 * Dry run executes the full transaction and rolls it back, so the counts it
 * prints are exact. Every run takes a transaction-scoped advisory lock, so
 * parallel runs serialize and cannot create duplicates. Reruns are no-ops.
 *
 * Rollback removes only the links this script created. A link that already
 * has student saves is demoted (order_index 1000) instead of deleted, so no
 * child's project is ever orphaned or removed; the week's previous coding
 * item becomes first again.
 */
import postgres from 'postgres'
import { GAMES } from './catalog'
import type { Band, GameDefinition, GameSlug } from './types'

export const GAME_WEEKS: Record<GameSlug, number> = {
  'lantern-lookout': 14,
  'parcel-post': 15,
  'moon-signal': 16,
}
const BANDS: Band[] = ['g1-2', 'g3-4']
const LOCK_KEY = 'kk-publish-winter-games'
const PLACEHOLDER_THEME = /^Week \d+ Coding$/
const CREATED_MARK = 'kk-winter-games'
const DEMOTED_ORDER = 1000

class DryRunRollback extends Error {}

export interface Summary {
  mode: 'dry-run' | 'apply'
  action: 'publish' | 'rollback'
  items: { inserted: number; updated: number; unchanged: number }
  links: { inserted: number; existing: number; skippedOccupied: string[] }
  /** Coding days whose placeholder theme ("Week N Coding") now names the game. */
  themesSet: number
  weeksCreated: string[]
  daysCreated: string[]
  rollback?: { linksDeleted: number; linksDemoted: number; itemsDeleted: number; weeksDeleted: number; themesRestored: number }
  calendar: CalendarRow[]
  warnings: string[]
}

interface CalendarRow {
  game: GameSlug
  week: number
  school: string | null
  classroom: string
  band: string
  weekStartDate: string
  codingDay: string | null
  shownOnCodingDay: boolean
}

export function lessonMetadata(game: GameDefinition, band: Band) {
  const lesson = game.bands[band]
  return {
    language: 'scratch',
    slug: game.slug,
    challenge: game.title,
    tagline: lesson.tagline,
    teacherOnly: false,
    starterUrl: game.starterUrl,
    // A new game always starts from its own starter, never last week's project.
    noStarterFallback: true,
    coverUrl: game.coverUrl,
    coverAlt: game.coverAlt,
    prompt: game.prompt,
    steps: lesson.steps.map(s => ({ emoji: s.emoji, title: s.title, text: s.text, ...(s.tip ? { tip: s.tip } : {}) })),
    step_count: lesson.steps.length,
    firstPlayableAfter: lesson.firstPlayableAfter,
    ...(lesson.stretchFrom ? { stretchFrom: lesson.stretchFrom } : {}),
    teacher: game.teacher,
    levels: [],
    challenges: [],
  }
}

function isPlaceholder(title: string, metadata: unknown): boolean {
  if (metadata == null) return true
  const m = metadata as { steps?: unknown[]; starterUrl?: unknown; slug?: unknown }
  if (m.slug) return false
  const noSteps = !Array.isArray(m.steps) || m.steps.length === 0
  return noSteps && !m.starterUrl && /^Week \d+ Coding$/.test(title)
}

function dowName(n: number) {
  return ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][n] ?? String(n)
}

function codingDateFor(weekStart: string, dow: number): string {
  const d = new Date(`${weekStart}T12:00:00Z`)
  const startDow = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
  // Coding happens on the first `dow` on/after the week start date.
  d.setUTCDate(d.getUTCDate() + ((dow - startDow + 7) % 7))
  return d.toISOString().slice(0, 10)
}

type Tx = postgres.TransactionSql

async function publish(tx: Tx, s: Summary) {
  for (const game of GAMES) {
    const week = GAME_WEEKS[game.slug]
    for (const band of BANDS) {
      const meta = lessonMetadata(game, band)
      const lesson = game.bands[band]

      // 1. Content item, keyed by slug + band.
      const [existing] = await tx`
        SELECT id, title, description, step_count, (metadata = ${tx.json(meta as never)}::jsonb) AS same_meta FROM content_items
        WHERE subject = 'coding' AND grade_band = ${band} AND metadata->>'slug' = ${game.slug}
        ORDER BY created_at ASC LIMIT 1`
      let itemId: string
      if (existing) {
        itemId = existing.id
        const same = existing.same_meta === true
          && existing.title === game.title && existing.description === lesson.description
          && existing.step_count === lesson.steps.length
        if (same) s.items.unchanged++
        else {
          await tx`UPDATE content_items SET title = ${game.title}, description = ${lesson.description},
                   step_count = ${lesson.steps.length}, metadata = ${tx.json(meta as never)}
                   WHERE id = ${itemId}`
          s.items.updated++
        }
      } else {
        const [row] = await tx`
          INSERT INTO content_items (subject, type, title, description, grade_band, duration_mins, step_count, metadata, tags)
          VALUES ('coding', 'sandbox', ${game.title}, ${lesson.description}, ${band}, 45, ${lesson.steps.length},
                  ${tx.json(meta as never)}, ${tx.array(['scratch', CREATED_MARK])})
          RETURNING id`
        itemId = row.id
        s.items.inserted++
      }

      // 2. The band's week(s). Duplicated week rows exist historically; link each.
      let weeks = await tx`SELECT id FROM curriculum WHERE grade_band = ${band} AND week_number = ${week} AND is_active ORDER BY created_at`
      if (weeks.length === 0) {
        weeks = await tx`
          INSERT INTO curriculum (title, grade_band, week_number, theme, is_active)
          VALUES (${`Week ${week} — ${game.title}`}, ${band}, ${week}, ${CREATED_MARK}, true)
          RETURNING id`
        s.weeksCreated.push(`${band} W${week}`)
      }

      for (const w of weeks) {
        let days = await tx`SELECT id, theme FROM curriculum_days WHERE curriculum_id = ${w.id} AND subject = 'coding' ORDER BY id`
        if (days.length === 0) {
          days = await tx`
            INSERT INTO curriculum_days (curriculum_id, day_of_week, subject, theme)
            VALUES (${w.id}, 2, 'coding', ${game.title}) RETURNING id, theme`
          s.daysCreated.push(`${band} W${week}`)
        }
        for (const day of days) {
          const links = await tx`
            SELECT cc.id, cc.order_index, ci.id AS item_id, ci.title, ci.metadata
            FROM curriculum_content cc JOIN content_items ci ON ci.id = cc.content_item_id
            WHERE cc.curriculum_day_id = ${day.id}
            ORDER BY cc.order_index ASC NULLS LAST, cc.id ASC`
          const mine = links.find(l => l.item_id === itemId)
          const first = links[0]
          // The day's subtitle on the dashboard and lesson page: only a placeholder theme is replaced.
          const nameDay = async () => {
            if (day.theme === null || PLACEHOLDER_THEME.test(day.theme)) {
              await tx`UPDATE curriculum_days SET theme = ${game.title} WHERE id = ${day.id}`
              s.themesSet++
            }
          }
          if (mine && first && first.id === mine.id) { s.links.existing++; await nameDay(); continue }
          if (first && !mine && !isPlaceholder(first.title, first.metadata)) {
            s.links.skippedOccupied.push(`${band} W${week}: "${first.title}" kept (not a placeholder)`)
            continue
          }
          const minOrder = links.reduce((m, l) => Math.min(m, l.order_index ?? 0), 1)
          if (mine) {
            await tx`UPDATE curriculum_content SET order_index = ${minOrder - 1} WHERE id = ${mine.id}`
            s.links.existing++
          } else {
            await tx`INSERT INTO curriculum_content (curriculum_day_id, content_item_id, order_index)
                     VALUES (${day.id}, ${itemId}, ${Math.min(0, minOrder - 1)})`
            s.links.inserted++
          }
          await nameDay()
        }
      }
    }
  }
}

async function rollback(tx: Tx, s: Summary) {
  const r = { linksDeleted: 0, linksDemoted: 0, itemsDeleted: 0, weeksDeleted: 0, themesRestored: 0 }
  const slugs = GAMES.map(g => g.slug)
  const items = await tx`SELECT id, title FROM content_items WHERE subject = 'coding' AND metadata->>'slug' IN ${tx(slugs)}`
  for (const it of items) {
    // Give the day back its placeholder name if it still carries the game's.
    const named = await tx`
      UPDATE curriculum_days d SET theme = 'Week ' || c.week_number || ' Coding'
      FROM curriculum c
      WHERE c.id = d.curriculum_id AND d.theme = ${it.title} AND c.theme IS DISTINCT FROM ${CREATED_MARK}
        AND d.id IN (SELECT curriculum_day_id FROM curriculum_content WHERE content_item_id = ${it.id})
      RETURNING d.id`
    r.themesRestored += named.length
    const links = await tx`SELECT id FROM curriculum_content WHERE content_item_id = ${it.id}`
    for (const l of links) {
      const [{ n }] = await tx`SELECT count(*)::int AS n FROM coding_projects WHERE curriculum_content_id = ${l.id}`
      if (n > 0) {
        await tx`UPDATE curriculum_content SET order_index = ${DEMOTED_ORDER} WHERE id = ${l.id}`
        r.linksDemoted++
      } else {
        await tx`DELETE FROM curriculum_content WHERE id = ${l.id}`
        r.linksDeleted++
      }
    }
    const [{ n }] = await tx`SELECT count(*)::int AS n FROM curriculum_content WHERE content_item_id = ${it.id}`
    const [{ m }] = await tx`SELECT count(*)::int AS m FROM student_sessions WHERE content_item_id = ${it.id}`
    if (n === 0 && m === 0) { await tx`DELETE FROM content_items WHERE id = ${it.id}`; r.itemsDeleted++ }
  }
  // Weeks this script created, only while nobody is assigned to them and nothing else hangs off them.
  const weeks = await tx`
    SELECT c.id FROM curriculum c
    WHERE c.theme = ${CREATED_MARK}
      AND NOT EXISTS (SELECT 1 FROM classroom_curriculum cc WHERE cc.curriculum_id = c.id)
      AND NOT EXISTS (SELECT 1 FROM curriculum_days d JOIN curriculum_content x ON x.curriculum_day_id = d.id WHERE d.curriculum_id = c.id)`
  for (const w of weeks) { await tx`DELETE FROM curriculum WHERE id = ${w.id}`; r.weeksDeleted++ }
  s.rollback = r
}

async function calendar(tx: Tx, s: Summary) {
  for (const game of GAMES) {
    const week = GAME_WEEKS[game.slug]
    const rows = await tx`
      SELECT cr.id AS classroom_id, cr.name AS classroom, cr.grade_band, sch.name AS school,
             cc.week_start_date::text AS start,
             (SELECT ss.day_of_week FROM school_schedule ss WHERE ss.school_id = cr.school_id AND ss.subject = 'coding' LIMIT 1) AS coding_dow
      FROM classroom_curriculum cc
      JOIN curriculum c ON c.id = cc.curriculum_id
      JOIN classrooms cr ON cr.id = cc.classroom_id
      LEFT JOIN schools sch ON sch.id = cr.school_id
      WHERE c.week_number = ${week}
      ORDER BY sch.name, cr.name`
    if (rows.length === 0) s.warnings.push(`Week ${week} (${game.title}) is not assigned to any classroom yet — it opens from the coding collection with its date pending.`)
    for (const r of rows) {
      const codingDay = r.coding_dow ? codingDateFor(r.start, r.coding_dow) : null
      let shown = false
      if (codingDay) {
        // The dashboard shows the latest assigned week starting on or before that day.
        const [latest] = await tx`
          SELECT c.week_number FROM classroom_curriculum cc JOIN curriculum c ON c.id = cc.curriculum_id
          WHERE cc.classroom_id = ${r.classroom_id} AND cc.week_start_date <= ${codingDay}
          ORDER BY cc.week_start_date DESC LIMIT 1`
        shown = latest?.week_number === week
      }
      s.calendar.push({
        game: game.slug, week, school: r.school, classroom: r.classroom, band: r.grade_band,
        weekStartDate: r.start, codingDay: codingDay ? `${dowName(r.coding_dow)} ${codingDay}` : null, shownOnCodingDay: shown,
      })
      if (!shown) s.warnings.push(`${r.school ?? '?'} / ${r.classroom}: Week ${week} is not the dashboard week on its coding day (${codingDay ?? 'no coding day in schedule'}).`)
    }
  }
}

export interface PublishOptions { apply: boolean; action: 'publish' | 'rollback' }

/**
 * Runs the publisher in one transaction on the given connection. Dry run
 * (apply: false) executes everything and rolls back, so the counts are exact.
 * The caller owns the connection (and its lifetime).
 */
export async function runPublisher(sql: postgres.Sql, { apply, action }: PublishOptions): Promise<Summary> {
  const summary: Summary = {
    mode: apply ? 'apply' : 'dry-run', action,
    items: { inserted: 0, updated: 0, unchanged: 0 },
    links: { inserted: 0, existing: 0, skippedOccupied: [] },
    themesSet: 0,
    weeksCreated: [], daysCreated: [], calendar: [], warnings: [],
  }
  try {
    await sql.begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(hashtext(${LOCK_KEY}))`
      if (action === 'rollback') await rollback(tx, summary)
      else await publish(tx, summary)
      await calendar(tx, summary)
      if (!apply) throw new DryRunRollback()
    })
  } catch (e) {
    if (!(e instanceof DryRunRollback)) throw e
  }
  return summary
}

// ── Calendar helpers for the one-time production run ─────────────────────────

/** Read-only view of what each classroom sees: schedule, assigned weeks, and the days of the given weeks. */
export async function inspectCalendar(sql: postgres.Sql, weeks: number[]) {
  const classrooms = await sql`
    SELECT cr.id, cr.name, cr.grade_band, s.name AS school,
      (SELECT json_agg(json_build_object('dow', ss.day_of_week, 'subject', ss.subject) ORDER BY ss.day_of_week)
         FROM school_schedule ss WHERE ss.school_id = cr.school_id) AS schedule,
      (SELECT json_agg(json_build_object('week', c.week_number, 'start', cc.week_start_date::text, 'title', c.title, 'band', c.grade_band) ORDER BY cc.week_start_date)
         FROM classroom_curriculum cc JOIN curriculum c ON c.id = cc.curriculum_id
         WHERE cc.classroom_id = cr.id AND cc.week_start_date >= '2026-11-01') AS assigned,
      (SELECT count(*)::int FROM users u WHERE u.classroom_id = cr.id AND u.role = 'student') AS students
    FROM classrooms cr LEFT JOIN schools s ON s.id = cr.school_id
    ORDER BY s.name, cr.name`
  const days = await sql`
    SELECT c.grade_band, c.week_number, c.title AS week_title, c.is_active, d.day_of_week AS dow, d.subject, d.theme,
      (SELECT ci.title FROM curriculum_content x JOIN content_items ci ON ci.id = x.content_item_id
        WHERE x.curriculum_day_id = d.id ORDER BY x.order_index ASC NULLS LAST LIMIT 1) AS first_item,
      (SELECT ci.metadata IS NOT NULL FROM curriculum_content x JOIN content_items ci ON ci.id = x.content_item_id
        WHERE x.curriculum_day_id = d.id ORDER BY x.order_index ASC NULLS LAST LIMIT 1) AS has_meta
    FROM curriculum c JOIN curriculum_days d ON d.curriculum_id = c.id
    WHERE c.week_number IN ${sql(weeks)}
    ORDER BY c.grade_band, c.week_number, d.day_of_week, d.subject`
  return { classrooms, days }
}

export interface AssignReport {
  mode: 'apply' | 'dry-run'
  week: number
  start: string
  assigned: { classroom: string; band: string; start: string }[]
  skipped: { classroom: string; reason: string }[]
}

/**
 * Assign a missing teaching week to classrooms, only where the calendar has a
 * hole for it: the classroom has week+1 assigned, lacks `week`, and `start`
 * falls strictly after its previous assignment and before week+1's start.
 * With onCodingDay, each classroom's week starts on its own coding day on or
 * after `start` (Mon cohort Dec 7, Tue cohort Dec 8), so the days before it
 * keep showing the previous week. Never moves or removes an existing assignment.
 */
export async function assignMissingWeek(
  sql: postgres.Sql,
  { week, start, apply, onCodingDay = false }: { week: number; start: string; apply: boolean; onCodingDay?: boolean },
): Promise<AssignReport> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error('start must be YYYY-MM-DD')
  const report: AssignReport = { mode: apply ? 'apply' : 'dry-run', week, start, assigned: [], skipped: [] }
  try {
    await sql.begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(hashtext(${LOCK_KEY}))`
      const rooms = await tx`
        SELECT cr.id, cr.name, cr.grade_band FROM classrooms cr
        WHERE EXISTS (SELECT 1 FROM classroom_curriculum cc JOIN curriculum c ON c.id = cc.curriculum_id
                      WHERE cc.classroom_id = cr.id AND c.week_number = ${week + 1})`
      for (const r of rooms) {
        const has = await tx`SELECT 1 FROM classroom_curriculum cc JOIN curriculum c ON c.id = cc.curriculum_id
                             WHERE cc.classroom_id = ${r.id} AND c.week_number = ${week}`
        if (has.length) { report.skipped.push({ classroom: r.name, reason: `already has week ${week}` }); continue }
        const [next] = await tx`SELECT min(cc.week_start_date)::text AS d FROM classroom_curriculum cc JOIN curriculum c ON c.id = cc.curriculum_id
                                WHERE cc.classroom_id = ${r.id} AND c.week_number = ${week + 1}`
        const [prev] = await tx`SELECT max(cc.week_start_date)::text AS d FROM classroom_curriculum cc
                                WHERE cc.classroom_id = ${r.id} AND cc.week_start_date < ${next.d}`
        let roomStart = start
        if (onCodingDay) {
          const [dow] = await tx`SELECT ss.day_of_week AS d FROM school_schedule ss JOIN classrooms cr ON cr.school_id = ss.school_id
                                 WHERE cr.id = ${r.id} AND ss.subject = 'coding' LIMIT 1`
          if (!dow) { report.skipped.push({ classroom: r.name, reason: 'no coding day in the school schedule' }); continue }
          roomStart = codingDateFor(start, dow.d)
        }
        if (!(roomStart < next.d) || (prev?.d && !(roomStart > prev.d))) {
          report.skipped.push({ classroom: r.name, reason: `start ${roomStart} not between ${prev?.d ?? '—'} and ${next.d}` }); continue
        }
        const cur = await tx`SELECT id FROM curriculum WHERE week_number = ${week} AND grade_band = ${r.grade_band} AND is_active = true ORDER BY created_at LIMIT 2`
        if (cur.length !== 1) { report.skipped.push({ classroom: r.name, reason: `${cur.length} active week ${week} curricula for ${r.grade_band}` }); continue }
        await tx`INSERT INTO classroom_curriculum (classroom_id, curriculum_id, week_start_date) VALUES (${r.id}, ${cur[0].id}, ${roomStart})`
        report.assigned.push({ classroom: r.name, band: r.grade_band, start: roomStart })
      }
      if (!apply) throw new DryRunRollback()
    })
  } catch (e) {
    if (!(e instanceof DryRunRollback)) throw e
  }
  return report
}
