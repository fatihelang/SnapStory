import { Circle, Group, Path, Rect, Shape, Star } from 'react-konva'
import { roundedRectPath } from '../../lib/geometry'
import type { Decoration, FrameDef, PaperSpec } from '../../types/templates'

const HEART = 'M12 21s-7-4.6-9.3-9.1C1 8.6 2.8 5 6.2 5c2 0 3.2 1 3.8 2 .6-1 1.8-2 3.8-2 3.4 0 5.2 3.6 3.5 6.9C19 16.4 12 21 12 21z'

function DecorationNode({ d, paper }: { d: Decoration; paper: PaperSpec }) {
  const x = d.x * paper.width
  const y = d.y * paper.height
  const r = (d.size * paper.width) / 2
  switch (d.kind) {
    case 'circle':
      return <Circle x={x} y={y} radius={r} fill={d.color} />
    case 'ring':
      return <Circle x={x} y={y} radius={r} stroke={d.color} strokeWidth={r * 0.28} />
    case 'star':
      return <Star x={x} y={y} numPoints={5} innerRadius={r * 0.45} outerRadius={r} fill={d.color} rotation={d.rotation ?? 0} />
    case 'heart': {
      const s = (r * 2) / 24
      return <Path x={x} y={y} data={HEART} offsetX={12} offsetY={12} scaleX={s} scaleY={s} rotation={d.rotation ?? 0} fill={d.color} />
    }
    case 'flower':
      return (
        <Group x={x} y={y} rotation={d.rotation ?? 0}>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k / 5) * Math.PI * 2
            return <Circle key={k} x={Math.cos(a) * r * 0.55} y={Math.sin(a) * r * 0.55} radius={r * 0.45} fill={d.color} />
          })}
          <Circle radius={r * 0.3} fill="#f4b942" />
        </Group>
      )
  }
}

interface Props {
  paper: PaperSpec
  frame: FrameDef
  background: string
  patternColor: string
}

export function Background({ paper, frame, background, patternColor }: Props) {
  const { width: W, height: H } = paper
  const { pattern, border } = frame
  const step = pattern.size * W

  return (
    <Group listening={false}>
      <Rect width={W} height={H} fill={background} />

      {pattern.kind !== 'none' && (
        <Shape
          fill={patternColor}
          sceneFunc={(ctx, shape) => {
            ctx.beginPath()
            if (pattern.kind === 'dots') {
              const r = step * 0.14
              for (let row = 0, y = step / 2; y < H + step; row++, y += step) {
                for (let x = (row % 2 ? step : step / 2); x < W + step; x += step) {
                  ctx.moveTo(x + r, y)
                  ctx.arc(x, y, r, 0, Math.PI * 2, false)
                }
              }
            } else if (pattern.kind === 'stripes') {
              for (let x = 0, k = 0; x < W; x += step, k++) if (k % 2 === 0) ctx.rect(x, 0, step, H)
            } else if (pattern.kind === 'checks') {
              for (let y = 0, r = 0; y < H; y += step, r++) {
                for (let x = 0, c = 0; x < W; x += step, c++) if ((r + c) % 2 === 0) ctx.rect(x, y, step, step)
              }
            } else if (pattern.kind === 'sprockets') {
              const hw = W * 0.03
              const hh = W * 0.045
              const left = (W * 0.0667 - hw) / 2
              for (let y = step / 3; y < H; y += step) {
                roundedRectPath(ctx, left, y, hw, hh, hw * 0.25, false)
                roundedRectPath(ctx, W - left - hw, y, hw, hh, hw * 0.25, false)
              }
            }
            ctx.fillShape(shape)
          }}
        />
      )}

      {border && (
        <Rect
          x={border.inset * W}
          y={border.inset * W}
          width={W - border.inset * W * 2}
          height={H - border.inset * W * 2}
          cornerRadius={border.radius * W}
          stroke={border.color}
          strokeWidth={border.width * W}
        />
      )}

      {frame.decorations.map((d, i) => (
        <DecorationNode key={i} d={d} paper={paper} />
      ))}
    </Group>
  )
}
