import { Check, Copy, Info, Power, RotateCcw, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../lib/i18n/index.ts'
import { WEBMCP_TOOL_NAMES } from '../../lib/webmcp/index.ts'
import { getWebMcpStatus, useAiStore } from '../../store/ai.ts'
import { useStudio } from '../../store/studio.ts'

export function AiAssistantPanel() {
  const { t } = useI18n()
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const webMcpSupported = useAiStore((state) => state.webMcpSupported)
  const webMcpSurface = useAiStore((state) => state.webMcpSurface)
  const webMcpEnabled = useAiStore((state) => state.webMcpEnabled)
  const webMcpRegistered = useAiStore((state) => state.webMcpRegistered)
  const pendingAiChanges = useAiStore((state) => state.pendingAiChanges)
  const lastBatchBackup = useAiStore((state) => state.lastBatchBackup)
  const applying = useAiStore((state) => state.applying)
  const setWebMcpEnabled = useAiStore((state) => state.setWebMcpEnabled)
  const applyPendingChanges = useAiStore((state) => state.applyPendingChanges)
  const discardPendingChanges = useAiStore((state) => state.discardPendingChanges)
  const undoLastBatch = useAiStore((state) => state.undoLastBatch)

  const setLayer = useStudio((state) => state.setLayer)
  const selectKey = useStudio((state) => state.selectKey)

  const status = getWebMcpStatus({ webMcpSupported, webMcpEnabled, webMcpRegistered })
  const surfaceLabel =
    webMcpSurface === 'navigator'
      ? 'navigator.modelContext'
      : webMcpSurface === 'document'
        ? 'document.modelContext'
        : null

  async function copyPrompt(prompt: string, index: number) {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(prompt)
      setCopiedIndex(index)
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current))
      }, 1500)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="ai-panel">
      <div className="ai-status-row">
        <div className="ai-status-group">
          <span
            className={`studio-badge${status === 'active' ? ' is-on' : ''}`}
            title={surfaceLabel ?? undefined}
          >
            <span className="studio-dot" />
            {status === 'active'
              ? t.ai.webMcpActive
              : status === 'supported'
                ? t.ai.webMcpPaused
                : t.ai.webMcpUnavailable}
          </span>
          {surfaceLabel ? <code className="ai-surface-tag">{surfaceLabel}</code> : null}
          {webMcpSupported ? (
            <button
              type="button"
              className="studio-btn"
              onClick={() => setWebMcpEnabled(!webMcpEnabled)}
            >
              <Power size={12} />
              {webMcpEnabled ? t.ai.disableWebMcp : t.ai.enableWebMcp}
            </button>
          ) : null}
        </div>
        {lastBatchBackup ? (
          <button
            type="button"
            className="studio-btn"
            disabled={applying}
            onClick={() => void undoLastBatch()}
          >
            <RotateCcw size={12} />
            {t.ai.undoLastBatch(lastBatchBackup.changedCount)}
          </button>
        ) : null}
      </div>

      {pendingAiChanges ? (
        <div className="ai-preview-card">
          <div className="ai-preview-head">
            <div className="ai-preview-heading">
              <span className="ai-preview-title">
                <Sparkles size={13} />
                {t.ai.previewTitle}
              </span>
              <p className="ai-preview-summary">{pendingAiChanges.summary}</p>
              <p className="ai-preview-hint">
                {t.ai.previewPendingHint}
                {pendingAiChanges.rejectedCount > 0
                  ? ` · ${t.ai.rejectedSummary(pendingAiChanges.rejectedCount)}`
                  : ''}
              </p>
            </div>
            <div className="ai-preview-actions">
              <button
                type="button"
                className="studio-btn ai-btn-apply"
                disabled={applying}
                onClick={() => void applyPendingChanges()}
              >
                <Check size={13} />
                {applying ? t.ai.applying : t.ai.applyToKeyboard}
              </button>
              <button
                type="button"
                className="studio-btn"
                disabled={applying}
                onClick={discardPendingChanges}
              >
                <X size={13} />
                {t.ai.discard}
              </button>
            </div>
          </div>

          <div className="ai-diff-list">
            {pendingAiChanges.changes.map((change) => (
              <button
                key={`${change.layer}:${change.row}:${change.col}`}
                type="button"
                className="ai-diff-chip"
                onClick={() => {
                  setLayer(change.layer)
                  selectKey({ row: change.row, col: change.col })
                }}
              >
                <span className="ai-diff-loc">
                  L{change.layer} [{change.row},{change.col}]
                </span>
                <span className="ai-diff-prev">{change.previousKeycode}</span>
                <span className="ai-diff-arrow" aria-hidden="true">
                  →
                </span>
                <span className="ai-diff-next">{change.nextKeycode}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {status === 'active' ? (
        <div className="ai-info-grid">
          <div className="ai-section">
            <p className="ai-section-label">{t.ai.exposedTools}</p>
            <div className="ai-tool-list">
              {WEBMCP_TOOL_NAMES.map((name) => (
                <code key={name} className="ai-tool-chip">
                  {name}
                </code>
              ))}
            </div>
            {!pendingAiChanges ? <p className="ai-empty-note">{t.ai.noPendingProposal}</p> : null}
          </div>

          <div className="ai-section">
            <p className="ai-section-label">{t.ai.examplePrompts}</p>
            <div className="ai-prompt-list">
              {t.ai.prompts.map((prompt, index) => (
                <button
                  key={prompt}
                  type="button"
                  className="ai-prompt-chip"
                  title={t.ai.copyPrompt}
                  onClick={() => void copyPrompt(prompt, index)}
                >
                  <span className="ai-prompt-text">{prompt}</span>
                  <span className="ai-prompt-copy">
                    {copiedIndex === index ? <Check size={12} /> : <Copy size={12} />}
                    {copiedIndex === index ? t.ai.copied : null}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : status === 'unsupported' ? (
        <div className="ai-notice" role="note">
          <Info size={15} className="ai-notice-icon" aria-hidden="true" />
          <div className="ai-notice-copy">
            <p className="ai-notice-title">{t.ai.unsupportedTitle}</p>
            <p className="ai-notice-body">{t.ai.unsupportedBody}</p>
          </div>
        </div>
      ) : (
        <p className="ai-empty-note">{t.ai.noPendingProposal}</p>
      )}
    </div>
  )
}
