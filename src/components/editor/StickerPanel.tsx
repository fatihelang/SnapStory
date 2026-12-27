import { useState } from 'react'
import { STICKER_CATEGORIES, stickersIn } from '../../data/stickers'
import { useEditorStore } from '../../store/useEditorStore'

export const STICKER_DRAG_TYPE = 'application/x-photobooth-sticker'

export function StickerPanel() {
  const [category, setCategory] = useState<string>(STICKER_CATEGORIES[0].id)
  const addSticker = useEditorStore((s) => s.addSticker)

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {STICKER_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`h-11 shrink-0 rounded-full px-4 font-extrabold active:scale-95 ${
              c.id === category ? 'bg-accent text-white' : 'bg-cream-200 text-ink-soft'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-ink-soft">Tap a sticker to add it, or drag it onto the photo.</p>
      <div className="grid grid-cols-3 gap-2">
        {stickersIn(category).map((s) => (
          <button
            key={s.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData(STICKER_DRAG_TYPE, s.id)}
            onClick={() => addSticker(s.id)}
            aria-label={`Add ${s.label} sticker`}
            className="flex aspect-square items-center justify-center rounded-2xl bg-cream-200 p-2 transition active:scale-90"
          >
            <img src={s.url} alt={s.label} draggable={false} className="max-h-full max-w-full object-contain" />
          </button>
        ))}
      </div>
    </div>
  )
}
