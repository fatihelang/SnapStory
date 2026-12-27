import { useEffect, useState } from 'react'

const cache = new Map<string, HTMLImageElement>()

/** Loads an image once (shared cache); returns null until it is ready. */
export function useUrlImage(url: string | undefined) {
  const [, bump] = useState(0)
  useEffect(() => {
    if (!url || cache.has(url)) return
    let alive = true
    const el = new Image()
    el.onload = () => {
      cache.set(url, el)
      if (alive) bump((n) => n + 1)
    }
    el.src = url
    return () => {
      alive = false
    }
  }, [url])
  return url ? (cache.get(url) ?? null) : null
}

/** Resolves once the image is decoded and in the shared cache (used before exporting). */
export function preloadImage(url: string): Promise<HTMLImageElement> {
  const hit = cache.get(url)
  if (hit) return Promise.resolve(hit)
  return new Promise((resolve, reject) => {
    const el = new Image()
    el.onload = () => {
      cache.set(url, el)
      resolve(el)
    }
    el.onerror = () => reject(new Error('Could not load a sticker image.'))
    el.src = url
  })
}
