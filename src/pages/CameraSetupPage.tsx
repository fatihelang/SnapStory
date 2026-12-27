import { Check, FlipHorizontal2 } from 'lucide-react'
import { CameraView } from '../components/camera/CameraView'
import { Segmented } from '../components/ui/Segmented'
import { useCamera } from '../hooks/useCamera'
import { useAppStore } from '../store/useAppStore'
import { useSessionStore } from '../store/useSessionStore'

export function CameraSetupPage() {
  const next = useAppStore((s) => s.next)
  const s = useSessionStore()
  const { videoRef, devices, activeId, status, error, retry } = useCamera(s.deviceId)

  return (
    <main className="mx-auto grid h-full max-w-6xl grid-cols-1 gap-6 overflow-y-auto px-6 pb-6 lg:grid-cols-[1.5fr_1fr]">
      <CameraView videoRef={videoRef} status={status} error={error} mirrored={s.mirrored} onRetry={retry} />

      <aside className="flex flex-col gap-5 rounded-[2rem] bg-cream-50 p-6 shadow-sm">
        <div>
          <p className="mb-2 text-sm font-bold text-ink-soft">Camera</p>
          <div className="flex flex-col gap-2">
            {devices.length === 0 && <p className="text-ink-soft">No cameras detected.</p>}
            {devices.map((d, i) => (
              <button
                key={d.deviceId}
                onClick={() => s.setDeviceId(d.deviceId)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl px-4 text-left font-bold transition active:scale-[0.98] ${
                  d.deviceId === activeId ? 'bg-peach' : 'bg-cream-200'
                }`}
              >
                <span className="truncate">{d.label || `Camera ${i + 1}`}</span>
                {d.deviceId === activeId && <Check size={20} />}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => s.setMirrored(!s.mirrored)}
          className={`flex h-14 items-center justify-center gap-2 rounded-2xl font-extrabold active:scale-95 ${
            s.mirrored ? 'bg-peach' : 'bg-cream-200'
          }`}
        >
          <FlipHorizontal2 size={20} /> Mirror preview: {s.mirrored ? 'On' : 'Off'}
        </button>

        <Segmented
          label="Countdown"
          value={s.countdown}
          onChange={s.setCountdown}
          options={[3, 5, 10].map((v) => ({ value: v as 3 | 5 | 10, label: `${v}s` }))}
        />
        <Segmented
          label="Photos per session"
          value={s.shotCount}
          onChange={s.setShotCount}
          options={[3, 4].map((v) => ({ value: v as 3 | 4, label: `${v} photos` }))}
        />

        <button
          onClick={next}
          disabled={status !== 'ready'}
          className="mt-auto h-16 rounded-full bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/30 transition active:scale-95 disabled:opacity-40"
        >
          Continue
        </button>
      </aside>
    </main>
  )
}
