import { ArrowRight, Pencil } from 'lucide-react'
import { Layer, Stage } from 'react-konva'
import { Composition } from '../components/composition/Composition'
import { ObjectsLayer } from '../components/composition/ObjectsLayer'
import { filterFor, getPreset } from '../data/filters'
import { PAPERS } from '../data/papers'
import { useElementSize } from '../hooks/useElementSize'
import { useFontsReady } from '../hooks/useFontsReady'
import { useSlotSources } from '../hooks/useSlotSources'
import { useAppStore } from '../store/useAppStore'
import { useEditorStore } from '../store/useEditorStore'
import { useSessionStore } from '../store/useSessionStore'

export function PreviewPage() {
  const { design, objects, filters } = useEditorStore()
  const photoTotal = useSessionStore((s) => Math.max(s.photos.length, 1))
  const { back, next } = useAppStore()
  const fontsReady = useFontsReady()
  const { ref, width, height } = useElementSize<HTMLDivElement>()

  const paper = PAPERS[design.paper]
  const scale = Math.max(0.01, Math.min((width - 32) / paper.width, (height - 32) / paper.height))
  const quality = Math.min(1, Math.ceil(scale * (window.devicePixelRatio || 1) * 8) / 8)
  const images = useSlotSources(design, filters, quality)
  const stickers = objects.filter((o) => o.kind === 'sticker').length
  const texts = objects.length - stickers
  const filterNames = [...new Set(design.slotMap.map((p) => getPreset(filterFor(filters, p % photoTotal).presetId).name))]

  return (
    <main className="mx-auto grid h-full max-w-6xl grid-cols-1 gap-4 px-4 pb-4 lg:grid-cols-[1fr_20rem]">
      <div ref={ref} className="flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[2rem] bg-cream-200/70">
        {width > 0 && (
          <div className="overflow-hidden rounded-lg shadow-2xl">
            <Stage width={paper.width * scale} height={paper.height * scale} scaleX={scale} scaleY={scale} listening={false}>
              <Layer>
                <Composition design={design} images={images} fontsReady={fontsReady} />
                <ObjectsLayer objects={objects} fontsReady={fontsReady} />
              </Layer>
            </Stage>
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-5 rounded-[2rem] bg-cream-50 p-6 shadow-sm">
        <div>
          <h2 className="font-display text-3xl font-bold">Looking good!</h2>
          <p className="mt-1 text-ink-soft">This is exactly what will be saved.</p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="font-bold text-ink-soft">Size</dt>
          <dd className="font-bold">{paper.label} · {paper.size}</dd>
          <dt className="font-bold text-ink-soft">Image</dt>
          <dd className="font-bold">{paper.width} × {paper.height} px</dd>
          <dt className="font-bold text-ink-soft">{filterNames.length > 1 ? 'Filters' : 'Filter'}</dt>
          <dd className="font-bold">{filterNames.join(' · ')}</dd>
          <dt className="font-bold text-ink-soft">Extras</dt>
          <dd className="font-bold">{stickers} stickers · {texts} texts</dd>
        </dl>
        <div className="mt-auto flex flex-col gap-3">
          <button
            onClick={next}
            className="flex h-16 items-center justify-center gap-2 rounded-full bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/30 active:scale-95"
          >
            Save my photo <ArrowRight size={22} />
          </button>
          <button
            onClick={back}
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-cream-200 font-extrabold active:scale-95"
          >
            <Pencil size={18} /> Keep editing
          </button>
        </div>
      </aside>
    </main>
  )
}
