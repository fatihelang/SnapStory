export type Page =
  | 'welcome'
  | 'camera-setup'
  | 'capture'
  | 'editor'
  | 'preview'
  | 'export'

export const PAGE_ORDER: Page[] = [
  'welcome',
  'camera-setup',
  'capture',
  'editor',
  'preview',
  'export',
]

export interface CapturedPhoto {
  id: string
  /** Original capture (JPEG data URL). Never modified by the editor. */
  src: string
  width: number
  height: number
}

export type CountdownSeconds = 3 | 5 | 10
export type ShotCount = 3 | 4
