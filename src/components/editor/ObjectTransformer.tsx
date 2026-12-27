import type Konva from 'konva'
import { useEffect, useRef } from 'react'
import { Transformer } from 'react-konva'
import type { EditorObject } from '../../types/objects'

const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
const SIDES = ['middle-left', 'middle-right']
const SNAPS = Array.from({ length: 24 }, (_, i) => i * 15)

interface Props {
  selectedId: string | null
  objects: EditorObject[]
  /** Stage scale, used for the minimum size. Handle sizes are in screen pixels. */
  scale: number
  snap: boolean
}

export function ObjectTransformer({ selectedId, objects, scale, snap }: Props) {
  const ref = useRef<Konva.Transformer>(null)
  // Text can also be resized by its side handles, which re-wraps it instead of scaling the type.
  const isText = objects.find((o) => o.id === selectedId)?.kind === 'text'

  useEffect(() => {
    const tr = ref.current
    const stage = tr?.getStage()
    if (!tr || !stage) return
    // The object lives in a sibling layer, so look it up through the whole stage.
    const node = selectedId ? stage.findOne(`#${selectedId}`) : null
    tr.nodes(node ? [node] : [])
    tr.getLayer()?.batchDraw()
  }, [selectedId, objects])

  return (
    <Transformer
      ref={ref}
      flipEnabled={false}
      keepRatio
      enabledAnchors={isText ? [...CORNERS, ...SIDES] : CORNERS}
      rotationSnaps={snap ? SNAPS : []}
      rotationSnapTolerance={5}
      anchorSize={26}
      anchorCornerRadius={13}
      anchorStroke="#7c3aed"
      anchorFill="#ffffff"
      anchorStrokeWidth={2}
      borderStroke="#7c3aed"
      borderStrokeWidth={2}
      borderDash={[6, 4]}
      rotateAnchorOffset={32}
      padding={4}
      boundBoxFunc={(oldBox, newBox) => (newBox.width < 40 * scale || newBox.height < 40 * scale ? oldBox : newBox)}
    />
  )
}
