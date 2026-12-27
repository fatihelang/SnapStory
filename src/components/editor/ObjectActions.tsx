import { ChevronsDown, ChevronsUp, Copy, FlipHorizontal2, MoveDown, MoveUp, Trash2, type LucideIcon } from 'lucide-react'
import { useEditorStore, type LayerMove } from '../../store/useEditorStore'

function IconButton({ icon: Icon, label, onClick, danger }: { icon: LucideIcon; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full active:scale-90 ${
        danger ? 'bg-blush text-accent-dark' : 'bg-cream-50 shadow-sm'
      }`}
    >
      <Icon size={20} />
    </button>
  )
}

/** Actions for the selected object. */
export function ObjectActions({ id, kind }: { id: string; kind: 'sticker' | 'text' }) {
  const { flipObject, duplicateObject, moveObject, removeObject } = useEditorStore()
  const layer = (move: LayerMove) => () => moveObject(id, move)
  return (
    <div className="flex items-center gap-2 overflow-x-auto">
      {kind === 'sticker' && <IconButton icon={FlipHorizontal2} label="Flip" onClick={() => flipObject(id)} />}
      <IconButton icon={Copy} label="Duplicate" onClick={() => duplicateObject(id)} />
      <IconButton icon={MoveUp} label="Move forward" onClick={layer('forward')} />
      <IconButton icon={MoveDown} label="Move backward" onClick={layer('backward')} />
      <IconButton icon={ChevronsUp} label="Bring to front" onClick={layer('front')} />
      <IconButton icon={ChevronsDown} label="Send to back" onClick={layer('back')} />
      <IconButton icon={Trash2} label="Delete" onClick={() => removeObject(id)} danger />
    </div>
  )
}
