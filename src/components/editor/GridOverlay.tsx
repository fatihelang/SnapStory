import { Shape } from 'react-konva'

export function GridOverlay({ width, height, grid }: { width: number; height: number; grid: number }) {
  return (
    <Shape
      listening={false}
      stroke="rgba(43,33,64,0.14)"
      strokeWidth={1}
      strokeScaleEnabled={false}
      sceneFunc={(ctx, shape) => {
        ctx.beginPath()
        for (let x = grid; x < width; x += grid) {
          ctx.moveTo(x, 0)
          ctx.lineTo(x, height)
        }
        for (let y = grid; y < height; y += grid) {
          ctx.moveTo(0, y)
          ctx.lineTo(width, y)
        }
        ctx.strokeShape(shape)
      }}
    />
  )
}
