import { Group, Image as KonvaImage, Rect } from 'react-konva'
import { coverCrop, roundedRectPath } from '../../lib/geometry'
import type { FrameDef, LayoutDef, PaperSpec } from '../../types/templates'

interface Props {
  paper: PaperSpec
  layout: LayoutDef
  frame: FrameDef
  /** One image per slot; null renders a placeholder. */
  images: (HTMLImageElement | HTMLCanvasElement | null)[]
  selectedSlot?: number | null
  onSelectSlot?: (slot: number) => void
}

export function PhotoSlots({ paper, layout, frame, images, selectedSlot, onSelectSlot }: Props) {
  const { slotStyle } = frame
  const radius = slotStyle.radius * paper.width
  const borderWidth = slotStyle.borderWidth * paper.width

  return (
    <>
      {layout.slots.map((s, i) => {
        const img = images[i]
        return (
          <Group
            key={i}
            onClick={() => onSelectSlot?.(i)}
            onTap={() => onSelectSlot?.(i)}
            listening={!!onSelectSlot}
          >
            {slotStyle.shadow && (
              <Rect
                x={s.x}
                y={s.y}
                width={s.w}
                height={s.h}
                cornerRadius={radius}
                fill="#ffffff"
                shadowColor="#000000"
                shadowOpacity={0.18}
                shadowBlur={paper.width * 0.02}
                shadowOffsetY={paper.width * 0.006}
              />
            )}
            <Group clipFunc={(ctx) => roundedRectPath(ctx, s.x, s.y, s.w, s.h, radius)}>
              <Rect x={s.x} y={s.y} width={s.w} height={s.h} fill="rgba(255,255,255,0.55)" />
              {img && (
                <KonvaImage
                  image={img}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  crop={coverCrop(
                    img instanceof HTMLImageElement ? img.naturalWidth : img.width,
                    img instanceof HTMLImageElement ? img.naturalHeight : img.height,
                    s.w,
                    s.h,
                  )}
                />
              )}
            </Group>
            {borderWidth > 0 && (
              <Rect
                x={s.x}
                y={s.y}
                width={s.w}
                height={s.h}
                cornerRadius={radius}
                stroke={slotStyle.borderColor}
                strokeWidth={borderWidth}
                listening={false}
              />
            )}
            {selectedSlot === i && (
              <Rect
                x={s.x}
                y={s.y}
                width={s.w}
                height={s.h}
                cornerRadius={radius}
                stroke="#7c3aed"
                strokeWidth={paper.width * 0.012}
                dash={[paper.width * 0.03, paper.width * 0.02]}
                listening={false}
              />
            )}
          </Group>
        )
      })}
    </>
  )
}
