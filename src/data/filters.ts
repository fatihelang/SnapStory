import type { Adjustments, FilterId, FilterParams, FilterPreset, FilterState, PresetExtras } from '../types/filters'

const adj = (p: Partial<Adjustments>): Adjustments => ({
  brightness: 0, contrast: 0, saturation: 0, warmth: 0, grain: 0, vignette: 0, ...p,
})
const fx = (p: Partial<PresetExtras>): PresetExtras => ({
  grayscale: 0, sepia: 0, fade: 0, glow: 0, tint: [0, 0, 0], ...p,
})

export const FILTER_PRESETS: FilterPreset[] = [
  { id: 'original', name: 'Original', adjust: adj({}), extras: fx({}) },
  { id: 'vintage', name: 'Vintage', adjust: adj({ contrast: 10, saturation: -15, warmth: 20, grain: 15, vignette: 35 }), extras: fx({ sepia: 0.35, fade: 0.12, tint: [8, 2, -8] }) },
  { id: 'warm', name: 'Warm', adjust: adj({ brightness: 5, saturation: 10, warmth: 45 }), extras: fx({}) },
  { id: 'cool', name: 'Cool', adjust: adj({ saturation: 5, warmth: -45 }), extras: fx({ tint: [-4, 0, 6] }) },
  { id: 'bw', name: 'Black & White', adjust: adj({ contrast: 15 }), extras: fx({ grayscale: 1 }) },
  { id: 'soft', name: 'Soft', adjust: adj({ brightness: 8, contrast: -15, saturation: -5 }), extras: fx({ glow: 0.35, fade: 0.05 }) },
  { id: 'film', name: 'Film', adjust: adj({ contrast: 14, saturation: -10, warmth: 10, grain: 35, vignette: 20 }), extras: fx({ fade: 0.08, tint: [0, 6, 0] }) },
  { id: 'retro', name: 'Retro', adjust: adj({ contrast: 18, saturation: 20, warmth: 25, vignette: 40 }), extras: fx({ sepia: 0.15, fade: 0.18, tint: [10, 0, -10] }) },
  { id: 'bright', name: 'Bright', adjust: adj({ brightness: 25, contrast: 8, saturation: 15 }), extras: fx({}) },
  { id: 'dreamy', name: 'Dreamy', adjust: adj({ brightness: 10, contrast: -10, saturation: 15, warmth: 8, vignette: 10 }), extras: fx({ glow: 0.55, fade: 0.06, tint: [6, 0, 10] }) },
]

export const getPreset = (id: FilterId): FilterPreset => FILTER_PRESETS.find((p) => p.id === id) ?? FILTER_PRESETS[0]

export const initialFilter = (): FilterState => ({ presetId: 'original', adjust: { ...getPreset('original').adjust } })

/** The filter of one captured photo (filters are stored per photo, index-aligned with the session photos). */
export const filterFor = (filters: FilterState[], photoIndex: number): FilterState => filters[photoIndex] ?? initialFilter()

/** Preset look + the current slider values. */
export const resolveFilter = (f: FilterState): FilterParams => ({ ...getPreset(f.presetId).extras, ...f.adjust })

export const ADJUSTMENTS: { key: keyof Adjustments; label: string; min: number; max: number }[] = [
  { key: 'brightness', label: 'Brightness', min: -100, max: 100 },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100 },
  { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
  { key: 'warmth', label: 'Warmth', min: -100, max: 100 },
  { key: 'grain', label: 'Grain', min: 0, max: 100 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 100 },
]
