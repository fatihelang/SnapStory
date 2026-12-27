import { useEffect, useState, type DragEvent } from 'react'
import { Layer, Stage } from 'react-konva'
import { ArrowRight, Grid3x3, Redo2, Undo2, ZoomIn, ZoomOut, type LucideIcon } from 'lucide-react'
import { Composition } from '../components/composition/Composition'
import { ObjectsLayer } from '../components/composition/ObjectsLayer'
import { FramePanel } from '../components/editor/FramePanel'
import { GridOverlay } from '../components/editor/GridOverlay'
import { ObjectActions } from '../components/editor/ObjectActions'
import { ObjectTransformer } from '../components/editor/ObjectTransformer'
import { RightPanel } from '../components/editor/RightPanel'
import { STICKER_DRAG_TYPE } from '../components/editor/StickerPanel'
import { PAPERS } from '../data/papers'
import { useElementSize } from '../hooks/useElementSize'
import { useFontsReady } from '../hooks/useFontsReady'
import { useSlotSources } from '../hooks/useSlotSources'
import { useAppStore } from '../store/useAppStore'
import { GRID, useEditorStore } from '../store/useEditorStore'
import { useSessionStore } from '../store/useSessionStore'

type MobileTab = 'frames' | 'canvas' | 'edit'
const TABS: { id: MobileTab; label: string }[] = [
  { id: 'frames', label: 'Frames' },
  { id: 'canvas', label: 'Canvas' },
  { id: 'edit', label: 'Edit' },
]

function ToolButton({ icon: Icon, label, onClick, disabled, flat }: { icon: LucideIcon; label: string; onClick: () => void; disabled?: boolean; flat?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full active:scale-90 disabled:opacity-30 ${flat ? '' : 'bg-cream-50 shadow-sm'}`}
    >
      <Icon size={20} />
    </button>
  )
}

const panelClass = 'min-h-0 overflow-y-auto rounded-[2rem] bg-cream-50 p-4 shadow-sm'

export function EditorPage() {
  const next = useAppStore((s) => s.next)
  const shotCount = useSessionStore((s) => s.shotCount)
  const store = useEditorStore()
  const { design, objects, filters, selectedSlot, selectedObjectId, snapToGrid } = store
  const canUndo = store.past.length > 0
  const canRedo = store.future.length > 0
  const selectedKind = objects.find((o) => o.id === selectedObjectId)?.kind
  const fontsReady = useFontsReady()
  const [tab, setTab] = useState<MobileTab>('canvas')
  const [zoom, setZoom] = useState(1)
  const { ref, width, height } = useElementSize<HTMLDivElement>()

  const { initialize, removeObject, undo, redo } = store
  useEffect(() => initialize(shotCount), [initialize, shotCount])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,[contenteditable]')) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
        return
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
        return
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjectId) {
        e.preventDefault()
        removeObject(selectedObjectId)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedObjectId, removeObject, undo, redo])

  const paper = PAPERS[design.paper]
  const fitScale = Math.max(0.01, Math.min((width - 24) / paper.width, (height - 24) / paper.height))
  const scale = fitScale * zoom
  // Preview at roughly on-screen resolution (steps of 1/8 keep the cache stable while resizing).
  const quality = Math.min(1, Math.ceil(scale * (window.devicePixelRatio || 1) * 8) / 8)
  const images = useSlotSources(design, filters, quality)
  const show = (t: MobileTab) => (tab === t ? 'flex' : 'hidden') + ' lg:flex'

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    const id = e.dataTransfer.getData(STICKER_DRAG_TYPE)
    if (!id) return
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    store.addSticker(id, { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale })
  }

  return (
    <main className="flex h-full flex-col gap-3 px-4 pb-4">
      <nav className="flex gap-2 rounded-full bg-cream-200 p-1.5 lg:hidden">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`h-11 flex-1 rounded-full font-extrabold ${tab === t.id ? 'bg-accent text-white' : 'text-ink-soft'}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[17rem_1fr_19rem]">
        <aside className={`${panelClass} ${show('frames')} flex-col`}>
          <FramePanel fontsReady={fontsReady} />
        </aside>

        <section
          ref={ref}
          onPointerDown={(e) => e.target === e.currentTarget && store.clearSelection()}
          className={`${show('canvas')} min-h-0 overflow-auto rounded-[2rem] bg-cream-200/70`}
        >
          {width > 0 && (
            <div
              className="m-auto shrink-0 overflow-hidden rounded-lg shadow-2xl"
              onDragOver={(e) => e.dataTransfer.types.includes(STICKER_DRAG_TYPE) && e.preventDefault()}
              onDrop={onDrop}
            >
              <Stage
                width={paper.width * scale}
                height={paper.height * scale}
                scaleX={scale}
                scaleY={scale}
                onMouseDown={(e) => e.target === e.target.getStage() && store.clearSelection()}
                onTouchStart={(e) => e.target === e.target.getStage() && store.clearSelection()}
              >
                <Layer>
                  <Composition
                    design={design}
                    images={images}
                    fontsReady={fontsReady}
                    selectedSlot={selectedSlot}
                    onSelectSlot={store.selectSlot}
                  />
                  <ObjectsLayer
                    objects={objects}
                    fontsReady={fontsReady}
                    interactive
                    snap={snapToGrid}
                    grid={GRID}
                    onSelect={store.selectObject}
                    onChange={store.updateObject}
                  />
                </Layer>
                {snapToGrid && selectedObjectId && (
                  <Layer listening={false}>
                    <GridOverlay width={paper.width} height={paper.height} grid={GRID} />
                  </Layer>
                )}
                <Layer>
                  <ObjectTransformer selectedId={selectedObjectId} objects={objects} scale={scale} snap={snapToGrid} />
                </Layer>
              </Stage>
            </div>
          )}
        </section>

        <aside className={`${panelClass} ${show('edit')} flex-col`}>
          <RightPanel />
        </aside>
      </div>

      <footer className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-1">
          <ToolButton icon={Undo2} label="Undo" disabled={!canUndo} onClick={undo} />
          <ToolButton icon={Redo2} label="Redo" disabled={!canRedo} onClick={redo} />
          <div className="mx-1 flex shrink-0 items-center gap-1 rounded-full bg-cream-50 p-1 shadow-sm">
            <ToolButton icon={ZoomOut} label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} flat />
            <button onClick={() => setZoom(1)} aria-label="Reset zoom" className="w-14 text-sm font-extrabold">
              {Math.round(zoom * 100)}%
            </button>
            <ToolButton icon={ZoomIn} label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))} flat />
          </div>
          <button
            onClick={store.toggleSnap}
            aria-pressed={snapToGrid}
            className={`flex h-12 shrink-0 items-center gap-2 rounded-full px-4 font-extrabold active:scale-95 ${
              snapToGrid ? 'bg-peach' : 'bg-cream-200 text-ink-soft'
            }`}
          >
            <Grid3x3 size={18} /> Snap
          </button>
          {selectedObjectId && selectedKind && <ObjectActions id={selectedObjectId} kind={selectedKind} />}
        </div>
        <button
          onClick={next}
          className="flex h-14 shrink-0 items-center gap-2 rounded-full bg-accent px-8 text-lg font-extrabold text-white shadow-lg shadow-accent/30 active:scale-95"
        >
          Preview <ArrowRight size={22} />
        </button>
      </footer>
    </main>
  )
}
