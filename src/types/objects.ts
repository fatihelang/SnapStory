import type { FontId } from '../lib/fonts'

export interface StickerObject {
  id: string
  kind: 'sticker'
  stickerId: string
  /** Centre position in paper pixels. */
  x: number
  y: number
  width: number
  height: number
  rotation: number
  flipX: boolean
}

export type TextAlign = 'left' | 'center' | 'right'

export interface TextObject {
  id: string
  kind: 'text'
  text: string
  /** Centre of the text box in paper pixels. */
  x: number
  y: number
  /** Box width; the text wraps inside it. */
  width: number
  rotation: number
  fontId: FontId
  /** Paper pixels. */
  fontSize: number
  color: string
  align: TextAlign
  outlineEnabled: boolean
  outlineColor: string
  outlineWidth: number
  shadowEnabled: boolean
  shadowBlur: number
}

export type EditorObject = StickerObject | TextObject

export type ObjectPatch = Partial<Omit<StickerObject, 'id' | 'kind' | 'stickerId'>> &
  Partial<Omit<TextObject, 'id' | 'kind'>>
