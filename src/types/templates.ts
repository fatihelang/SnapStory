import type { FontId } from '../lib/fonts'

export type PaperId = 'strip-2x6' | 'print-4x6'

export interface PaperSpec {
  id: PaperId
  label: string
  size: string
  widthIn: number
  heightIn: number
  /** Export dimensions at 300 DPI. */
  width: number
  height: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Positions are in paper pixels (300 DPI). */
export interface LayoutDef {
  id: string
  paper: PaperId
  photoCount: number
  slots: Rect[]
  /** Area reserved for the title and subtitle. */
  footer: Rect
}

export type PatternKind = 'none' | 'dots' | 'stripes' | 'checks' | 'sprockets'
export type DecorationKind = 'circle' | 'ring' | 'star' | 'heart' | 'flower'

/** Positions are fractions of the paper; size is a fraction of paper width. */
export interface Decoration {
  kind: DecorationKind
  x: number
  y: number
  size: number
  color: string
  rotation?: number
}

export interface FrameDef {
  id: string
  name: string
  background: string
  textColor: string
  titleFont: FontId
  subtitleFont: FontId
  pattern: { kind: PatternKind; color: string; /** fraction of paper width */ size: number }
  decorations: Decoration[]
  /** Fractions of paper width. */
  slotStyle: { borderWidth: number; borderColor: string; radius: number; shadow: boolean }
  border?: { color: string; width: number; inset: number; radius: number }
}

export interface Design {
  paper: PaperId
  photoCount: number
  frameId: string
  /** null = use the frame's own background. */
  backgroundColor: string | null
  title: string
  subtitle: string
  /** For each slot, the index of the captured photo shown there. */
  slotMap: number[]
}
