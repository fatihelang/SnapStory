interface Props<T extends string | number> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: Props<T>) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold text-ink-soft">{label}</p>
      <div className="flex gap-2 rounded-full bg-cream-200 p-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`h-12 flex-1 rounded-full text-lg font-extrabold transition active:scale-95 ${
              o.value === value ? 'bg-accent text-white shadow' : 'text-ink-soft'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
