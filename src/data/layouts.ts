import type { LayoutDef, PaperId, Rect } from '../types/templates'

function grid(area: Rect, cols: number, rows: number, gap: number): Rect[] {
  const w = (area.w - gap * (cols - 1)) / cols
  const h = (area.h - gap * (rows - 1)) / rows
  const out: Rect[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push({ x: area.x + c * (w + gap), y: area.y + r * (h + gap), w, h })
    }
  }
  return out
}

const STRIP_AREA: Rect = { x: 40, y: 40, w: 520, h: 1490 }
const STRIP_FOOTER: Rect = { x: 40, y: 1550, w: 520, h: 210 }
const PRINT_AREA: Rect = { x: 80, y: 60, w: 1040, h: 1430 }
const PRINT_FOOTER: Rect = { x: 80, y: 1510, w: 1040, h: 240 }

const strip = (count: number): LayoutDef => ({
  id: `strip-2x6-${count}`,
  paper: 'strip-2x6',
  photoCount: count,
  slots: grid(STRIP_AREA, 1, count, 30),
  footer: STRIP_FOOTER,
})

const print = (count: number, slots: Rect[]): LayoutDef => ({
  id: `print-4x6-${count}`,
  paper: 'print-4x6',
  photoCount: count,
  slots,
  footer: PRINT_FOOTER,
})

export const LAYOUTS: LayoutDef[] = [
  strip(2),
  strip(3),
  strip(4),
  print(2, grid(PRINT_AREA, 1, 2, 30)),
  print(3, [
    { x: 80, y: 60, w: 1040, h: 800 },
    { x: 80, y: 890, w: 505, h: 600 },
    { x: 615, y: 890, w: 505, h: 600 },
  ]),
  print(4, grid(PRINT_AREA, 2, 2, 30)),
  print(6, grid(PRINT_AREA, 2, 3, 30)),
]

export const getLayout = (paper: PaperId, count: number): LayoutDef =>
  LAYOUTS.find((l) => l.paper === paper && l.photoCount === count) ?? LAYOUTS[0]

export const layoutCounts = (paper: PaperId): number[] =>
  LAYOUTS.filter((l) => l.paper === paper).map((l) => l.photoCount)
