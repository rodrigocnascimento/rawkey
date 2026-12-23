import { Check, Gamepad2, Play, ShieldOff, X } from 'lucide-react'
import { countModeChanges } from '../../lib/game-mode/index.ts'
import { useI18n } from '../../lib/i18n/index.ts'
import { useGameMode } from '../../store/game-mode.ts'
import { useStudio } from '../../store/studio.ts'

export function GameModeDraftBar() {
  const { t } = useI18n()
  const draft = useGameMode((state) => state.draft)
  const baseSnapshot = useGameMode((state) => state.baseSnapshot)
  const busy = useGameMode((state) => state.busy)
  const updateDraftMeta = useGameMode((state) => state.updateDraftMeta)
  const saveDraft = useGameMode((state) => state.saveDraft)
  const cancelDraft = useGameMode((state) => state.cancelDraft)
  const studioKeymap = useStudio((state) => state.keymap)

  if (!draft) return null

  const changed = countModeChanges(baseSnapshot ?? studioKeymap, draft)

  return (
    <div className="gm-draft-bar" role="region" aria-label={t.gameMode.editingLabel}>
      <span className="gm-draft-tag">
        <Gamepad2 size={13} aria-hidden="true" />
        {t.gameMode.editingLabel}
      </span>
      <input
        type="text"
        className="gm-draft-input"
        value={draft.name}
        placeholder={t.gameMode.namePlaceholder}
        onChange={(event) => updateDraftMeta({ name: event.target.value })}
      />
      <label className="gm-draft-check">
        <input
          type="checkbox"
          checked={draft.lockWinKey}
          onChange={(event) => updateDraftMeta({ lockWinKey: event.target.checked })}
        />
        <ShieldOff size={12} aria-hidden="true" />
        {t.gameMode.lockWinLabel}
      </label>
      <span className="gm-pill-meta">{t.gameMode.changedKeys(changed)}</span>
      <span className="gm-draft-hint" title={t.gameMode.draftHint}>
        {t.gameMode.draftHint}
      </span>
      <div className="gm-draft-actions">
        <button
          type="button"
          className="studio-btn is-select"
          disabled={busy}
          onClick={() => void saveDraft(true)}
        >
          <Play size={12} /> {t.gameMode.saveAndActivate}
        </button>
        <button
          type="button"
          className="studio-btn"
          disabled={busy}
          onClick={() => void saveDraft(false)}
        >
          <Check size={12} /> {t.gameMode.save}
        </button>
        <button type="button" className="studio-btn" disabled={busy} onClick={cancelDraft}>
          <X size={12} /> {t.gameMode.cancel}
        </button>
      </div>
    </div>
  )
}
