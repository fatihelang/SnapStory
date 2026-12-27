import { useEffect, useState } from 'react'
import { Download, Loader2, PencilLine, RefreshCw, RotateCcw, TriangleAlert } from 'lucide-react'
import { PAPERS } from '../data/papers'
import { EXPORT_DPI, exportPng } from '../lib/exportPng'
import { startOver } from '../lib/startOver'
import { useAppStore } from '../store/useAppStore'
import { useEditorStore } from '../store/useEditorStore'
import { useSessionStore } from '../store/useSessionStore'

type State =
  | { status: 'rendering' }
  | { status: 'done'; url: string; bytes: number; width: number; height: number }
  | { status: 'error'; message: string }

const pad = (n: number) => String(n).padStart(2, '0')
function fileName() {
  const d = new Date()
  return `snapstory-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`
}

export function ExportPage() {
  const paper = PAPERS[useEditorStore((s) => s.design.paper)]
  const [state, setState] = useState<State>({ status: 'rendering' })
  const [attempt, setAttempt] = useState(0)
  const [name] = useState(fileName)

  useEffect(() => {
    let alive = true
    let url: string | null = null
    const { design, objects, filters } = useEditorStore.getState()
    const { photos } = useSessionStore.getState()
    exportPng({ design, objects, filters, photos })
      .then(async (blob) => {
        const bitmap = await createImageBitmap(blob)
        url = URL.createObjectURL(blob)
        if (alive) setState({ status: 'done', url, bytes: blob.size, width: bitmap.width, height: bitmap.height })
        bitmap.close()
      })
      .catch((e: unknown) => alive && setState({ status: 'error', message: e instanceof Error ? e.message : 'Export failed.' }))
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [attempt])

  return (
    <main className="mx-auto grid h-full max-w-6xl grid-cols-1 gap-4 overflow-y-auto px-4 pb-4 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-h-[24rem] items-center justify-center rounded-[2rem] bg-cream-200/70 p-4">
        {state.status === 'rendering' && (
          <div className="flex flex-col items-center gap-3 text-ink-soft">
            <Loader2 className="animate-spin" size={40} />
            <p className="font-bold">Creating your photo…</p>
          </div>
        )}
        {state.status === 'error' && (
          <div className="flex max-w-sm flex-col items-center gap-4 text-center">
            <TriangleAlert size={40} className="text-accent-dark" />
            <p className="font-bold">{state.message}</p>
            <button
              onClick={() => {
                setState({ status: 'rendering' })
                setAttempt((a) => a + 1)
              }}
              className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-extrabold text-white active:scale-95"
            >
              <RefreshCw size={18} /> Try again
            </button>
          </div>
        )}
        {state.status === 'done' && (
          <img
            src={state.url}
            alt="Your finished photo"
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
            style={{ aspectRatio: `${paper.width} / ${paper.height}` }}
          />
        )}
      </div>

      <aside className="flex flex-col gap-5 rounded-[2rem] bg-cream-50 p-6 shadow-sm">
        <div>
          <h2 className="font-display text-3xl font-bold">{state.status === 'done' ? 'All set!' : 'Almost there'}</h2>
          <p className="mt-1 text-ink-soft">Your photo is saved as a PNG file.</p>
        </div>
        {state.status === 'done' && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="font-bold text-ink-soft">File</dt>
            <dd className="break-all font-bold">{name}</dd>
            <dt className="font-bold text-ink-soft">Image</dt>
            <dd className="font-bold">{state.width} × {state.height} px</dd>
            <dt className="font-bold text-ink-soft">Print</dt>
            <dd className="font-bold">{paper.size} at {EXPORT_DPI} DPI</dd>
            <dt className="font-bold text-ink-soft">File size</dt>
            <dd className="font-bold">{(state.bytes / 1024 / 1024).toFixed(1)} MB</dd>
          </dl>
        )}
        <div className="mt-auto flex flex-col gap-3">
          {state.status === 'done' ? (
            <a
              href={state.url}
              download={name}
              className="flex h-16 items-center justify-center gap-2 rounded-full bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/30 active:scale-95"
            >
              <Download size={22} /> Download PNG
            </a>
          ) : (
            <span className="flex h-16 items-center justify-center rounded-full bg-cream-200 text-xl font-extrabold text-ink-soft opacity-60">
              Download PNG
            </span>
          )}
          <button
            onClick={() => useAppStore.getState().goTo('editor')}
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-cream-200 font-extrabold active:scale-95"
          >
            <PencilLine size={18} /> Back to editing
          </button>
          <button
            onClick={startOver}
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-ink font-extrabold text-cream-50 active:scale-95"
          >
            <RotateCcw size={18} /> New session
          </button>
        </div>
      </aside>
    </main>
  )
}
