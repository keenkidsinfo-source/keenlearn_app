// Shared contract for the winter Scratch games (Lantern Lookout, Parcel Post,
// Moon Signal). Pure data — no DB, no React — so the publisher script, the
// dashboard and the tests all read the same source.

export type GameSlug = 'lantern-lookout' | 'parcel-post' | 'moon-signal'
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
}

export interface BandLesson {
  /** G1-2: teacher demo scripts (StepPanel is hidden for G1-2, as in Weeks 12–13). G3-4: kid-facing steps. */
  steps: GameStep[]
  /** 1-based step index where the small playable version is complete. */
  firstPlayableAfter: number
  /** Steps from this 1-based index onward are the optional stretch. */
  stretchFrom?: number
  tagline: string
  description: string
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
}
