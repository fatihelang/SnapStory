import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { captureFrame } from '../lib/capture'
import { useSessionStore } from '../store/useSessionStore'

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Runs countdown + capture for a list of photo slots, one after another. */
export function useCaptureSequence(videoRef: RefObject<HTMLVideoElement | null>) {
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState<number | null>(null)
  const [flash, setFlash] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const token = useRef(0)

  const reset = useCallback(() => {
    setBusy(false)
    setCount(null)
    setFlash(false)
    setActiveIndex(null)
  }, [])

  const cancel = useCallback(() => {
    token.current++
    reset()
  }, [reset])

  useEffect(() => () => void token.current++, [])

  const run = useCallback(
    async (indices: number[]) => {
      const mine = ++token.current
      const alive = () => token.current === mine
      setBusy(true)
      setError(null)
      for (const index of indices) {
        setActiveIndex(index)
        const { countdown } = useSessionStore.getState()
        for (let s = countdown; s > 0; s--) {
          setCount(s)
          await sleep(1000)
          if (!alive()) return
        }
        setCount(null)
        const video = videoRef.current
        if (!video) break
        try {
          const { mirrored, setPhoto } = useSessionStore.getState()
          setPhoto(index, captureFrame(video, mirrored))
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Capture failed.')
          break
        }
        setFlash(true)
        await sleep(160)
        setFlash(false)
        await sleep(700)
        if (!alive()) return
      }
      if (alive()) reset()
    },
    [videoRef, reset],
  )

  return { busy, count, flash, activeIndex, error, run, cancel }
}
