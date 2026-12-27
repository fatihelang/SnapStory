import { useMemo } from 'react'
import { Copy, Layers, RotateCcw } from 'lucide-react'
import { ADJUSTMENTS, FILTER_PRESETS, filterFor, getPreset, resolveFilter } from '../../data/filters'
import { useLoadedImages } from '../../hooks/useLoadedImages'
import { renderSlotCanvas } from '../../lib/filterPipeline'
import { useEditorStore } from '../../store/useEditorStore'
import { useSessionStore } from '../../store/useSessionStore'
import { Slider } from '../ui/Slider'

const THUMB = { w: 120, h: 90 }
const CHIP = { w: 96, h: 72 }

/** renderSlotCanvas returns the same canvas while its result is cached, so encode each canvas only once. */
const urls = new WeakMap<HTMLCanvasElement, string>()
function toUrl(canvas: HTMLCanvasElement): string {
  let url = urls.get(canvas)
  if (!url) {
    url = canvas.toDataURL('image/jpeg', 0.8)
    urls.set(canvas, url)
  }
  return url
}

const chipClass = (active: boolean) =>
  `flex min-w-0 flex-col items-center gap-1 rounded-2xl p-1.5 transition active:scale-95 ${
    active ? 'bg-peach ring-2 ring-accent' : 'bg-cream-200'
  }`

export function FilterPanel() {
  const filters = useEditorStore((s) => s.filters)
  const target = useEditorStore((s) => s.filterTarget)
  const slotMap = useEditorStore((s) => s.design.slotMap)
  const setFilterTarget = useEditorStore((s) => s.setFilterTarget)
  const setFilterPreset = useEditorStore((s) => s.setFilterPreset)
  const setAdjustment = useEditorStore((s) => s.setAdjustment)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)
  const copyFilterToAll = useEditorStore((s) => s.copyFilterToAll)
  const photos = useSessionStore((s) => s.photos)
  const images = useLoadedImages(photos)
  const photoTotal = Math.max(photos.length, 1)

  // Photos the controls below act on: every photo, or the one shown in the chosen slot.
  const targetPhotos =
    target === 'all' ? Array.from({ length: photoTotal }, (_, i) => i) : [(slotMap[target] ?? 0) % photoTotal]
  const first = targetPhotos[0] ?? 0
  const current = filterFor(filters, first)
  const sample = photos[first] ?? null
  const sampleImg = images[first] ?? null

  // Each preset previewed on the targeted photo at its own default look.
  const thumbs = useMemo(
    () =>
      FILTER_PRESETS.map((p) =>
        sample && sampleImg
          ? toUrl(renderSlotCanvas(sampleImg, sample.id, THUMB, resolveFilter({ presetId: p.id, adjust: p.adjust }), 1))
          : null,
      ),
    [sampleImg, sample],
  )

  // One chip per slot on the strip, showing that photo with its current filter.
  const chips = slotMap.map((p) => {
    const idx = p % photoTotal
    const photo = photos[idx]
    const img = images[idx]
    return photo && img ? toUrl(renderSlotCanvas(img, photo.id, CHIP, resolveFilter(filterFor(filters, idx)), 1)) : null
  })

  const modified = targetPhotos.some((i) => {
    const f = filterFor(filters, i)
    const base = getPreset(f.presetId).adjust
    return ADJUSTMENTS.some((a) => f.adjust[a.key] !== base[a.key])
  })

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-ink-soft">Apply to</p>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${chips.length + 1}, minmax(0, 1fr))` }}>
          <button onClick={() => setFilterTarget('all')} aria-pressed={target === 'all'} className={chipClass(target === 'all')}>
            <span className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-cream-300">
              <Layers size={20} />
            </span>
            <span className="text-xs font-bold">All</span>
          </button>
          {chips.map((url, slot) => (
            <button
              key={slot}
              onClick={() => setFilterTarget(slot)}
              aria-pressed={target === slot}
              aria-label={`Photo ${slot + 1}`}
              className={chipClass(target === slot)}
            >
              <span className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-cream-300">
                {url && <img src={url} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="text-xs font-bold">{slot + 1}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-soft">
          {target === 'all'
            ? 'Changes apply to every photo. Pick one photo to give it its own look.'
            : `Only photo ${target + 1} changes. Tapping a photo on the strip selects it too.`}
        </p>
        {target !== 'all' && (
          <button onClick={copyFilterToAll} className="flex items-center gap-2 self-start text-sm font-bold text-accent-dark">
            <Copy size={14} /> Use this look on all photos
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {FILTER_PRESETS.map((p, i) => {
          const active = targetPhotos.every((idx) => filterFor(filters, idx).presetId === p.id)
          return (
            <button
              key={p.id}
              onClick={() => setFilterPreset(p.id)}
              aria-pressed={active}
              className={`flex flex-col items-center gap-1 rounded-2xl p-1.5 transition active:scale-95 ${
                active ? 'bg-peach ring-2 ring-accent' : 'bg-cream-200'
              }`}
            >
              <span className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-cream-300">
                {thumbs[i] && <img src={thumbs[i]} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="text-center text-xs font-bold leading-tight">{p.name}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2">
        {ADJUSTMENTS.map((a) => (
          <Slider
            key={a.key}
            label={a.label}
            min={a.min}
            max={a.max}
            value={current.adjust[a.key]}
            onChange={(v) => setAdjustment(a.key, v)}
          />
        ))}
        {modified && (
          <button onClick={resetAdjustments} className="flex items-center gap-2 self-start text-sm font-bold text-ink-soft">
            <RotateCcw size={14} /> Reset sliders
          </button>
        )}
      </div>
    </div>
  )
}
