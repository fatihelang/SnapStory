import { ArrowLeft } from 'lucide-react'
import { PAGE_ORDER, type Page } from '../../types'
import { useAppStore } from '../../store/useAppStore'

const LABELS: Record<Page, string> = {
  welcome: 'Welcome',
  'camera-setup': 'Camera',
  capture: 'Capture',
  editor: 'Edit',
  preview: 'Preview',
  export: 'Export',
}

export function StepHeader() {
  const page = useAppStore((s) => s.page)
  const back = useAppStore((s) => s.back)
  const current = PAGE_ORDER.indexOf(page)
  if (page === 'welcome') return null

  return (
    <header className="flex items-center justify-between gap-4 px-6 py-4">
      <button
        onClick={back}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-50 shadow-sm active:scale-95"
        aria-label="Back"
      >
        <ArrowLeft size={22} />
      </button>
      <ol className="flex items-center gap-2">
        {PAGE_ORDER.slice(1).map((p, i) => (
          <li
            key={p}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              i + 1 === current
                ? 'bg-accent text-white'
                : i + 1 < current
                  ? 'bg-peach text-ink'
                  : 'bg-cream-200 text-ink-soft'
            }`}
          >
            {LABELS[p]}
          </li>
        ))}
      </ol>
      <div className="w-12" />
    </header>
  )
}
