'use client'

// Read-only Python companion. Loaded lazily (next/dynamic) only after a child
// presses "Show Python", so the translator never ships with the editor page.
// Game execution stays in Scratch: there is no run button here on purpose.

import { useMemo } from 'react'
import { translateTarget, type Diagnostic, type TargetTranslation } from '@/lib/coding/python/translate'
import { useEditorSnapshot } from './useEditorSnapshot'

interface Props {
  iframeRef: React.RefObject<HTMLIFrameElement>
  open: boolean
  generation: string
  onClose: () => void
  /** 'side' sits beside the editor; 'sheet' covers it (narrow screens) */
  variant: 'side' | 'sheet'
}

export default function PythonPanel({ iframeRef, open, generation, onClose, variant }: Props) {
  const { snapshot, status, retry } = useEditorSnapshot(iframeRef, open, generation)

  const view = useMemo(() => {
    if (!snapshot) return null
    const { project, editing } = snapshot
    const target = editing ?? (project.sprites[0] ? { name: project.sprites[0].name, isStage: false } : null)
    if (!target) return { target: null, t: null as TargetTranslation | null, firstSprite: null as string | null }
    return {
      target,
      t: translateTarget(project, target.name, { isStage: target.isStage }),
      firstSprite: project.sprites[0]?.name ?? null,
    }
  }, [snapshot])

  const title = view?.target ? (view.target.isStage ? 'Stage' : view.target.name) : null

  return (
    <section
      id="python-panel"
      aria-label="Python version of your blocks"
      className="flex h-full min-h-0 flex-col bg-[#fbf6ea] text-[#2b2118]"
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-[#e6dcc6] px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black leading-tight">
            Python{title ? <span className="font-bold text-[#6b5a45]"> · {title}</span> : null}
          </h2>
          <p className="text-xs leading-snug text-[#6b5a45]">
            Python uses sprite helpers here to move things on the Scratch stage.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] shrink-0 rounded-xl border-2 border-[#2b2118] bg-white px-3 text-sm font-bold hover:bg-[#f3ead6] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
        >
          {variant === 'sheet' ? 'Back to blocks' : 'Hide Python'}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-auto" aria-live="polite" aria-busy={status.kind === 'loading'}>
        <PanelBody status={status} retry={retry} view={view} />
      </div>
    </section>
  )
}

function Message({ children }: { children: React.ReactNode }) {
  return <div className="px-5 py-6 text-[15px] leading-relaxed text-[#4a3b2c]">{children}</div>
}

function PanelBody({ status, retry, view }: {
  status: ReturnType<typeof useEditorSnapshot>['status']
  retry: () => void
  view: { target: { name: string; isStage: boolean } | null; t: TargetTranslation | null; firstSprite: string | null } | null
}) {
  if (status.kind === 'webgl') {
    return (
      <Message>
        <p className="font-bold">This computer can&apos;t draw the Scratch stage.</p>
        <p className="mt-1">WebGL is turned off in this browser, so the Python view can&apos;t start. Your blocks still save. Ask your teacher to try Chrome.</p>
      </Message>
    )
  }
  if (status.kind === 'error') {
    return (
      <Message>
        <p className="font-bold">Python couldn&apos;t connect to Scratch.</p>
        <p className="mt-1">{status.reason} Your project is fine. Scratch keeps working.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-3 min-h-[44px] rounded-xl bg-[#6d28d9] px-4 font-bold text-white hover:bg-[#5b21b6] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#2b2118]"
        >
          Try again
        </button>
      </Message>
    )
  }
  if (!view) {
    return <Message><p>Scratch is still loading…</p></Message>
  }
  const { target, t, firstSprite } = view
  if (!target || !t || !t.found) {
    return <Message><p>Pick a sprite to see its Python.</p></Message>
  }
  if (t.scripts.length === 0) {
    const who = target.isStage && firstSprite ? firstSprite : target.isStage ? 'a sprite' : target.name
    return (
      <Message>
        <p>
          {target.isStage ? <>Pick <strong>{who}</strong>. </> : <><strong>{who}</strong> has no blocks yet. </>}
          Add a green flag block to see it here.
        </p>
      </Message>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-3 py-3">
      {t.scripts.map(script => (
        <ScriptBlock key={script.id} lines={script.lines} kind={script.kind} diagnostics={script.diagnostics} />
      ))}
    </div>
  )
}

function ScriptBlock({ lines, kind, diagnostics }: {
  lines: { text: string; note?: string; blockIds: string[] }[]
  kind: 'hat' | 'loose' | 'procedure'
  diagnostics: Diagnostic[]
}) {
  const problems = diagnostics.filter(d => d.kind !== 'incomplete')
  const incomplete = diagnostics.filter(d => d.kind === 'incomplete')
  return (
    <figure className={`overflow-hidden rounded-xl border ${kind === 'loose' ? 'border-dashed border-[#b9a57f]' : 'border-[#e0d3b8]'} bg-white`}>
      <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[14px] leading-[1.6] text-[#1f1a14] [tab-size:4]">
        <code>
          {lines.map((l, i) => (
            <span
              key={i}
              className={`block whitespace-pre ${i === 0 ? 'text-[#7a6a52]' : ''} ${l.note ? 'bg-[#fff1cc]' : ''}`}
            >
              {l.text || ' '}
            </span>
          ))}
        </code>
      </pre>
      {(problems.length > 0 || incomplete.length > 0) && (
        <figcaption className="border-t border-[#efe4cc] bg-[#fffaf0] px-3 py-2 text-[13px] leading-snug text-[#5a4630]">
          {problems.map(d => (
            <p key={`${d.blockId}-${d.message}`}>
              <span className="font-bold">{d.kind === 'broken' ? 'Check this script: ' : 'Not in Python yet: '}</span>
              {d.message}
            </p>
          ))}
          {incomplete.length > 0 && (
            <p><span className="font-bold">Not finished: </span>{incomplete[0].message} The <code>...</code> marks the empty spot.</p>
          )}
        </figcaption>
      )}
    </figure>
  )
}
