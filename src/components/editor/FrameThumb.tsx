import { Layer, Stage } from 'react-konva'
import { PAPERS } from '../../data/papers'
import type { Design } from '../../types/templates'
import { Composition } from '../composition/Composition'

const THUMB_HEIGHT = 150

/** Mini preview of a frame in the current layout, without photos. */
export function FrameThumb({ design, frameId, fontsReady }: { design: Design; frameId: string; fontsReady: boolean }) {
  const paper = PAPERS[design.paper]
  const scale = THUMB_HEIGHT / paper.height
  const slotCount = design.photoCount
  return (
    <Stage width={paper.width * scale} height={THUMB_HEIGHT} scaleX={scale} scaleY={scale} listening={false}>
      <Layer>
        <Composition
          design={{ ...design, frameId, backgroundColor: null, title: '', subtitle: '' }}
          images={Array<null>(slotCount).fill(null)}
          fontsReady={fontsReady}
        />
      </Layer>
    </Stage>
  )
}
