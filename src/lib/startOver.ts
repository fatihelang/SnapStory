import { useAppStore } from '../store/useAppStore'
import { useEditorStore } from '../store/useEditorStore'
import { useSessionStore } from '../store/useSessionStore'

/** Clears the previous customer's photos and edits; camera settings are kept. */
export function startOver() {
  useSessionStore.getState().clearPhotos()
  useEditorStore.getState().reset()
  useAppStore.getState().resetSession()
}
