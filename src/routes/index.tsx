import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { GameModeDraftBar } from '../components/studio/GameModeDraftBar.tsx'
import { GameModeMenu } from '../components/studio/GameModeMenu.tsx'
import { KeyboardFlat } from '../components/studio/KeyboardFlat.tsx'
import { KeyboardInput } from '../components/studio/KeyboardInput.tsx'
import { KeyPicker } from '../components/studio/KeyPicker.tsx'
import { SplashLoader } from '../components/studio/SplashLoader.tsx'
import { TopBar } from '../components/studio/TopBar.tsx'
import type { StageView, StudioTheme } from '../components/studio/theme.ts'
import { resolveText, useI18n, useLocale } from '../lib/i18n/index.ts'
import { useGameMode } from '../store/game-mode.ts'
import { useStudio } from '../store/studio.ts'

const KeyboardStage = lazy(() =>
  import('../components/studio/KeyboardStage.tsx').then((mod) => ({ default: mod.KeyboardStage })),
)

export const Route = createFileRoute('/')({ component: StudioPage })

function StudioPage() {
  const hydrateBrowser = useStudio((state) => state.hydrateBrowser)
  const connection = useStudio((state) => state.connection)
  const keymap = useStudio((state) => state.keymap)
  const message = useStudio((state) => state.message)
  const hydrateLocale = useLocale((state) => state.hydrateLocale)
  const hydrateGameModes = useGameMode((state) => state.hydrateGameModes)
  const checkHardwareDrift = useGameMode((state) => state.checkHardwareDrift)
  const { locale, t } = useI18n()
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<StageView>('space')
  const [theme, setTheme] = useState<StudioTheme>('dark')

  useEffect(() => {
    setReady(true)
    hydrateLocale()
    hydrateGameModes()
    const saved = window.localStorage.getItem('studio-theme')
    if (saved === 'light' || saved === 'dark') setTheme(saved)
    void hydrateBrowser()
  }, [hydrateBrowser, hydrateGameModes, hydrateLocale])

  useEffect(() => {
    checkHardwareDrift()
  }, [checkHardwareDrift, connection, keymap])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('studio-theme', theme)
  }, [theme])

  const messageText = message ? resolveText(message.text, locale) : null

  return (
    <main className="studio-shell">
      <SplashLoader />
      <KeyboardInput />
      <TopBar theme={theme} onTheme={setTheme} />
      <GameModeDraftBar />
      <div className="studio-stage">
        <div className="stage-switch studio-segment" role="group" aria-label={t.stage.viewAria}>
          <button
            type="button"
            className={`studio-tab${view === 'flat' ? ' is-on' : ''}`}
            onClick={() => setView('flat')}
          >
            2.5D
          </button>
          <button
            type="button"
            className={`studio-tab${view === 'space' ? ' is-on' : ''}`}
            onClick={() => setView('space')}
          >
            3D
          </button>
        </div>

        <GameModeMenu />

        {view === 'flat' ? (
          <KeyboardFlat />
        ) : ready ? (
          <Suspense fallback={<div className="flat-board" />}>
            <KeyboardStage theme={theme} />
          </Suspense>
        ) : (
          <div className="flat-board" />
        )}

        {message && messageText ? (
          <div
            role="status"
            className={`studio-toast${message.kind === 'error' ? ' is-error' : message.kind === 'success' ? ' is-ok' : ''}`}
            title={messageText}
          >
            {messageText}
          </div>
        ) : null}
      </div>
      <KeyPicker />
    </main>
  )
}
