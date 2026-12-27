import { getFrame } from '../../data/frames'
import { getLayout } from '../../data/layouts'
import { PAPERS } from '../../data/papers'
import { luminance } from '../../lib/geometry'
import type { Design } from '../../types/templates'
import { Background } from './Background'
import { FooterText } from './FooterText'
import { PhotoSlots } from './PhotoSlots'

interface Props {
  design: Design
  /** One image per slot (null = placeholder). */
  images: (HTMLImageElement | HTMLCanvasElement | null)[]
  fontsReady: boolean
  selectedSlot?: number | null
  onSelectSlot?: (slot: number) => void
}

/** Draws the whole composition in paper pixels; the parent Stage applies the scale. */
export function Composition({ design, images, fontsReady, selectedSlot, onSelectSlot }: Props) {
  const paper = PAPERS[design.paper]
  const layout = getLayout(design.paper, design.photoCount)
  const frame = getFrame(design.frameId)

  const overridden = design.backgroundColor !== null
  const background = design.backgroundColor ?? frame.background
  const dark = luminance(background) < 0.5
  const textColor = overridden ? (dark ? '#fbf8ff' : '#2b2140') : frame.textColor
  const patternColor = overridden ? (dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)') : frame.pattern.color

  return (
    <>
      <Background paper={paper} frame={frame} background={background} patternColor={patternColor} />
      <PhotoSlots
        paper={paper}
        layout={layout}
        frame={frame}
        images={images}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
      />
      <FooterText
        footer={layout.footer}
        title={design.title}
        subtitle={design.subtitle}
        frame={frame}
        color={textColor}
        fontsReady={fontsReady}
      />
    </>
  )
}
