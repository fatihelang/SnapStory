// Stickers are plain SVG files: drop a new file into src/assets/stickers/<category>/ and it appears in the panel.
const urls = import.meta.glob('../assets/stickers/*/*.svg', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const raws = import.meta.glob('../assets/stickers/*/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export const STICKER_CATEGORIES = [
  { id: 'cute', label: 'Cute' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'flowers', label: 'Flowers' },
  { id: 'food', label: 'Food' },
  { id: 'stars', label: 'Stars' },
  { id: 'doodles', label: 'Doodles' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'typography', label: 'Typography' },
] as const

export type StickerCategoryId = (typeof STICKER_CATEGORIES)[number]['id']

export interface StickerDef {
  id: string
  category: string
  label: string
  url: string
  /** width / height */
  aspect: number
}

export const STICKERS: StickerDef[] = Object.entries(urls)
  .flatMap(([path, url]) => {
    const m = /stickers\/([^/]+)\/([^/]+)\.svg$/.exec(path)
    if (!m) return []
    const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(raws[path] ?? '')
    const aspect = vb ? Number(vb[1]) / Number(vb[2]) : 1
    return [{ id: `${m[1]}/${m[2]}`, category: m[1], label: m[2].replace(/-/g, ' '), url, aspect }]
  })
  .sort((a, b) => a.id.localeCompare(b.id))

export const getSticker = (id: string) => STICKERS.find((s) => s.id === id)
export const stickersIn = (category: string) => STICKERS.filter((s) => s.category === category)
