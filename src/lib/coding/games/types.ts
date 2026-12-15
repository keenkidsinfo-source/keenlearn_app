// Shared contract for the winter Scratch games (Lantern Lookout, Rooftop Drop,
// Moon Signal, and the retired Parcel Post). Pure data — no DB, no React — so the publisher script, the
// dashboard and the tests all read the same source.

export type GameSlug = 'lantern-lookout' | 'rooftop-drop' | 'moon-signal' | 'parcel-post'
export type Band = 'g1-2' | 'g3-4'

/** One instruction step, rendered by the existing StepPanel (rich-object form). */
export interface GameStep {
  emoji?: string
  title: string
  /** Sprite to select, exact block label, where it snaps, concrete value, visible result. */
  text: string
  tip?: string
  /**
   * Opcodes this step adds to the project (not rendered). Content tests check
   * that each one is named in `text` and that the steps cover the solution.
   */
  introduces?: string[]
  /**
   * Opcodes an optional challenge uses beyond the teacher solution (not
   * rendered). Tests check that the Python panel supports each one and that
   * the step text names it.
   */
  uses?: string[]
}

export interface BandLesson {
  /**
   * Kid-facing steps for both bands. G1-2 is a simpler game sized for one
   * class (the teacher also demos each step); G3-4 is the full game.
   */
  steps: GameStep[]
  /** Planned class time for the core steps (everything before stretchFrom). */
  minutes?: number
  /** 1-based step index where the small playable version is complete. */
  firstPlayableAfter: number
  /**
   * Steps from this 1-based index onward are optional: "Bonus:" for G1-2,
   * "Challenge:" for G3-4. The step panel labels them as optional.
   */
  stretchFrom?: number
  tagline: string
  description: string
  /**
   * Only in a school variant: this band's own starter, sprites and solution
   * opcodes when they differ from the base game's (a harder game can add a
   * sprite). Unset means the base game's.
   */
  starterUrl?: string
  spriteNames?: string[]
  taughtOpcodes?: string[]
}

export interface TeacherNotes {
  cue: string
  likelyMistake: string
  fix: string
  /** How the block maps to the Python helper the child sees in the Python panel. */
  pythonMapping: string[]
}

export interface GameDefinition {
  slug: GameSlug
  /**
   * A retired game this one took over from. Lessons already published under
   * that slug teach this game, except to a child who saved work in the old one.
   */
  replaces?: GameSlug
  title: string
  /** Short read-aloud prompt for the dashboard card, e.g. "Click the lantern. Does it glow?" */
  prompt: string
  /** Versioned public URLs. Bump the -vN suffix whenever the file changes. */
  starterUrl: string
  coverUrl: string
  coverAlt: string
  /** Sprite names exactly as they appear in Scratch (used by E2E asset checks). */
  spriteNames: string[]
  backdropName: string
  /** Opcodes the solution uses — the translator must support every one. */
  taughtOpcodes: string[]
  bands: Record<Band, BandLesson>
  teacher: TeacherNotes
  /** Set on a game resolved for one school: the variant that changed it. */
  variant?: string
}

/**
 * One school's own version of a catalog game. The lesson row (and so the
 * week, the dashboard card and the title) stays the base game's; the steps,
 * and for a band that sets one the starter, come from here for students and
 * teachers of that school.
 */
export interface SchoolVariant {
  /** Stable id, also the file name stem of its starter and solution fixtures. */
  id: string
  /** schools.slug, e.g. 'mattos'. */
  school: string
  base: GameSlug
  bands: Partial<Record<Band, BandLesson>>
  teacher?: TeacherNotes
}
