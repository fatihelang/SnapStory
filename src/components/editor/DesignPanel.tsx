import { RotateCcw } from 'lucide-react'
import { getFrame } from '../../data/frames'
import { useEditorStore } from '../../store/useEditorStore'
import { useSessionStore } from '../../store/useSessionStore'

const SWATCHES = ['#7c3aed', '#e6d9fb', '#fffdf8', '#f9d3d0', '#fdebc8', '#cfe8d9', '#cfe0f3', '#ddd3f0', '#ffffff', '#26264a', '#1c1c1c']

const inputClass = 'h-12 w-full rounded-2xl bg-cream-200 px-4 font-bold outline-none focus:ring-2 focus:ring-accent'

export function DesignPanel() {
  const design = useEditorStore((s) => s.design)
  const selectedSlot = useEditorStore((s) => s.selectedSlot)
  const patchDesign = useEditorStore((s) => s.patchDesign)
  const assignPhoto = useEditorStore((s) => s.assignPhoto)
  const photos = useSessionStore((s) => s.photos)
  const current = design.backgroundColor ?? getFrame(design.frameId).background

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Background</p>
        <div className="flex flex-wrap items-center gap-2">
          {SWATCHES.map((c) => (
            <button
              key={c}
              onClick={() => patchDesign({ backgroundColor: c })}
              aria-label={`Background ${c}`}
              style={{ background: c }}
              className={`h-11 w-11 rounded-full border-2 active:scale-90 ${
                design.backgroundColor?.toLowerCase() === c ? 'border-accent' : 'border-cream-300'
              }`}
            />
          ))}
          <label className="relative h-11 w-11 cursor-pointer overflow-hidden rounded-full border-2 border-cream-300 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]">
            <input
              type="color"
              value={current.startsWith('#') ? current : '#ffffff'}
              onChange={(e) => patchDesign({ backgroundColor: e.target.value })}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Custom background colour"
            />
          </label>
        </div>
        {design.backgroundColor && (
          <button
            onClick={() => patchDesign({ backgroundColor: null })}
            className="mt-3 flex items-center gap-2 text-sm font-bold text-ink-soft"
          >
            <RotateCcw size={14} /> Use frame colour
          </button>
        )}
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-bold text-ink-soft">Title</span>
        <input
          className={inputClass}
          value={design.title}
          maxLength={30}
          onChange={(e) => patchDesign({ title: e.target.value })}
          placeholder="Add a title"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-bold text-ink-soft">Subtitle</span>
        <input
          className={inputClass}
          value={design.subtitle}
          maxLength={40}
          onChange={(e) => patchDesign({ subtitle: e.target.value })}
          placeholder="Add a subtitle"
        />
      </label>

      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Photo in slot</p>
        {selectedSlot === null ? (
          <p className="rounded-2xl bg-cream-200 p-3 text-sm text-ink-soft">Tap a photo on the canvas to swap it.</p>
        ) : (
          <>
            <p className="mb-2 text-sm font-bold">Slot {selectedSlot + 1}</p>
            <div className="grid grid-cols-2 gap-2">
              {photos.map((p, i) =>
                p ? (
                  <button
                    key={p.id}
                    onClick={() => assignPhoto(selectedSlot, i)}
                    aria-label={`Use photo ${i + 1}`}
                    className={`aspect-video overflow-hidden rounded-xl border-4 active:scale-95 ${
                      design.slotMap[selectedSlot] === i ? 'border-accent' : 'border-transparent'
                    }`}
                  >
                    <img src={p.src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ) : null,
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
