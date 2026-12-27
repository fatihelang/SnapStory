import { getLayout } from '../data/layouts'
import { filterFor, resolveFilter } from '../data/filters'
import { renderSlotCanvas } from '../lib/filterPipeline'
import { useSessionStore } from '../store/useSessionStore'
import type { FilterState } from '../types/filters'
import type { Design } from '../types/templates'
import { useLoadedImages } from './useLoadedImages'

/** Per slot: the assigned photo, cropped to the slot and filtered with that photo's own filter (null until decoded). */
export function useSlotSources(design: Design, filters: FilterState[], quality: number): (HTMLCanvasElement | null)[] {
  const photos = useSessionStore((s) => s.photos)
  const loaded = useLoadedImages(photos)
  if (loaded.length === 0) return design.slotMap.map(() => null)

  const layout = getLayout(design.paper, design.photoCount)
  return design.slotMap.map((photoIndex, i) => {
    const idx = photoIndex % loaded.length
    const img = loaded[idx]
    const photo = photos[idx]
    const slot = layout.slots[i]
    if (!img || !photo || !slot) return null
    return renderSlotCanvas(img, photo.id, slot, resolveFilter(filterFor(filters, idx)), quality)
  })
}
