import { useEditorStore, type RightTab } from '../../store/useEditorStore'
import { DesignPanel } from './DesignPanel'
import { FilterPanel } from './FilterPanel'
import { StickerPanel } from './StickerPanel'
import { TextPanel } from './TextPanel'

const TABS: { id: RightTab; label: string }[] = [
  { id: 'design', label: 'Design' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'text', label: 'Text' },
  { id: 'filters', label: 'Filters' },
]

export function RightPanel() {
  const tab = useEditorStore((s) => s.rightTab)
  const setTab = useEditorStore((s) => s.setRightTab)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 rounded-full bg-cream-200 p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`h-11 flex-1 rounded-full text-sm font-extrabold ${tab === t.id ? 'bg-accent text-white' : 'text-ink-soft'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'design' && <DesignPanel />}
      {tab === 'stickers' && <StickerPanel />}
      {tab === 'text' && <TextPanel />}
      {tab === 'filters' && <FilterPanel />}
    </div>
  )
}
