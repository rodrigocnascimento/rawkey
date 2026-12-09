import { Cable, Download, Moon, Sun, TriangleAlert, Unplug, Upload } from 'lucide-react'
import { useRef } from 'react'
import { resolveText, useI18n } from '../../lib/i18n/index.ts'
import { currentKeymapDocument, useStudio } from '../../store/studio.ts'
import type { StudioTheme } from './theme.ts'

export function TopBar({ theme, onTheme }: { theme: StudioTheme; onTheme: (theme: StudioTheme) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const { locale, t } = useI18n()
  const keyboard = useStudio((state) => state.keyboard)
  const mode = useStudio((state) => state.mode)
  const setMode = useStudio((state) => state.setMode)
  const connection = useStudio((state) => state.connection)
  const protocolVersion = useStudio((state) => state.protocolVersion)
  const hidSupported = useStudio((state) => state.hidSupported)
  const layerCount = useStudio((state) => state.layerCount)
  const activeLayer = useStudio((state) => state.activeLayer)
  const setLayer = useStudio((state) => state.setLayer)
  const connect = useStudio((state) => state.connect)
  const disconnect = useStudio((state) => state.disconnect)
  const importDocument = useStudio((state) => state.importDocument)
  const message = useStudio((state) => state.message)
  const connected = connection === 'connected'

  const status = connected
    ? `${keyboard} · VIA ${protocolVersion ?? '?'}`
    : connection === 'connecting'
      ? t.topBar.connecting
      : hidSupported === false
        ? t.topBar.noWebHid
        : t.topBar.disconnected

  const messageText = message ? resolveText(message.text, locale) : null

  function exportJson() {
    const document = currentKeymapDocument()
    const blob = new Blob([JSON.stringify(document, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${document.keyboard}-keymap.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function onImport(file: File | undefined) {
    if (!file) return
    try {
      importDocument(JSON.parse(await file.text()))
    } catch {
      useStudio.setState({
        message: { kind: 'error', text: (messages) => messages.topBar.invalidJson },
      })
    }
  }

  return (
    <header className="studio-header">
      <div className="studio-brand">
        <img
          src={`${import.meta.env.BASE_URL}icon.png`}
          alt=""
          className="studio-brand-icon"
          width={22}
          height={22}
        />
        <p className="studio-title">
          <span className="studio-title-raw">Raw</span>
          <span className="studio-title-key">Key</span>
        </p>
      </div>
      <span className={`studio-badge${connected ? ' is-on' : ''}`} title={status}>
        <span className="studio-dot" />
        {status}
      </span>
      {connected ? (
        <button type="button" className="studio-btn" onClick={() => void disconnect()}>
          <Unplug size={13} /> {t.topBar.disconnect}
        </button>
      ) : (
        <button
          type="button"
          className="studio-btn"
          disabled={connection === 'connecting' || hidSupported === false}
          onClick={() => void connect()}
        >
          <Cable size={13} /> {t.topBar.connect}
        </button>
      )}
      <div className="studio-layers" role="tablist" aria-label={t.topBar.layerAria}>
        {Array.from({ length: layerCount }, (_, layer) => (
          <button
            key={layer}
            type="button"
            role="tab"
            aria-selected={activeLayer === layer}
            title={`Alt+${layer + 1}`}
            onClick={() => setLayer(layer)}
            className={`studio-tab${activeLayer === layer ? ' is-on' : ''}`}
          >
            L{layer}
          </button>
        ))}
      </div>
      <select
        className="studio-select"
        value={mode}
        aria-label={t.topBar.modeAria}
        onChange={(event) => void setMode(event.target.value === 'live' ? 'live' : 'offline')}
      >
        <option value="live">{t.topBar.modeLive}</option>
        <option value="offline">{t.topBar.modeOffline}</option>
      </select>
      <button type="button" className="studio-btn" onClick={exportJson}>
        <Download size={13} /> {t.topBar.export}
      </button>
      <button type="button" className="studio-btn" onClick={() => fileRef.current?.click()}>
        <Upload size={13} /> {t.topBar.import}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json,.vil"
        className="hidden"
        onChange={(event) => {
          void onImport(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <button
        type="button"
        className="studio-btn"
        aria-label={theme === 'dark' ? t.topBar.lightTheme : t.topBar.darkTheme}
        title={theme === 'dark' ? t.topBar.lightTheme : t.topBar.darkTheme}
        onClick={() => onTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
      </button>
      {message && messageText ? (
        <p
          role="status"
          className={`studio-note${message.kind === 'error' ? ' is-error' : message.kind === 'success' ? ' is-ok' : ''}`}
          title={messageText}
        >
          {messageText}
        </p>
      ) : (
        <span className="studio-note" />
      )}
      <span className="studio-warning" title={t.topBar.betaNotice}>
        <TriangleAlert size={13} aria-hidden="true" />
        <span className="studio-warning-text">{t.topBar.betaNotice}</span>
      </span>
    </header>
  )
}
