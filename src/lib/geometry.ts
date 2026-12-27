import type { FontOption } from './fonts'

/** Crop rectangle that makes an image cover a slot without stretching. */
export function coverCrop(imgW: number, imgH: number, slotW: number, slotH: number) {
  const imgRatio = imgW / imgH
  const slotRatio = slotW / slotH
  if (imgRatio > slotRatio) {
    const width = imgH * slotRatio
    return { x: (imgW - width) / 2, y: 0, width, height: imgH }
  }
  const height = imgW / slotRatio
  return { x: 0, y: (imgH - height) / 2, width: imgW, height }
}

interface PathCtx {
  beginPath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void
  closePath(): void
}

/** Pass newPath=false to add this rectangle to a path that is already being built. */
export function roundedRectPath(ctx: PathCtx, x: number, y: number, w: number, h: number, radius: number, newPath = true) {
  const r = Math.min(radius, w / 2, h / 2)
  if (newPath) ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

/** Relative luminance (0–1) of a #rrggbb colour. */
export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return 1
  const n = parseInt(m[1], 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

let measureCtx: CanvasRenderingContext2D | null = null

/** Largest font size (≤ maxSize) at which the text fits maxWidth on one line. */
export function fitFontSize(text: string, font: FontOption, maxWidth: number, maxSize: number): number {
  measureCtx ??= document.createElement('canvas').getContext('2d')
  if (!measureCtx || !text) return maxSize
  measureCtx.font = `${font.weight} 100px "${font.family}", serif`
  const width100 = measureCtx.measureText(text).width
  return width100 > 0 ? Math.min(maxSize, (maxWidth / width100) * 100) : maxSize
}
