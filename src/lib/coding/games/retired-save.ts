// Server-only: classify a child's saved project for a lesson whose game was
// retired (Parcel Post → Rooftop Drop) or replaced for one school by a variant
// with its own starter, so no one's work is traded away.
import JSZip from 'jszip'
import type { GameDefinition } from './types'

export type RetiredSave =
  /** The old game with blocks the child added: keep it, with the old steps. */
  | 'work'
  /** The old game's starter, untouched: the new game's starter replaces it. */
  | 'empty'
  /** Not the old game (already the new one, or something else): leave it alone. */
  | 'other'

interface SavedRow { projectData: string | null; r2Key: string | null }
interface Target { isStage?: boolean; name?: string; blocks?: Record<string, unknown> }

const ZIP_PREFIX = 'data:application/zip;base64,'

async function projectJson(data: string): Promise<{ targets?: Target[] } | null> {
  if (data.startsWith('{')) return JSON.parse(data)
  const b64 = data.startsWith(ZIP_PREFIX) ? data.slice(ZIP_PREFIX.length) : data
  const zip = await JSZip.loadAsync(Buffer.from(b64, 'base64'))
  const file = zip.file('project.json')
  return file ? JSON.parse(await file.async('string')) : null
}

/**
 * Anything unreadable counts as 'work': when in doubt the child keeps their
 * project. Only a save that is provably the old starter with zero blocks is
 * set aside.
 */
export async function classifyRetiredSave(retired: Pick<GameDefinition, 'spriteNames'>, row: SavedRow): Promise<RetiredSave> {
  if (!row.projectData) return row.r2Key ? 'work' : 'empty'
  try {
    const project = await projectJson(row.projectData)
    const targets = project?.targets
    if (!Array.isArray(targets)) return 'work'
    const names = new Set(targets.filter((t) => !t.isStage).map((t) => t.name))
    if (!retired.spriteNames.every((n) => names.has(n))) return 'other'
    const blocks = targets.reduce((n, t) => n + Object.keys(t.blocks ?? {}).length, 0)
    return blocks > 0 ? 'work' : 'empty'
  } catch {
    return 'work'
  }
}
