'use client'

// Live, read-only view of the Scratch project inside the same-origin TurboWarp
// iframe. Uses only the hooks the vendored build already exposes and that the
// app already relies on: window.vm (scratch-vm), vm.toJSON(), vm.editingTarget,
// and the public events runtime 'PROJECT_CHANGED', vm 'targetsUpdate' and
// vm 'workspaceUpdate'. No fiber traversal, no DOM scraping, no polling of saves.
//
// Only active while the Python panel is open: closing it detaches every
// listener and cancels pending work, so the closed panel costs nothing.

import { useCallback, useEffect, useRef, useState } from 'react'
import { parseProject, type SbProject } from '@/lib/coding/python/sb3'

export type BridgeStatus =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'webgl' }
  | { kind: 'error'; reason: string }

export interface EditorSnapshot {
  /** Bumps whenever the lesson or the editor iframe changes */
  generation: string
  /** Bumps on every fresh read */
  seq: number
  editing: { name: string; isStage: boolean } | null
  project: SbProject
}

interface ScratchVM {
  toJSON(): string
  editingTarget?: { isStage: boolean; getName(): string } | null
  runtime: { on(e: string, f: () => void): void; removeListener(e: string, f: () => void): void }
  on(e: string, f: () => void): void
  removeListener(e: string, f: () => void): void
}

const COALESCE_MS = 150
const CONNECT_TIMEOUT_MS = 25_000

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'))
  } catch {
    return false
  }
}

/** The VM, only when the iframe is our same-origin editor. */
function getVM(iframe: HTMLIFrameElement | null): ScratchVM | null {
  if (!iframe) return null
  try {
    const win = iframe.contentWindow as (Window & { vm?: ScratchVM }) | null
    if (!win) return null
    // Throws for a cross-origin frame; never touch anything that isn't ours.
    if (win.location.origin !== window.location.origin) return null
    if (!win.location.pathname.startsWith('/scratch/')) return null
    const vm = win.vm
    return vm && typeof vm.toJSON === 'function' && vm.runtime ? vm : null
  } catch {
    return null
  }
}

function readSnapshot(vm: ScratchVM, generation: string, seq: number): EditorSnapshot {
  const project = parseProject(vm.toJSON())
  const t = vm.editingTarget
  const editing = t ? { name: t.isStage ? 'Stage' : t.getName(), isStage: !!t.isStage } : null
  return { generation, seq, editing, project }
}

export function useEditorSnapshot(
  iframeRef: React.RefObject<HTMLIFrameElement>,
  open: boolean,
  generation: string,
) {
  const [snapshot, setSnapshot] = useState<EditorSnapshot | null>(null)
  const [status, setStatus] = useState<BridgeStatus>({ kind: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const genRef = useRef(generation)
  genRef.current = generation

  // A new lesson or a remounted editor must never show the previous code.
  useEffect(() => { setSnapshot(null) }, [generation])

  useEffect(() => {
    if (!open) { setStatus({ kind: 'idle' }); return }
    if (!webglAvailable()) { setStatus({ kind: 'webgl' }); return }

    let disposed = false
    let vm: ScratchVM | null = null
    let timer: ReturnType<typeof setTimeout> | null = null
    let poll: ReturnType<typeof setInterval> | null = null
    let seq = 0
    const myGen = generation
    setStatus({ kind: 'loading' })

    const refresh = () => {
      if (disposed || !vm || genRef.current !== myGen) return
      try {
        const snap = readSnapshot(vm, myGen, ++seq)
        if (!disposed && genRef.current === myGen) {
          setSnapshot(snap)
          setStatus({ kind: 'ready' })
        }
      } catch {
        // A half-loaded project can fail to serialize; the next event retries.
      }
    }
    const schedule = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(refresh, COALESCE_MS)
    }

    const attach = (found: ScratchVM) => {
      vm = found
      vm.runtime.on('PROJECT_CHANGED', schedule)
      vm.on('targetsUpdate', schedule)
      vm.on('workspaceUpdate', schedule)
      refresh() // fresh snapshot the moment the panel opens
    }

    const started = Date.now()
    const tryConnect = () => {
      const found = getVM(iframeRef.current)
      if (found) {
        if (poll) clearInterval(poll)
        poll = null
        attach(found)
      } else if (Date.now() - started > CONNECT_TIMEOUT_MS) {
        if (poll) clearInterval(poll)
        poll = null
        setStatus({ kind: 'error', reason: 'Scratch did not finish starting.' })
      }
    }
    tryConnect()
    if (!vm) poll = setInterval(tryConnect, 250)

    return () => {
      disposed = true
      if (timer) clearTimeout(timer)
      if (poll) clearInterval(poll)
      if (vm) {
        try {
          vm.runtime.removeListener('PROJECT_CHANGED', schedule)
          vm.removeListener('targetsUpdate', schedule)
          vm.removeListener('workspaceUpdate', schedule)
        } catch { /* the iframe may already be gone */ }
      }
    }
  // iframeRef is stable; attempt re-runs the effect for Retry.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, generation, attempt])

  const retry = useCallback(() => setAttempt(a => a + 1), [])
  return { snapshot: snapshot && snapshot.generation === generation ? snapshot : null, status, retry }
}
