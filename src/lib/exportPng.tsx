import type Konva from 'konva'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Layer, Stage } from 'react-konva'
import { Composition } from '../components/composition/Composition'
import { ObjectsLayer } from '../components/composition/ObjectsLayer'
import { filterFor, resolveFilter } from '../data/filters'
import { getLayout } from '../data/layouts'
import { PAPERS } from '../data/papers'
import { getSticker } from '../data/stickers'
import { preloadImage } from '../hooks/useUrlImage'
import type { EditorObject } from '../types/objects'
import type { FilterState } from '../types/filters'
import type { CapturedPhoto } from '../types'
import type { Design } from '../types/templates'
import { renderSlotCanvas } from './filterPipeline'
import { loadFonts } from './fonts'
import { setPngDpi } from './pngDpi'

export interface ExportInput {
  design: Design
  objects: EditorObject[]
  /** One filter per captured photo. */
  filters: FilterState[]
  photos: (CapturedPhoto | null)[]
}

export const EXPORT_DPI = 300

function loadElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not read a captured photo.'))
    img.src = src
  })
}

/**
 * Renders the finished composition off-screen at full paper resolution (300 DPI) with the same
 * components the editor uses, so the file matches the preview. Captured photos are never modified.
 */
export async function exportPng({ design, objects, filters, photos }: ExportInput): Promise<Blob> {
  const paper = PAPERS[design.paper]
  const stickerUrls = new Set<string>()
  for (const o of objects) {
    const url = o.kind === 'sticker' ? getSticker(o.stickerId)?.url : undefined
    if (url) stickerUrls.add(url)
  }
  const [photoImages] = await Promise.all([
    Promise.all(photos.map((p) => (p ? loadElement(p.src) : null))),
    loadFonts(),
    ...[...stickerUrls].map(preloadImage),
  ])

  const layout = getLayout(design.paper, design.photoCount)
  const slotImages = design.slotMap.map((photoIndex, i) => {
    const idx = photoIndex % photos.length
    const img = photoImages[idx]
    const photo = photos[idx]
    const slot = layout.slots[i]
    return img && photo && slot ? renderSlotCanvas(img, photo.id, slot, resolveFilter(filterFor(filters, idx)), 1) : null
  })

  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-100000px;top:0;pointer-events:none'
  document.body.appendChild(host)
  const root = createRoot(host)
  const stageRef: { current: Konva.Stage | null } = { current: null }
  try {
    flushSync(() =>
      root.render(
        <Stage ref={(s) => void (stageRef.current = s)} width={paper.width} height={paper.height}>
          <Layer>
            <Composition design={design} images={slotImages} fontsReady />
            <ObjectsLayer objects={objects} fontsReady />
          </Layer>
        </Stage>,
      ),
    )
    const stage = stageRef.current
    if (!stage) throw new Error('Could not prepare the image.')
    stage.draw()
    const blob = await stage.toBlob({ pixelRatio: 1, mimeType: 'image/png' })
    if (!(blob instanceof Blob)) throw new Error('Could not create the PNG.')
    return await setPngDpi(blob, EXPORT_DPI)
  } finally {
    root.unmount()
    host.remove()
  }
}
