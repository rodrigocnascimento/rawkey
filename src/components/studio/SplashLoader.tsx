import { useEffect, useState } from 'react'
import { useI18n } from '../../lib/i18n/index.ts'

const HOLD_MS = 1700
const FADE_MS = 350

export function SplashLoader() {
  const { t } = useI18n()
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setLeaving(true), HOLD_MS)
    const hideTimer = window.setTimeout(() => setVisible(false), HOLD_MS + FADE_MS)
    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(hideTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      className={`splash-overlay${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={t.splash.loading}
    >
      <div className="splash-card">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="RawKey"
          className="splash-logo"
          width={180}
          height={180}
          decoding="sync"
          fetchPriority="high"
        />
        <div className="splash-track" aria-hidden="true">
          <div className="splash-bar" />
        </div>
      </div>
    </div>
  )
}
