import { AlignCenter, AlignLeft, AlignRight, Type, type LucideIcon } from 'lucide-react'
import { FONTS } from '../../lib/fonts'
import { useEditorStore } from '../../store/useEditorStore'
import type { ObjectPatch, TextAlign, TextObject } from '../../types/objects'
import { ColorSwatches } from '../ui/ColorSwatches'
import { Slider } from '../ui/Slider'

const TEXT_COLORS = ['#2b2140', '#ffffff', '#e5675c', '#f4b942', '#7cc79a', '#6aa7e0', '#a48fd6', '#f48fb1', '#1c1c1c']
const ALIGNS: { value: TextAlign; icon: LucideIcon; label: string }[] = [
  { value: 'left', icon: AlignLeft, label: 'Align left' },
  { value: 'center', icon: AlignCenter, label: 'Align centre' },
  { value: 'right', icon: AlignRight, label: 'Align right' },
]

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex h-12 flex-1 items-center justify-center rounded-2xl font-extrabold active:scale-95 ${
        on ? 'bg-accent text-white' : 'bg-cream-200 text-ink-soft'
      }`}
    >
      {label}: {on ? 'On' : 'Off'}
    </button>
  )
}

function TextControls({ t }: { t: TextObject }) {
  const updateObject = useEditorStore((s) => s.updateObject)
  // `key` lets rapid edits of the same property (typing, sliders) undo as one step.
  const set = (patch: ObjectPatch, key?: string) => updateObject(t.id, patch, key && `${t.id}:${key}`)

  return (
    <div className="flex flex-col gap-5">
      <label className="block">
        <span className="mb-2 block text-sm font-bold text-ink-soft">Text</span>
        <textarea
          value={t.text}
          rows={2}
          maxLength={80}
          onChange={(e) => set({ text: e.target.value }, 'text')}
          placeholder="Type something"
          className="w-full resize-none rounded-2xl bg-cream-200 p-3 font-bold outline-none focus:ring-2 focus:ring-accent"
        />
      </label>

      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Font</p>
        <div className="grid grid-cols-2 gap-2">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => set({ fontId: f.id })}
              style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight }}
              className={`h-12 rounded-2xl text-lg active:scale-95 ${t.fontId === f.id ? 'bg-peach ring-2 ring-accent' : 'bg-cream-200'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Slider label="Size" min={20} max={320} value={Math.round(t.fontSize)} onChange={(v) => set({ fontSize: v }, 'size')} />

      <div>
        <p className="mb-2 text-sm font-bold text-ink-soft">Alignment</p>
        <div className="flex gap-2 rounded-full bg-cream-200 p-1.5">
          {ALIGNS.map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              onClick={() => set({ align: value })}
              aria-label={label}
              aria-pressed={t.align === value}
              className={`flex h-11 flex-1 items-center justify-center rounded-full active:scale-95 ${
                t.align === value ? 'bg-accent text-white' : 'text-ink-soft'
              }`}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>
      </div>

      <ColorSwatches label="Colour" value={t.color} colors={TEXT_COLORS} onChange={(c) => set({ color: c }, 'color')} />

      <div className="flex flex-col gap-3">
        <Toggle label="Outline" on={t.outlineEnabled} onClick={() => set({ outlineEnabled: !t.outlineEnabled })} />
        {t.outlineEnabled && (
          <>
            <ColorSwatches
              label="Outline colour"
              value={t.outlineColor}
              colors={TEXT_COLORS}
              onChange={(c) => set({ outlineColor: c }, 'outlineColor')}
            />
            <Slider
              label="Outline width"
              min={1}
              max={60}
              value={Math.round(t.outlineWidth)}
              onChange={(v) => set({ outlineWidth: v }, 'outlineWidth')}
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Toggle label="Shadow" on={t.shadowEnabled} onClick={() => set({ shadowEnabled: !t.shadowEnabled })} />
        {t.shadowEnabled && (
          <Slider
            label="Shadow softness"
            min={0}
            max={80}
            value={Math.round(t.shadowBlur)}
            onChange={(v) => set({ shadowBlur: v }, 'shadowBlur')}
          />
        )}
      </div>
    </div>
  )
}

export function TextPanel() {
  const addText = useEditorStore((s) => s.addText)
  const selected = useEditorStore((s) => s.objects.find((o) => o.id === s.selectedObjectId))
  return (
    <div className="flex flex-col gap-5">
      <button
        onClick={addText}
        className="flex h-14 items-center justify-center gap-2 rounded-full bg-accent text-lg font-extrabold text-white shadow-lg shadow-accent/30 active:scale-95"
      >
        <Type size={22} /> Add text
      </button>
      {selected?.kind === 'text' ? (
        <TextControls t={selected} />
      ) : (
        <p className="rounded-2xl bg-cream-200 p-3 text-sm text-ink-soft">
          Add a text, or tap one on the photo to edit it. Drag to move it, and use the handles to resize and rotate.
        </p>
      )}
    </div>
  )
}
