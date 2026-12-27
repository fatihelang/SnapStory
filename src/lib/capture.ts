import type { CapturedPhoto } from '../types'

/** Grabs the current video frame at native resolution. Mirrors it if requested so it matches the preview. */
export function captureFrame(video: HTMLVideoElement, mirrored: boolean): CapturedPhoto {
  const width = video.videoWidth
  const height = video.videoHeight
  if (!width || !height) throw new Error('The camera has not produced a frame yet.')

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not create a drawing context.')
  if (mirrored) {
    ctx.translate(width, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, 0, 0, width, height)
  return {
    id: crypto.randomUUID(),
    src: canvas.toDataURL('image/jpeg', 0.95),
    width,
    height,
  }
}
