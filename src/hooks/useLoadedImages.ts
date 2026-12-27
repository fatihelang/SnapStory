import { useEffect, useState } from 'react'
import type { CapturedPhoto } from '../types'

const cache = new Map<string, HTMLImageElement>()

/** Decodes captured photos into HTMLImageElements (null until ready). Index-aligned with the input. */
export function useLoadedImages(photos: (CapturedPhoto | null)[]) {
  const [, bump] = useState(0)
  const key = photos.map((p) => p?.id ?? '-').join('|')

  useEffect(() => {
    let alive = true
    for (const p of photos) {
      if (!p || cache.has(p.id)) continue
      const img = new Image()
      img.onload = () => {
        cache.set(p.id, img)
        if (alive) bump((n) => n + 1)
      }
      img.src = p.src
    }
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return photos.map((p) => (p ? (cache.get(p.id) ?? null) : null))
}
