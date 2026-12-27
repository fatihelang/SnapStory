interface Props {
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
}

export function Slider({ label, value, min, max, onChange }: Props) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-sm font-bold">
        <span className="text-ink-soft">{label}</span>
        <span>{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 w-full"
      />
    </label>
  )
}
