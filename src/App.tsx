import { StepHeader } from './components/layout/StepHeader'
import { CameraSetupPage } from './pages/CameraSetupPage'
import { CapturePage } from './pages/CapturePage'
import { EditorPage } from './pages/EditorPage'
import { ExportPage } from './pages/ExportPage'
import { PreviewPage } from './pages/PreviewPage'
import { WelcomePage } from './pages/WelcomePage'
import { useAppStore } from './store/useAppStore'

function CurrentPage() {
  const page = useAppStore((s) => s.page)
  switch (page) {
    case 'welcome':
      return <WelcomePage />
    case 'camera-setup':
      return <CameraSetupPage />
    case 'capture':
      return <CapturePage />
    case 'editor':
      return <EditorPage />
    case 'preview':
      return <PreviewPage />
    case 'export':
      return <ExportPage />
  }
}

export default function App() {
  return (
    <div className="flex h-full flex-col">
      <StepHeader />
      <div className="min-h-0 flex-1">
        <CurrentPage />
      </div>
    </div>
  )
}
