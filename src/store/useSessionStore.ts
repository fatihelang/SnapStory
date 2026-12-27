import { create } from 'zustand'
import type { CapturedPhoto, CountdownSeconds, ShotCount } from '../types'

interface SessionState {
  deviceId: string | null
  mirrored: boolean
  countdown: CountdownSeconds
  shotCount: ShotCount
  /** One slot per shot; null = not captured yet. */
  photos: (CapturedPhoto | null)[]
  setDeviceId: (id: string | null) => void
  setMirrored: (v: boolean) => void
  setCountdown: (v: CountdownSeconds) => void
  setShotCount: (v: ShotCount) => void
  setPhoto: (index: number, photo: CapturedPhoto | null) => void
  clearPhotos: () => void
}

const emptySlots = (n: number) => Array<CapturedPhoto | null>(n).fill(null)

export const useSessionStore = create<SessionState>((set) => ({
  deviceId: null,
  mirrored: true,
  countdown: 3,
  shotCount: 4,
  photos: emptySlots(4),
  setDeviceId: (deviceId) => set({ deviceId }),
  setMirrored: (mirrored) => set({ mirrored }),
  setCountdown: (countdown) => set({ countdown }),
  setShotCount: (shotCount) =>
    set((s) => ({
      shotCount,
      photos: Array.from({ length: shotCount }, (_, i) => s.photos[i] ?? null),
    })),
  setPhoto: (index, photo) =>
    set((s) => ({ photos: s.photos.map((p, i) => (i === index ? photo : p)) })),
  clearPhotos: () => set((s) => ({ photos: emptySlots(s.shotCount) })),
}))
