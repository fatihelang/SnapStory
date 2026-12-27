import { useMemo } from 'react'
import { Text } from 'react-konva'
import { fitFontSize } from '../../lib/geometry'
import { getFont } from '../../lib/fonts'
import type { FrameDef, Rect } from '../../types/templates'

interface Props {
  footer: Rect
  title: string
  subtitle: string
  frame: FrameDef
  color: string
  fontsReady: boolean
}

export function FooterText({ footer, title, subtitle, frame, color, fontsReady }: Props) {
  const titleFont = getFont(frame.titleFont)
  const subFont = getFont(frame.subtitleFont)
  const maxW = footer.w * 0.72
  const hasTitle = title.trim().length > 0
  const hasSub = subtitle.trim().length > 0

  // fontsReady is a dependency so sizes are re-measured once the real fonts load.
  const titleSize = useMemo(
    () => fitFontSize(title, titleFont, maxW, footer.h * 0.42),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [title, titleFont, maxW, footer.h, fontsReady],
  )
  const subSize = useMemo(
    () => fitFontSize(subtitle, subFont, maxW, footer.h * 0.2),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [subtitle, subFont, maxW, footer.h, fontsReady],
  )

  const x = footer.x + (footer.w - maxW) / 2
  const titleCenter = footer.y + footer.h * (hasSub ? 0.36 : 0.5)
  const subCenter = footer.y + footer.h * (hasTitle ? 0.83 : 0.5)

  return (
    <>
      {hasTitle && (
        <Text
          key={`t-${fontsReady}`}
          text={title}
          x={x}
          y={titleCenter - titleSize / 2}
          width={maxW}
          align="center"
          wrap="none"
          fontFamily={titleFont.family}
          fontStyle={String(titleFont.weight)}
          fontSize={titleSize}
          fill={color}
          listening={false}
        />
      )}
      {hasSub && (
        <Text
          key={`s-${fontsReady}`}
          text={subtitle}
          x={x}
          y={subCenter - subSize / 2}
          width={maxW}
          align="center"
          wrap="none"
          fontFamily={subFont.family}
          fontStyle={String(subFont.weight)}
          fontSize={subSize}
          fill={color}
          opacity={0.85}
          listening={false}
        />
      )}
    </>
  )
}
