import {
  Copy,
  Download,
  Gamepad2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  ShieldOff,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { countModeChanges } from '../../lib/game-mode/index.ts'
import { useI18n } from '../../lib/i18n/index.ts'
import { useGameMode } from '../../store/game-mode.ts'
import { useStudio } from '../../store/studio.ts'

function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = window.document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'game-mode'
  )
}

export function GameModeMenu() {
  const { t } = useI18n()
  const fileRef = useRef<HTMLInputElement>(null)

  const menuOpen = useGameMode((state) => state.menuOpen)
  const setMenuOpen = useGameMode((state) => state.setMenuOpen)
  const modes = useGameMode((state) => state.modes)
  const activeModeId = useGameMode((state) => state.activeModeId)
  const baseSnapshot = useGameMode((state) => state.baseSnapshot)
  const busy = useGameMode((state) => state.busy)
  const driftDetected = useGameMode((state) => state.driftDetected)
  const startNewMode = useGameMode((state) => state.startNewMode)
  const startEditMode = useGameMode((state) => state.startEditMode)
  const duplicateMode = useGameMode((state) => state.duplicateMode)
  const deleteMode = useGameMode((state) => state.deleteMode)
  const activateMode = useGameMode((state) => state.activateMode)
  const deactivateMode = useGameMode((state) => state.deactivateMode)
  const importModes = useGameMode((state) => state.importModes)
  const exportModes = useGameMode((state) => state.exportModes)

  const studioKeymap = useStudio((state) => state.keymap)
  const referenceKeymap = baseSnapshot ?? studioKeymap
  const activeMode = modes.find((mode) => mode.id === activeModeId) ?? null

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, setMenuOpen])

  if (!menuOpen) return null

  function handleExportAll() {
    const doc = exportModes()
    if (!doc) return
    downloadJson('rawkey-game-modes.json', doc)
  }

  function handleExportOne(id: string, name: string) {
    const doc = exportModes(id)
    if (!doc) return
    downloadJson(`${slugify(name)}.game-mode.json`, doc)
  }

  async function handleImport(file: File | undefined) {
    if (!file) return
    try {
      importModes(JSON.parse(await file.text()))
    } catch {
      useStudio.setState({
        message: { kind: 'error', text: (messages) => messages.topBar.invalidJson },
      })
    }
  }

  return (
    <aside
      className="gm-drawer"
      role="dialog"
      aria-label={t.gameMode.menuTitle}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div className="gm-drawer-head">
        <div className="gm-drawer-title-wrap">
          <h2 className="gm-drawer-title">
            <Gamepad2 size={15} aria-hidden="true" />
            {t.gameMode.menuTitle}
          </h2>
          <p className="gm-drawer-subtitle">{t.gameMode.menuSubtitle}</p>
        </div>
        <button
          type="button"
          className="gm-close-btn"
          aria-label={t.gameMode.close}
          onClick={() => setMenuOpen(false)}
        >
          <X size={16} />
        </button>
      </div>

      {activeMode ? (
        <div className="gm-active-banner">
          <div className="gm-active-copy">
            <p className="gm-active-title">{t.gameMode.activeBannerTitle(activeMode.name)}</p>
            <p className="gm-active-hint">{t.gameMode.activeBannerHint}</p>
          </div>
          <div className="gm-active-actions">
            {driftDetected ? (
              <button
                type="button"
                className="studio-btn"
                disabled={busy}
                onClick={() => void activateMode(activeMode.id)}
              >
                <Play size={12} /> {t.gameMode.reapply}
              </button>
            ) : null}
            <button
              type="button"
              className="studio-btn is-on"
              disabled={busy}
              onClick={() => void deactivateMode()}
            >
              <RotateCcw size={12} /> {t.gameMode.deactivate}
            </button>
          </div>
        </div>
      ) : null}

      {driftDetected && activeMode ? (
        <div className="gm-drift-notice" role="note">
          <TriangleAlert size={14} aria-hidden="true" />
          <span>{t.gameMode.driftNotice}</span>
        </div>
      ) : null}

      <div className="gm-list">
        {modes.length === 0 ? (
          <div className="gm-empty">
            <p className="gm-empty-title">{t.gameMode.emptyTitle}</p>
            <p className="gm-empty-body">{t.gameMode.emptyBody}</p>
            <div className="gm-empty-actions">
              <button
                type="button"
                className="studio-btn"
                onClick={() => startNewMode('fps-left')}
              >
                <Gamepad2 size={13} /> {t.gameMode.newFpsPreset}
              </button>
            </div>
          </div>
        ) : (
          modes.map((mode) => {
            const isActive = mode.id === activeModeId
            const changed = countModeChanges(referenceKeymap, mode)
            return (
              <div key={mode.id} className={`gm-card${isActive ? ' is-active' : ''}`}>
                <div className="gm-card-top">
                  <div className="gm-card-info">
                    <div className="gm-card-title-row">
                      <span className="gm-card-name">{mode.name}</span>
                      {isActive ? <span className="gm-pill-active">{t.gameMode.activeBadge}</span> : null}
                    </div>
                    <p className="gm-card-meta">
                      {mode.lockWinKey ? `${t.gameMode.lockWinBadge} · ` : ''}
                      {t.gameMode.changedKeys(changed)}
                    </p>
                  </div>
                  {isActive ? (
                    <button
                      type="button"
                      className="studio-btn is-on"
                      disabled={busy}
                      onClick={() => void deactivateMode()}
                    >
                      <RotateCcw size={12} /> {t.gameMode.restoreShort}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="studio-btn is-select"
                      disabled={busy}
                      onClick={() => void activateMode(mode.id)}
                    >
                      <Play size={12} /> {t.gameMode.activate}
                    </button>
                  )}
                </div>

                <div className="gm-card-footer">
                  <span className="gm-pill-meta">
                    {mode.lockWinKey ? (
                      <>
                        <ShieldOff size={11} aria-hidden="true" />
                        {t.gameMode.lockWinBadge}
                      </>
                    ) : (
                      mode.keyboard
                    )}
                  </span>
                  <div className="gm-card-tools">
                    <button
                      type="button"
                      className="studio-btn is-icon is-ghost"
                      title={t.gameMode.edit}
                      aria-label={t.gameMode.edit}
                      onClick={() => startEditMode(mode.id)}
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      type="button"
                      className="studio-btn is-icon is-ghost"
                      title={t.gameMode.duplicate}
                      aria-label={t.gameMode.duplicate}
                      onClick={() => duplicateMode(mode.id)}
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      type="button"
                      className="studio-btn is-icon is-ghost"
                      title={t.gameMode.exportOne}
                      aria-label={t.gameMode.exportOne}
                      onClick={() => handleExportOne(mode.id, mode.name)}
                    >
                      <Download size={12} />
                    </button>
                    <button
                      type="button"
                      className="studio-btn is-icon is-ghost gm-btn-danger"
                      disabled={busy}
                      title={t.gameMode.delete}
                      aria-label={t.gameMode.delete}
                      onClick={() => void deleteMode(mode.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      <div className="gm-drawer-footer">
        <button
          type="button"
          className="studio-btn is-ghost gm-footer-new"
          onClick={() => startNewMode('blank')}
        >
          <Plus size={13} /> {t.gameMode.newBlank}
        </button>
        <div className="gm-footer-group">
          <button
            type="button"
            className="studio-btn"
            disabled={modes.length === 0}
            title={t.gameMode.exportAll}
            onClick={handleExportAll}
          >
            {t.topBar.export}
          </button>
          <button
            type="button"
            className="studio-btn"
            title={t.gameMode.importModes}
            onClick={() => fileRef.current?.click()}
          >
            {t.topBar.import}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              void handleImport(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
      </div>
    </aside>
  )
}
