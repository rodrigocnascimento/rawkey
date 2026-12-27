import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../../lib/i18n/index.ts'
import {
  KEYCODES,
  keycapFace,
  keycapKind,
  keycodeHex,
  keycodeLegend,
  type KeycodeCategory,
} from '../../lib/qmk/keycodes.ts'
import { getWebMcpStatus, useAiStore } from '../../store/ai.ts'
import { useStudio } from '../../store/studio.ts'
import { AiAssistantPanel } from './AiAssistantPanel.tsx'

type DockTab = 'keycodes' | 'ai'

const CATEGORY_IDS: Array<KeycodeCategory | 'all'> = [
  'all',
  'basic',
  'modifiers',
  'navigation',
  'layer',
  'special',
]

export function KeyPicker() {
  const { locale, t } = useI18n()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<KeycodeCategory | 'all'>('basic')
  const [open, setOpen] = useState(true)
  const [tab, setTab] = useState<DockTab>('keycodes')

  const assignKey = useStudio((state) => state.assignKey)
  const selected = useStudio((state) => state.selected)
  const listening = useStudio((state) => state.listening)
  const setListening = useStudio((state) => state.setListening)
  const keymap = useStudio((state) => state.keymap)
  const activeLayer = useStudio((state) => state.activeLayer)

  const pendingAiChanges = useAiStore((state) => state.pendingAiChanges)
  const webMcpSupported = useAiStore((state) => state.webMcpSupported)
  const webMcpEnabled = useAiStore((state) => state.webMcpEnabled)
  const webMcpRegistered = useAiStore((state) => state.webMcpRegistered)
  const webMcpStatus = getWebMcpStatus({ webMcpSupported, webMcpEnabled, webMcpRegistered })
  const pendingCount = pendingAiChanges?.changes.length ?? 0

  useEffect(() => {
    if (pendingAiChanges) {
      setOpen(true)
      setTab('ai')
    }
  }, [pendingAiChanges])

  const code = selected ? (keymap[activeLayer]?.[selected.row]?.[selected.col] ?? 0) : null
  const face = code === null ? null : keycapFace(code)

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return KEYCODES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false
      const legend = keycodeLegend(entry.name, locale)
      if (!needle) return true
      return entry.name.toLowerCase().includes(needle) || legend.toLowerCase().includes(needle)
    }).map((entry) => ({
      ...entry,
      localizedLegend: keycodeLegend(entry.name, locale),
    }))
  }, [category, locale, query])

  const summary = selected
    ? `${t.picker.matrix} [${selected.row}, ${selected.col}]${face ? ` · ${face.primary}` : ''}${code !== null ? ` · ${keycodeHex(code)}` : ''}`
    : t.picker.noKeySelected

  return (
    <section className={`studio-dock${open ? '' : ' is-shut'}`} aria-label={t.picker.dockAria}>
      <div className="dock-bar">
        <button
          type="button"
          className="studio-btn"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          {open ? t.picker.collapse : t.picker.expand}
        </button>

        <div className="dock-tabs" role="tablist" aria-label={t.picker.dockAria}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'keycodes'}
            className={`studio-tab${tab === 'keycodes' ? ' is-on' : ''}`}
            onClick={() => {
              setTab('keycodes')
              setOpen(true)
            }}
          >
            {t.picker.keycodesTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ai'}
            className={`studio-tab dock-ai-tab${tab === 'ai' ? ' is-on' : ''}`}
            onClick={() => {
              setTab('ai')
              setOpen(true)
            }}
          >
            <Sparkles size={12} />
            {t.picker.aiTab}
            {pendingCount > 0 ? (
              <span className="dock-ai-count">{pendingCount}</span>
            ) : webMcpStatus === 'active' ? (
              <span className="dock-ai-dot" aria-hidden="true" />
            ) : null}
          </button>
        </div>

        {open && tab === 'keycodes' ? (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.picker.searchPlaceholder}
            className="dock-search"
          />
        ) : null}
        <p className="dock-meta" title={summary}>
          {summary}
        </p>
        {tab === 'keycodes' ? (
          <button
            type="button"
            className={`studio-btn is-light${listening ? ' is-on' : ''}`}
            disabled={!selected}
            onClick={() => setListening(!listening)}
          >
            {listening ? t.picker.listening : t.picker.listenKey}
          </button>
        ) : null}
      </div>

      {open ? (
        tab === 'keycodes' ? (
          <>
            <div className="dock-filters">
              {CATEGORY_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCategory(id)}
                  className={`studio-tab${category === id ? ' is-on' : ''}`}
                >
                  {t.picker.categories[id]}
                </button>
              ))}
            </div>
            <div className="dock-grid">
              {visible.map((entry) => (
                <button
                  key={entry.name}
                  type="button"
                  title={`${entry.localizedLegend} · ${entry.name}`}
                  className={`dock-key cap-${keycapKind(entry.value)}`}
                  onClick={() => void assignKey(entry.value)}
                >
                  <span className="cap-primary">{entry.localizedLegend}</span>
                  <span className="cap-secondary">{entry.name}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <AiAssistantPanel />
        )
      ) : null}
    </section>
  )
}
