interface Props {
  value: string
  colors: string[]
  label: string
  onChange: (c: string) => void
}

export function ColorSwatches({ value, colors, label, onChange }: Props) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold text-ink-soft">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            aria-label={`${label} ${c}`}
            style={{ background: c }}
            className={`h-10 w-10 rounded-full border-2 active:scale-90 ${
              value.toLowerCase() === c ? 'border-accent' : 'border-cream-300'
            }`}
          />
        ))}
        <label className="relative h-10 w-10 cursor-pointer overflow-hidden rounded-full border-2 border-cream-300 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={`Custom ${label.toLowerCase()}`}
          />
        </label>
      </div>
    </div>
  )
}
