import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { KeyboardFlat } from '../components/studio/KeyboardFlat.tsx'
import { KeyboardInput } from '../components/studio/KeyboardInput.tsx'
import { KeyPicker } from '../components/studio/KeyPicker.tsx'
import { SplashLoader } from '../components/studio/SplashLoader.tsx'
import { TopBar } from '../components/studio/TopBar.tsx'
import type { StageView, StudioTheme } from '../components/studio/theme.ts'
import { useStudio } from '../store/studio.ts'

const KeyboardStage = lazy(() =>
  import('../components/studio/KeyboardStage.tsx').then((mod) => ({ default: mod.KeyboardStage })),
)

export const Route = createFileRoute('/')({ component: StudioPage })

function StudioPage() {
  const hydrateBrowser = useStudio((state) => state.hydrateBrowser)
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<StageView>('space')
  const [theme, setTheme] = useState<StudioTheme>('dark')

  useEffect(() => {
    setReady(true)
    const saved = window.localStorage.getItem('studio-theme')
    if (saved === 'light' || saved === 'dark') setTheme(saved)
    void hydrateBrowser()
  }, [hydrateBrowser])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('studio-theme', theme)
  }, [theme])

  return (
    <main className="studio-shell">
      <SplashLoader />
      <KeyboardInput />
      <TopBar theme={theme} onTheme={setTheme} />
      <div className="studio-stage">
        <div className="stage-switch" role="group" aria-label="Vista do teclado">
          <button
            type="button"
            className={`studio-btn${view === 'flat' ? ' is-on' : ''}`}
            onClick={() => setView('flat')}
          >
            2.5D
          </button>
          <button
            type="button"
            className={`studio-btn${view === 'space' ? ' is-on' : ''}`}
            onClick={() => setView('space')}
          >
            3D
          </button>
        </div>
        {view === 'flat' ? (
          <KeyboardFlat />
        ) : ready ? (
          <Suspense fallback={<div className="flat-board" />}>
            <KeyboardStage theme={theme} />
          </Suspense>
        ) : (
          <div className="flat-board" />
        )}
      </div>
      <KeyPicker />
    </main>
  )
}
