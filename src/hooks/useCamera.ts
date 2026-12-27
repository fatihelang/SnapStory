import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus = 'requesting' | 'ready' | 'error'

function describeError(e: unknown): string {
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'Camera access needs a secure page (https or localhost).'
  }
  const name = e instanceof DOMException ? e.name : ''
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera permission was denied. Allow camera access in the browser and try again.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No camera was found. Check that Camo Studio is running and the phone is connected.'
    case 'NotReadableError':
    case 'AbortError':
      return 'The camera is busy or unavailable. Close other apps using it and try again.'
    default:
      return 'The camera could not be started.'
  }
}

const videoConstraints = (deviceId: string | null): MediaTrackConstraints => ({
  width: { ideal: 1920 },
  height: { ideal: 1080 },
  ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
})

/** Opens the chosen camera, keeps the device list fresh, and cleans up the stream. */
export function useCamera(deviceId: string | null) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<CameraStatus>('requesting')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const all = await navigator.mediaDevices.enumerateDevices()
    setDevices(all.filter((d) => d.kind === 'videoinput'))
  }, [])

  useEffect(() => {
    let cancelled = false
    let stream: MediaStream | null = null
    const video = videoRef.current

    async function open() {
      setStatus('requesting')
      setError(null)
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported')
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: videoConstraints(deviceId),
            audio: false,
          })
        } catch (e) {
          // Saved device may be gone (e.g. phone unplugged): fall back to the default camera.
          const gone = e instanceof DOMException && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')
          if (!deviceId || !gone) throw e
          stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints(null), audio: false })
        }
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        if (video) {
          video.srcObject = stream
          await video.play().catch(() => undefined)
        }
        setActiveId(stream.getVideoTracks()[0]?.getSettings().deviceId ?? null)
        await refreshDevices() // labels are only available after permission is granted
        if (!cancelled) setStatus('ready')
      } catch (e) {
        if (cancelled) return
        setError(describeError(e))
        setStatus('error')
      }
    }

    void open()
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
      if (video) video.srcObject = null
    }
  }, [deviceId, attempt, refreshDevices])

  useEffect(() => {
    const md = navigator.mediaDevices
    if (!md?.addEventListener) return
    const onChange = () => void refreshDevices()
    md.addEventListener('devicechange', onChange)
    return () => md.removeEventListener('devicechange', onChange)
  }, [refreshDevices])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])

  return { videoRef, devices, activeId, status, error, retry }
}
