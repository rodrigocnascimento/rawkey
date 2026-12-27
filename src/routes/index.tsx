import { createFileRoute } from '@tanstack/react-router'
import { Languages } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { KeyboardFlat } from '../components/studio/KeyboardFlat.tsx'
import { KeyboardInput } from '../components/studio/KeyboardInput.tsx'
import { KeyPicker } from '../components/studio/KeyPicker.tsx'
import { SplashLoader } from '../components/studio/SplashLoader.tsx'
import { TopBar } from '../components/studio/TopBar.tsx'
import { WebMcpBridge } from '../components/studio/WebMcpBridge.tsx'
import type { StageView, StudioTheme } from '../components/studio/theme.ts'
import { useI18n, useLocale } from '../lib/i18n/index.ts'
import { useStudio } from '../store/studio.ts'

const KeyboardStage = lazy(() =>
  import('../components/studio/KeyboardStage.tsx').then((mod) => ({ default: mod.KeyboardStage })),
)

export const Route = createFileRoute('/')({ component: StudioPage })

function StudioPage() {
  const hydrateBrowser = useStudio((state) => state.hydrateBrowser)
  const hydrateLocale = useLocale((state) => state.hydrateLocale)
  const { locale, setLocale, t } = useI18n()
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<StageView>('space')
  const [theme, setTheme] = useState<StudioTheme>('dark')

  useEffect(() => {
    setReady(true)
    hydrateLocale()
    const saved = window.localStorage.getItem('studio-theme')
    if (saved === 'light' || saved === 'dark') setTheme(saved)
    void hydrateBrowser()
  }, [hydrateBrowser, hydrateLocale])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('studio-theme', theme)
  }, [theme])

  return (
    <main className="studio-shell">
      <SplashLoader />
      <KeyboardInput />
      <WebMcpBridge />
      <TopBar theme={theme} onTheme={setTheme} />
      <div className="studio-stage">
        <div className="stage-switch">
          <div className="stage-group" role="group" aria-label={t.stage.viewAria}>
            <button
              type="button"
              className={`studio-btn stage-btn${view === 'flat' ? ' is-on' : ''}`}
              onClick={() => setView('flat')}
            >
              2.5D
            </button>
            <button
              type="button"
              className={`studio-btn stage-btn${view === 'space' ? ' is-on' : ''}`}
              onClick={() => setView('space')}
            >
              3D
            </button>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={locale === 'en-US'}
            className="studio-btn stage-btn stage-lang-btn"
            aria-label={t.topBar.switchLanguage}
            title={t.topBar.switchLanguage}
            onClick={() => setLocale(locale === 'pt-BR' ? 'en-US' : 'pt-BR')}
          >
            <Languages size={15} />
            <span className={`stage-lang-toggle${locale === 'en-US' ? ' is-en' : ''}`} aria-hidden="true">
              <span className="stage-lang-thumb" />
              <span className={`stage-lang-option${locale === 'pt-BR' ? ' is-on' : ''}`}>PT</span>
              <span className={`stage-lang-option${locale === 'en-US' ? ' is-on' : ''}`}>EN</span>
            </span>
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
