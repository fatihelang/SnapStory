import type Konva from 'konva'
import { useLayoutEffect, useRef, useState } from 'react'
import { Group, Image as KonvaImage, Text } from 'react-konva'
import { getSticker } from '../../data/stickers'
import { useUrlImage } from '../../hooks/useUrlImage'
import { getFont } from '../../lib/fonts'
import type { EditorObject, ObjectPatch, StickerObject, TextObject } from '../../types/objects'

interface Interaction {
  selectedId?: string | null
  snap?: boolean
  grid?: number
  onSelect?: (id: string) => void
  onChange?: (id: string, patch: ObjectPatch) => void
}

/** Group props shared by every object: position, rotation, selection, dragging. */
function groupProps(o: EditorObject, interactive: boolean, ix: Interaction) {
  const snapPos = (node: Konva.Node) => {
    if (!ix.snap || !ix.grid) return
    node.position({ x: Math.round(node.x() / ix.grid) * ix.grid, y: Math.round(node.y() / ix.grid) * ix.grid })
  }
  return {
    id: o.id,
    x: o.x,
    y: o.y,
    rotation: o.rotation,
    listening: interactive,
    draggable: interactive,
    onClick: () => ix.onSelect?.(o.id),
    onTap: () => ix.onSelect?.(o.id),
    onDragStart: () => ix.onSelect?.(o.id),
    onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => snapPos(e.target),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => ix.onChange?.(o.id, { x: e.target.x(), y: e.target.y() }),
  }
}

function StickerNode({ o, interactive, ix }: { o: StickerObject; interactive: boolean; ix: Interaction }) {
  const img = useUrlImage(getSticker(o.stickerId)?.url)
  if (!img) return null

  // Flip lives on the inner image: a negative scale on the transformed node would mirror the resize handles.
  return (
    <Group
      {...groupProps(o, interactive, ix)}
      onTransformEnd={(e) => {
        // Bake the group's scale into width/height so stored sizes stay true.
        const node = e.target
        const width = o.width * node.scaleX()
        const height = o.height * node.scaleY()
        node.scale({ x: 1, y: 1 })
        ix.onChange?.(o.id, { x: node.x(), y: node.y(), width, height, rotation: node.rotation() })
      }}
    >
      <KonvaImage
        image={img}
        width={o.width}
        height={o.height}
        offsetX={o.width / 2}
        offsetY={o.height / 2}
        scaleX={o.flipX ? -1 : 1}
      />
    </Group>
  )
}

function TextNode({ o, interactive, ix, fontsReady }: { o: TextObject; interactive: boolean; ix: Interaction; fontsReady: boolean }) {
  const ref = useRef<Konva.Text>(null)
  const [height, setHeight] = useState(o.fontSize * 1.2)
  const font = getFont(o.fontId)
  const empty = o.text.length === 0
  const shown = empty ? (interactive ? 'Type here…' : '') : o.text

  // The box height depends on wrapping and the loaded font, so measure it and centre on it.
  useLayoutEffect(() => {
    const h = ref.current?.height()
    if (h && Math.abs(h - height) > 0.5) setHeight(h)
  }, [shown, o.fontSize, o.width, o.fontId, fontsReady, height])

  return (
    <Group
      {...groupProps(o, interactive, ix)}
      onTransformEnd={(e) => {
        const node = e.target
        const sx = node.scaleX()
        const sy = node.scaleY()
        node.scale({ x: 1, y: 1 })
        const uniform = Math.abs(sx - sy) < 0.001 // corner handle = scale the type, side handle = rewrap
        ix.onChange?.(o.id, {
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          width: o.width * sx,
          ...(uniform && {
            fontSize: o.fontSize * sx,
            outlineWidth: o.outlineWidth * sx,
            shadowBlur: o.shadowBlur * sx,
          }),
        })
      }}
    >
      <Text
        key={`${fontsReady}`}
        ref={ref}
        text={shown}
        width={o.width}
        offsetX={o.width / 2}
        offsetY={height / 2}
        align={o.align}
        lineHeight={1.1}
        wrap="word"
        fontFamily={font.family}
        fontStyle={String(font.weight)}
        fontSize={o.fontSize}
        fill={o.color}
        opacity={empty ? 0.4 : 1}
        stroke={o.outlineEnabled ? o.outlineColor : undefined}
        strokeWidth={o.outlineEnabled ? o.outlineWidth : 0}
        fillAfterStrokeEnabled
        lineJoin="round"
        shadowEnabled={o.shadowEnabled}
        shadowColor="rgba(0,0,0,0.5)"
        shadowBlur={o.shadowBlur}
        shadowOffsetX={o.shadowBlur * 0.3}
        shadowOffsetY={o.shadowBlur * 0.4}
      />
    </Group>
  )
}

/** Draws sticker and text objects in order. Static when `interactive` is false (used for export). */
export function ObjectsLayer({
  objects,
  fontsReady,
  interactive = false,
  ...ix
}: { objects: EditorObject[]; fontsReady: boolean; interactive?: boolean } & Interaction) {
  return (
    <>
      {objects.map((o) =>
        o.kind === 'sticker' ? (
          <StickerNode key={o.id} o={o} interactive={interactive} ix={ix} />
        ) : (
          <TextNode key={o.id} o={o} interactive={interactive} ix={ix} fontsReady={fontsReady} />
        ),
      )}
    </>
  )
}
