import { useEffect, useState } from 'react'
import { loadFonts } from '../lib/fonts'

/** True once the bundled fonts are loaded, so canvas text is drawn with the right face. */
export function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    void loadFonts().then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return ready
}
