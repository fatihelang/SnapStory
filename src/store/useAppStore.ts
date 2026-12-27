import { create } from 'zustand'
import { PAGE_ORDER, type Page } from '../types'

interface AppState {
  page: Page
  goTo: (page: Page) => void
  next: () => void
  back: () => void
  resetSession: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  page: 'welcome',
  goTo: (page) => set({ page }),
  next: () => {
    const i = PAGE_ORDER.indexOf(get().page)
    set({ page: PAGE_ORDER[Math.min(i + 1, PAGE_ORDER.length - 1)] })
  },
  back: () => {
    const i = PAGE_ORDER.indexOf(get().page)
    set({ page: PAGE_ORDER[Math.max(i - 1, 0)] })
  },
  resetSession: () => set({ page: 'welcome' }),
}))
