import type { FilterParams } from '../types/filters'
import { coverCrop } from './geometry'

const cache = new Map<string, HTMLCanvasElement>()
const MAX_CACHE = 80

function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Deterministic noise in [0,1) so grain looks identical in preview and export. */
function noise(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const isNeutral = (p: FilterParams) =>
  p.brightness === 0 && p.contrast === 0 && p.saturation === 0 && p.warmth === 0 && p.grain === 0 &&
  p.vignette === 0 && p.grayscale === 0 && p.sepia === 0 && p.fade === 0 && p.glow === 0 &&
  p.tint[0] === 0 && p.tint[1] === 0 && p.tint[2] === 0

function addGlow(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, w: number, h: number, amount: number) {
  // Cheap, cross-browser blur: shrink then stretch back, and screen it over the picture.
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(w / 12))
  small.height = Math.max(1, Math.round(h / 12))
  small.getContext('2d')?.drawImage(canvas, 0, 0, small.width, small.height)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = amount * 0.6
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, w, h)
  ctx.restore()
}

function applyPixels(ctx: CanvasRenderingContext2D, w: number, h: number, p: FilterParams, seed: number, cell: number) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const bAdd = p.brightness * 1.28
  const C = p.contrast * 2.55
  const cf = (259 * (C + 255)) / (255 * (259 - C))
  const sat = 1 + p.saturation / 100
  const wr = p.warmth * 0.4
  const wg = p.warmth * 0.1
  const wb = -p.warmth * 0.4
  const vig = (p.vignette / 100) * 0.85
  const amp = (p.grain / 100) * 90
  const [tr, tg, tb] = p.tint

  for (let y = 0; y < h; y++) {
    const ny = ((y + 0.5) / h - 0.5) * 2
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let r = d[i], g = d[i + 1], b = d[i + 2]

      if (p.grayscale > 0) {
        const l = 0.299 * r + 0.587 * g + 0.114 * b
        r += (l - r) * p.grayscale; g += (l - g) * p.grayscale; b += (l - b) * p.grayscale
      }
      if (p.sepia > 0) {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b
        const sg = 0.349 * r + 0.686 * g + 0.168 * b
        const sb = 0.272 * r + 0.534 * g + 0.131 * b
        r += (sr - r) * p.sepia; g += (sg - g) * p.sepia; b += (sb - b) * p.sepia
      }
      if (p.fade > 0) {
        const k = 1 - p.fade, lift = p.fade * 80
        r = r * k + lift; g = g * k + lift; b = b * k + lift
      }
      r += tr + wr + bAdd; g += tg + wg + bAdd; b += tb + wb + bAdd
      r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128
      if (sat !== 1) {
        const l = 0.299 * r + 0.587 * g + 0.114 * b
        r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat
      }
      if (vig > 0) {
        const nx = ((x + 0.5) / w - 0.5) * 2
        const t = Math.min(1, Math.max(0, (Math.sqrt(nx * nx + ny * ny) / 1.4142 - 0.35) / 0.65))
        const m = 1 - vig * t * t * (3 - 2 * t)
        r *= m; g *= m; b *= m
      }
      if (amp > 0) {
        const n = (noise((x / cell) | 0, (y / cell) | 0, seed) - 0.5) * amp
        r += n; g += n; b += n
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b // Uint8ClampedArray clamps for us
    }
  }
  ctx.putImageData(img, 0, 0)
}

/**
 * Crops a photo to cover a slot and applies the filter, at `quality` × the slot's paper pixels
 * (use 1 for export). The source image is never modified; results are cached.
 */
export function renderSlotCanvas(
  img: HTMLImageElement,
  photoId: string,
  slot: { w: number; h: number },
  params: FilterParams,
  quality: number,
): HTMLCanvasElement {
  const w = Math.max(1, Math.round(slot.w * quality))
  const h = Math.max(1, Math.round(slot.h * quality))
  const key = `${photoId}|${w}x${h}|${JSON.stringify(params)}`
  const hit = cache.get(key)
  if (hit) {
    cache.delete(key)
    cache.set(key, hit)
    return hit
  }

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Could not create a drawing context.')
  ctx.imageSmoothingQuality = 'high'
  const c = coverCrop(img.naturalWidth, img.naturalHeight, w, h)
  ctx.drawImage(img, c.x, c.y, c.width, c.height, 0, 0, w, h)

  if (params.glow > 0) addGlow(ctx, canvas, w, h, params.glow)
  if (!isNeutral(params)) applyPixels(ctx, w, h, params, hashString(photoId), Math.max(1, Math.round(2 * quality)))

  cache.set(key, canvas)
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value as string)
  return canvas
}
