export type FilterId = 'original' | 'vintage' | 'warm' | 'cool' | 'bw' | 'soft' | 'film' | 'retro' | 'bright' | 'dreamy'

/** The six user-adjustable values. Brightness–warmth: -100…100, grain/vignette: 0…100. */
export interface Adjustments {
  brightness: number
  contrast: number
  saturation: number
  warmth: number
  grain: number
  vignette: number
}

/** Effects that belong to a preset's look and have no slider. */
export interface PresetExtras {
  grayscale: number
  sepia: number
  /** Lifts the blacks (0–1). */
  fade: number
  /** Soft bloom (0–1). */
  glow: number
  tint: [number, number, number]
}

export type FilterParams = Adjustments & PresetExtras

export interface FilterPreset {
  id: FilterId
  name: string
  adjust: Adjustments
  extras: PresetExtras
}

export interface FilterState {
  presetId: FilterId
  adjust: Adjustments
}
