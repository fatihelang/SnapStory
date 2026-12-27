import { FRAMES } from '../../data/frames'
import { layoutCounts } from '../../data/layouts'
import { PAPER_LIST } from '../../data/papers'
import { useEditorStore } from '../../store/useEditorStore'
import { Segmented } from '../ui/Segmented'
import { FrameThumb } from './FrameThumb'

export function FramePanel({ fontsReady }: { fontsReady: boolean }) {
  const design = useEditorStore((s) => s.design)
  const setPaper = useEditorStore((s) => s.setPaper)
  const setPhotoCount = useEditorStore((s) => s.setPhotoCount)
  const patchDesign = useEditorStore((s) => s.patchDesign)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Print size</p>
        <div className="grid grid-cols-2 gap-2">
          {PAPER_LIST.map((p) => (
            <button
              key={p.id}
              onClick={() => setPaper(p.id)}
              className={`rounded-2xl p-3 text-left transition active:scale-95 ${
                p.id === design.paper ? 'bg-peach' : 'bg-cream-200'
              }`}
            >
              <span className="block font-extrabold">{p.label}</span>
              <span className="text-sm text-ink-soft">{p.size}</span>
            </button>
          ))}
        </div>
      </div>

      <Segmented
        label="Photos in layout"
        value={design.photoCount}
        onChange={setPhotoCount}
        options={layoutCounts(design.paper).map((n) => ({ value: n, label: String(n) }))}
      />

      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Frame</p>
        <div className="grid grid-cols-2 gap-3">
          {FRAMES.map((f) => (
            <button
              key={f.id}
              onClick={() => patchDesign({ frameId: f.id })}
              className={`flex flex-col items-center gap-2 rounded-2xl p-2 transition active:scale-95 ${
                f.id === design.frameId ? 'bg-peach ring-2 ring-accent' : 'bg-cream-200'
              }`}
            >
              <FrameThumb design={design} frameId={f.id} fontsReady={fontsReady} />
              <span className="text-sm font-bold">{f.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
