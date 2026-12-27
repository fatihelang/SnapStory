import type { ReactNode, RefObject } from 'react'
import { CameraOff, Loader2, RefreshCw } from 'lucide-react'
import type { CameraStatus } from '../../hooks/useCamera'

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>
  status: CameraStatus
  error: string | null
  mirrored: boolean
  onRetry: () => void
  /** Fill the parent's height instead of keeping a 16:9 box (used on the capture page). */
  fill?: boolean
  children?: ReactNode
}

/** Live preview with loading/error states. The <video> stays mounted so the stream can attach. */
export function CameraView({ videoRef, status, error, mirrored, onRetry, fill = false, children }: Props) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-[2rem] bg-ink shadow-xl ${fill ? 'h-full' : 'aspect-video'}`}
    >
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        // `contain` in fill mode so the preview shows exactly the frame that gets captured.
        className={`h-full w-full ${fill ? 'object-contain' : 'object-cover'} ${mirrored ? '-scale-x-100' : ''}`}
      />
      {status === 'requesting' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink text-cream-50">
          <Loader2 className="animate-spin" size={40} />
          <p className="font-bold">Starting camera…</p>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink p-8 text-center text-cream-50">
          <CameraOff size={44} />
          <p className="max-w-sm font-bold">{error}</p>
          <button
            onClick={onRetry}
            className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-extrabold active:scale-95"
          >
            <RefreshCw size={18} /> Try again
          </button>
        </div>
      )}
      {children}
    </div>
  )
}
