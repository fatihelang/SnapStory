import { create } from 'zustand'
import { filterFor, getPreset, initialFilter } from '../data/filters'
import { layoutCounts } from '../data/layouts'
import { PAPERS } from '../data/papers'
import { getSticker } from '../data/stickers'
import type { EditorObject, ObjectPatch, StickerObject, TextObject } from '../types/objects'
import type { Adjustments, FilterId, FilterState } from '../types/filters'
import type { Design, PaperId } from '../types/templates'
import { useSessionStore } from './useSessionStore'

const defaultSlotMap = (slots: number) => {
  const photos = Math.max(useSessionStore.getState().photos.length, 1)
  return Array.from({ length: slots }, (_, i) => i % photos)
}

const initialDesign = (): Design => ({
  paper: 'strip-2x6',
  photoCount: 4,
  frameId: 'violet-pop',
  backgroundColor: null,
  title: 'Best Day Ever',
  subtitle: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  slotMap: defaultSlotMap(4),
})

export type LayerMove = 'forward' | 'backward' | 'front' | 'back'
export type RightTab = 'design' | 'stickers' | 'text' | 'filters'
/** Which photo(s) a filter edit applies to: a slot on the strip, or every photo. */
export type FilterTarget = number | 'all'

/** Everything the user can undo. Photos and UI state are not part of it. */
interface Doc {
  design: Design
  objects: EditorObject[]
  /** One filter per captured photo (index = photo index, not slot). */
  filters: FilterState[]
}

interface EditorState extends Doc {
  past: Doc[]
  future: Doc[]
  initialized: boolean
  selectedSlot: number | null
  selectedObjectId: string | null
  snapToGrid: boolean
  rightTab: RightTab
  filterTarget: FilterTarget

  initialize: (shotCount: number) => void
  patchDesign: (patch: Partial<Design>) => void
  setPaper: (paper: PaperId) => void
  setPhotoCount: (count: number) => void
  assignPhoto: (slot: number, photoIndex: number) => void

  addSticker: (stickerId: string, at?: { x: number; y: number }) => void
  addText: () => void
  /** `key` merges rapid consecutive edits (typing, slider drags) into one undo step. */
  updateObject: (id: string, patch: ObjectPatch, key?: string) => void
  removeObject: (id: string) => void
  duplicateObject: (id: string) => void
  flipObject: (id: string) => void
  moveObject: (id: string, move: LayerMove) => void

  setFilterPreset: (id: FilterId) => void
  setAdjustment: (key: keyof Adjustments, value: number) => void
  resetAdjustments: () => void
  setFilterTarget: (target: FilterTarget) => void
  /** Copies the targeted photo's filter to every photo. */
  copyFilterToAll: () => void

  undo: () => void
  redo: () => void
  /** Back to a blank editor for the next customer. */
  reset: () => void

  selectSlot: (slot: number) => void
  selectObject: (id: string) => void
  clearSelection: () => void
  toggleSnap: () => void
  setRightTab: (tab: RightTab) => void
}

export const GRID = 30
const MAX_HISTORY = 100
const COALESCE_MS = 1000

const snap = (s: Doc): Doc => ({ design: s.design, objects: s.objects, filters: s.filters })

const photoTotal = () => Math.max(useSessionStore.getState().photos.length, 1)
const freshFilters = (n = photoTotal()): FilterState[] => Array.from({ length: n }, () => initialFilter())

/** Photo indices a filter edit applies to right now. */
function filterTargets(s: EditorState): number[] {
  const n = photoTotal()
  if (s.filterTarget === 'all') return Array.from({ length: n }, (_, i) => i)
  return [(s.design.slotMap[s.filterTarget] ?? 0) % n]
}

/** Applies `fn` to the filter of every targeted photo; other photos keep theirs. */
function patchFilters(s: EditorState, fn: (f: FilterState) => FilterState): FilterState[] {
  const targets = new Set(filterTargets(s))
  const n = Math.max(photoTotal(), s.filters.length)
  return Array.from({ length: n }, (_, i) => {
    const f = filterFor(s.filters, i)
    return targets.has(i) ? fn(f) : f
  })
}

let lastKey: string | null = null
let lastTime = 0

/** History bookkeeping to spread into a set() call before applying a change. */
function record(s: EditorState, key?: string): Pick<EditorState, 'past' | 'future'> {
  const now = Date.now()
  const merge = key !== undefined && key === lastKey && now - lastTime < COALESCE_MS
  lastKey = key ?? null
  lastTime = now
  if (merge) return { past: s.past, future: s.future }
  return { past: [...s.past, snap(s)].slice(-MAX_HISTORY), future: [] }
}

function restore(s: EditorState, doc: Doc): Partial<EditorState> {
  return {
    ...doc,
    selectedObjectId: doc.objects.some((o) => o.id === s.selectedObjectId) ? s.selectedObjectId : null,
    selectedSlot: s.selectedSlot !== null && s.selectedSlot < doc.design.photoCount ? s.selectedSlot : null,
    filterTarget: s.filterTarget === 'all' || s.filterTarget < doc.design.photoCount ? s.filterTarget : 'all',
  }
}

const freshState = () => ({
  design: initialDesign(),
  objects: [] as EditorObject[],
  filters: freshFilters(),
  past: [] as Doc[],
  future: [] as Doc[],
  initialized: false,
  selectedSlot: null,
  selectedObjectId: null,
  snapToGrid: true,
  rightTab: 'stickers' as RightTab,
  filterTarget: 'all' as FilterTarget,
})

export const useEditorStore = create<EditorState>((set, get) => ({
  ...freshState(),

  initialize: (shotCount) => {
    if (get().initialized) return
    set((s) => ({
      initialized: true,
      past: [],
      future: [],
      design: { ...s.design, photoCount: shotCount, slotMap: defaultSlotMap(shotCount) },
      filters: freshFilters(shotCount),
    }))
  },
  patchDesign: (patch) =>
    set((s) => {
      const typed = 'title' in patch || 'subtitle' in patch || 'backgroundColor' in patch
      const key = typed ? `design:${Object.keys(patch).join(',')}` : undefined
      return { ...record(s, key), design: { ...s.design, ...patch } }
    }),
  setPaper: (paper) =>
    set((s) => {
      const counts = layoutCounts(paper)
      const photoCount = counts.includes(s.design.photoCount) ? s.design.photoCount : counts[counts.length - 1]
      // Heights match across papers, widths differ: keep objects at the same relative horizontal position.
      const ratio = PAPERS[paper].width / PAPERS[s.design.paper].width
      return {
        ...record(s),
        selectedSlot: null,
        filterTarget: 'all' as FilterTarget,
        selectedObjectId: null,
        objects: s.objects.map((o) => ({ ...o, x: o.x * ratio })),
        design: { ...s.design, paper, photoCount, slotMap: defaultSlotMap(photoCount) },
      }
    }),
  setPhotoCount: (photoCount) =>
    set((s) => ({
      ...record(s),
      selectedSlot: null,
      filterTarget: 'all' as FilterTarget,
      design: { ...s.design, photoCount, slotMap: defaultSlotMap(photoCount) },
    })),
  assignPhoto: (slot, photoIndex) =>
    set((s) => ({
      ...record(s),
      design: { ...s.design, slotMap: s.design.slotMap.map((v, i) => (i === slot ? photoIndex : v)) },
    })),

  addSticker: (stickerId, at) => {
    const def = getSticker(stickerId)
    if (!def) return
    const paper = PAPERS[get().design.paper]
    const width = paper.width * (def.aspect > 1.5 ? 0.6 : 0.3)
    const jitter = () => (Math.random() - 0.5) * 80
    const obj: StickerObject = {
      id: crypto.randomUUID(),
      kind: 'sticker',
      stickerId,
      x: at?.x ?? paper.width / 2 + jitter(),
      y: at?.y ?? paper.height * 0.45 + jitter(),
      width,
      height: width / def.aspect,
      rotation: 0,
      flipX: false,
    }
    set((s) => ({ ...record(s), objects: [...s.objects, obj], selectedObjectId: obj.id, selectedSlot: null }))
  },
  addText: () => {
    const paper = PAPERS[get().design.paper]
    const obj: TextObject = {
      id: crypto.randomUUID(),
      kind: 'text',
      text: 'Your text',
      x: paper.width / 2,
      y: paper.height * 0.45 + (Math.random() - 0.5) * 80,
      width: paper.width * 0.7,
      rotation: 0,
      fontId: 'fraunces',
      fontSize: Math.round(paper.width * 0.1),
      color: '#2b2140',
      align: 'center',
      outlineEnabled: false,
      outlineColor: '#ffffff',
      outlineWidth: Math.round(paper.width * 0.012),
      shadowEnabled: false,
      shadowBlur: Math.round(paper.width * 0.012),
    }
    set((s) => ({
      ...record(s),
      objects: [...s.objects, obj],
      selectedObjectId: obj.id,
      selectedSlot: null,
      rightTab: 'text',
    }))
  },
  updateObject: (id, patch, key) =>
    set((s) => ({
      ...record(s, key),
      objects: s.objects.map((o) => (o.id === id ? ({ ...o, ...patch } as EditorObject) : o)),
    })),
  removeObject: (id) =>
    set((s) => ({
      ...record(s),
      objects: s.objects.filter((o) => o.id !== id),
      selectedObjectId: s.selectedObjectId === id ? null : s.selectedObjectId,
    })),
  duplicateObject: (id) =>
    set((s) => {
      const src = s.objects.find((o) => o.id === id)
      if (!src) return s
      const copy = { ...src, id: crypto.randomUUID(), x: src.x + GRID, y: src.y + GRID }
      const at = s.objects.indexOf(src) + 1
      return {
        ...record(s),
        objects: [...s.objects.slice(0, at), copy, ...s.objects.slice(at)],
        selectedObjectId: copy.id,
      }
    }),
  flipObject: (id) =>
    set((s) => ({
      ...record(s),
      objects: s.objects.map((o) => (o.id === id && o.kind === 'sticker' ? { ...o, flipX: !o.flipX } : o)),
    })),
  moveObject: (id, move) =>
    set((s) => {
      const i = s.objects.findIndex((o) => o.id === id)
      if (i < 0) return s
      const to = { forward: i + 1, backward: i - 1, front: s.objects.length - 1, back: 0 }[move]
      if (to === i || to < 0 || to >= s.objects.length) return s
      const next = [...s.objects]
      const [item] = next.splice(i, 1)
      next.splice(to, 0, item)
      return { ...record(s), objects: next }
    }),

  // Filters apply to the targeted photo (or all photos). Choosing a preset loads its slider
  // values, which the user can then fine-tune.
  setFilterPreset: (presetId) =>
    set((s) => ({
      ...record(s),
      filters: patchFilters(s, () => ({ presetId, adjust: { ...getPreset(presetId).adjust } })),
    })),
  setAdjustment: (key, value) =>
    set((s) => ({
      ...record(s, `filter:${s.filterTarget}:${key}`),
      filters: patchFilters(s, (f) => ({ ...f, adjust: { ...f.adjust, [key]: value } })),
    })),
  resetAdjustments: () =>
    set((s) => ({
      ...record(s),
      filters: patchFilters(s, (f) => ({ ...f, adjust: { ...getPreset(f.presetId).adjust } })),
    })),
  setFilterTarget: (filterTarget) => set({ filterTarget }),
  copyFilterToAll: () =>
    set((s) => {
      const src = filterFor(s.filters, filterTargets(s)[0] ?? 0)
      const n = Math.max(photoTotal(), s.filters.length)
      return {
        ...record(s),
        filters: Array.from({ length: n }, () => ({ presetId: src.presetId, adjust: { ...src.adjust } })),
        filterTarget: 'all' as FilterTarget,
      }
    }),

  undo: () =>
    set((s) => {
      const prev = s.past[s.past.length - 1]
      if (!prev) return s
      lastKey = null
      return { ...restore(s, prev), past: s.past.slice(0, -1), future: [snap(s), ...s.future] }
    }),
  redo: () =>
    set((s) => {
      const next = s.future[0]
      if (!next) return s
      lastKey = null
      return { ...restore(s, next), past: [...s.past, snap(s)], future: s.future.slice(1) }
    }),

  reset: () => {
    lastKey = null
    set(freshState())
  },

  selectSlot: (selectedSlot) => set({ selectedSlot, selectedObjectId: null, filterTarget: selectedSlot }),
  selectObject: (selectedObjectId) =>
    set((s) => ({
      selectedObjectId,
      selectedSlot: null,
      rightTab: s.objects.find((o) => o.id === selectedObjectId)?.kind === 'text' ? 'text' : s.rightTab,
    })),
  clearSelection: () => set({ selectedSlot: null, selectedObjectId: null }),
  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setRightTab: (rightTab) => set({ rightTab }),
}))
