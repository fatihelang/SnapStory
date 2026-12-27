import { Camera, Sparkles } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

export function WelcomePage() {
  const next = useAppStore((s) => s.next)
  return (
    <main className="relative flex h-full flex-col items-center justify-center gap-10 overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100 to-blush/40 p-8 text-center">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-peach/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky/70 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 top-10 h-48 w-48 rounded-full bg-lilac/60 blur-3xl" />

      <div className="relative flex items-center gap-2 rounded-full bg-cream-50 px-5 py-2 text-sm font-bold text-ink-soft shadow-sm">
        <Sparkles size={16} className="text-accent" /> Snap · Style · Share
      </div>
      <h1 className="relative font-display text-7xl font-bold leading-tight md:text-9xl">
        Snap<span className="text-accent">Story</span>
      </h1>
      <p className="relative max-w-md text-lg text-ink-soft">
        Capture Your Moment, Create Your Story.
      </p>
      <button
        onClick={next}
        className="relative flex items-center gap-3 rounded-full bg-accent px-12 py-6 text-2xl font-extrabold text-white shadow-lg shadow-accent/30 transition active:scale-95 hover:bg-accent-dark"
      >
        <Camera size={30} /> Start
      </button>
    </main>
  )
}
