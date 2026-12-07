import type { GameDefinition } from '@/lib/coding/games/types'

// Read-only teacher guide for a Scratch game lesson. Content comes straight from
// the game catalog so it can never drift from what students see.
export function LessonGuide({ game }: { game: GameDefinition }) {
  const g12 = game.bands['g1-2']
  const g34 = game.bands['g3-4']
  const stretchFrom = g34.stretchFrom
  const coreCount = stretchFrom ? Math.min(stretchFrom - 1, g34.steps.length) : g34.steps.length
  const optionalCount = g34.steps.length - coreCount
  const g12Core = g12.stretchFrom ? Math.min(g12.stretchFrom - 1, g12.steps.length) : g12.steps.length
  const g12Bonus = g12.steps.length - g12Core

  return (
    <section aria-labelledby="lesson-guide-title" className="rounded-xl border border-paper-edge bg-white/60">
      <div className="px-5 py-4 border-b border-paper-edge">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Lesson guide</p>
        <h2 id="lesson-guide-title" className="font-display text-xl font-semibold text-ink">{game.title}</h2>
        <p className="text-sm text-ink-soft mt-0.5">{game.prompt}</p>
      </div>

      <dl className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-paper-edge border-b border-paper-edge">
        <div className="px-5 py-3">
          <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Grades 1–2</dt>
          <dd className="mt-0.5 text-sm text-ink">
            <span className="font-display text-2xl font-bold tabular-nums">{g12Core}</span> steps
            {g12Bonus > 0 && (
              <>
                {' '}+ <span className="font-display text-2xl font-bold tabular-nums">{g12Bonus}</span> bonus
              </>
            )}
            <span className="block text-xs text-ink-faint">
              Simpler game{g12.minutes ? `, about ${g12.minutes} minutes` : ''}. Kids see big-text steps with read-aloud.
            </span>
          </dd>
        </div>
        <div className="px-5 py-3">
          <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Grades 3–4</dt>
          <dd className="mt-0.5 text-sm text-ink">
            <span className="font-display text-2xl font-bold tabular-nums">{coreCount}</span> core steps
            {optionalCount > 0 && (
              <>
                {' '}+ <span className="font-display text-2xl font-bold tabular-nums">{optionalCount}</span> optional
                {optionalCount === 1 ? ' challenge' : ' challenges'}
              </>
            )}
            <span className="block text-xs text-ink-faint">
              Playable after step {g34.firstPlayableAfter}
              {stretchFrom ? `; challenges start at step ${stretchFrom}` : ''}
            </span>
          </dd>
        </div>
      </dl>

      <div className="px-5 py-4 space-y-4 text-sm text-ink">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-1">Say to the class</h3>
          <p>{game.teacher.cue}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-1"><span aria-hidden="true">⚠️ </span>Likely mistake</h3>
            <p>{game.teacher.likelyMistake}</p>
          </div>
          <div className="rounded-lg border border-green-300 bg-green-50/70 px-3 py-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-green-900 mb-1"><span aria-hidden="true">✔ </span>Fix</h3>
            <p>{game.teacher.fix}</p>
          </div>
        </div>
        {game.teacher.pythonMapping.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-1">Scratch block to Python</h3>
            <ul className="divide-y divide-paper-edge border-y border-paper-edge">
              {game.teacher.pythonMapping.map((m, i) => {
                const [block, ...rest] = m.split(' → ')
                const python = rest.join(' → ')
                return python ? (
                  <li key={i} className="py-1.5 grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4">
                    <span>{block}</span>
                    <code className="font-mono text-[13px] break-words">{python}</code>
                  </li>
                ) : (
                  <li key={i} className="py-1.5">{m}</li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
