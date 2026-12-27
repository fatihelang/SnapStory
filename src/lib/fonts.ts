import '@fontsource/fraunces/700.css'
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/pacifico/400.css'
import '@fontsource/caveat/600.css'
import '@fontsource/bebas-neue/400.css'

export type FontId = 'fraunces' | 'nunito' | 'pacifico' | 'caveat' | 'bebas'

export interface FontOption {
  id: FontId
  label: string
  family: string
  weight: number
}

export const FONTS: FontOption[] = [
  { id: 'fraunces', label: 'Fraunces', family: 'Fraunces', weight: 700 },
  { id: 'nunito', label: 'Nunito', family: 'Nunito', weight: 800 },
  { id: 'pacifico', label: 'Pacifico', family: 'Pacifico', weight: 400 },
  { id: 'caveat', label: 'Caveat', family: 'Caveat', weight: 600 },
  { id: 'bebas', label: 'Bebas Neue', family: 'Bebas Neue', weight: 400 },
]

export const getFont = (id: FontId): FontOption => FONTS.find((f) => f.id === id) ?? FONTS[0]

export function loadFonts(): Promise<void> {
  return Promise.all(FONTS.map((f) => document.fonts.load(`${f.weight} 48px "${f.family}"`))).then(() => undefined)
}
