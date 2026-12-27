import { Camera, RotateCcw, X } from 'lucide-react'
import { CameraView } from '../components/camera/CameraView'
import { useCamera } from '../hooks/useCamera'
import { useCaptureSequence } from '../hooks/useCaptureSequence'
import { useAppStore } from '../store/useAppStore'
import { useSessionStore } from '../store/useSessionStore'

export function CapturePage() {
  const next = useAppStore((s) => s.next)
  const { deviceId, mirrored, photos, clearPhotos } = useSessionStore()
  const { videoRef, status, error: cameraError, retry } = useCamera(deviceId)
  const seq = useCaptureSequence(videoRef)

  const done = photos.filter(Boolean).length
  const total = photos.length
  const allDone = done === total
  const ready = status === 'ready'

  const missing = () => photos.flatMap((p, i) => (p ? [] : [i]))
  const retakeAll = () => {
    clearPhotos()
    void seq.run(photos.map((_, i) => i))
  }

  return (
    // The live preview takes all the free space; photos and buttons sit in one slim dock below it.
    <main className="flex h-full flex-col gap-3 px-4 pb-4">
      <div className="min-h-0 flex-1">
        <CameraView videoRef={videoRef} status={status} error={cameraError} mirrored={mirrored} onRetry={retry} fill>
          {seq.count !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/25">
              <span
                key={seq.count}
                className="font-display text-[9rem] font-bold leading-none text-white drop-shadow-lg md:text-[16rem]"
              >
                {seq.count}
              </span>
            </div>
          )}
          {seq.activeIndex !== null && (
            <span className="absolute left-4 top-4 rounded-full bg-cream-50 px-4 py-2 font-extrabold">
              Photo {seq.activeIndex + 1} of {total}
            </span>
          )}
          {seq.flash && <div className="absolute inset-0 bg-white" />}
        </CameraView>
      </div>

      {seq.error && <p className="rounded-2xl bg-blush px-4 py-3 font-bold">{seq.error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] bg-cream-50 p-3 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 pl-2 font-extrabold text-ink-soft">
            {done}/{total}
          </span>
          <ul className="flex items-center gap-2 overflow-x-auto">
            {photos.map((p, i) => (
              <li
                key={i}
                className={`relative aspect-video h-16 shrink-0 overflow-hidden rounded-xl bg-cream-200 ${
                  seq.activeIndex === i ? 'ring-4 ring-accent' : ''
                }`}
              >
                {p ? (
                  <button
                    onClick={() => void seq.run([i])}
                    disabled={seq.busy || !ready}
                    aria-label={`Retake photo ${i + 1}`}
                    className="group h-full w-full active:scale-95 disabled:opacity-60"
                  >
                    <img src={p.src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-cream-50/90 shadow">
                      <RotateCcw size={13} />
                    </span>
                  </button>
                ) : (
                  <span className="flex h-full items-center justify-center text-xl font-extrabold text-ink-soft/50">
                    {i + 1}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {seq.busy ? (
            <button
              onClick={seq.cancel}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-cream-200 px-6 text-lg font-extrabold active:scale-95"
            >
              <X size={22} /> Cancel
            </button>
          ) : (
            <>
              {done > 0 && (
                <button
                  onClick={retakeAll}
                  disabled={!ready}
                  className="flex h-14 items-center justify-center gap-2 rounded-full bg-cream-200 px-5 font-extrabold active:scale-95 disabled:opacity-40"
                >
                  <RotateCcw size={18} /> Retake all
                </button>
              )}
              {!allDone && (
                <button
                  onClick={() => void seq.run(missing())}
                  disabled={!ready}
                  className="flex h-14 items-center justify-center gap-2 rounded-full bg-accent px-8 text-lg font-extrabold text-white shadow-lg shadow-accent/30 active:scale-95 disabled:opacity-40"
                >
                  <Camera size={24} /> {done === 0 ? 'Start' : 'Capture remaining'}
                </button>
              )}
            </>
          )}
          <button
            onClick={next}
            disabled={!allDone || seq.busy}
            className={`h-14 rounded-full px-8 text-lg font-extrabold active:scale-95 disabled:opacity-30 ${
              allDone && !seq.busy ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-ink text-cream-50'
            }`}
          >
            Continue to editor
          </button>
        </div>
      </div>
    </main>
  )
}
