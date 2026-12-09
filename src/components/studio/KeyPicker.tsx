import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useI18n } from '../../lib/i18n/index.ts'
import {
  KEYCODES,
  keycapFace,
  keycapKind,
  keycodeHex,
  keycodeLegend,
  type KeycodeCategory,
} from '../../lib/qmk/keycodes.ts'
import { useStudio } from '../../store/studio.ts'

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
  const assignKey = useStudio((state) => state.assignKey)
  const selected = useStudio((state) => state.selected)
  const listening = useStudio((state) => state.listening)
  const setListening = useStudio((state) => state.setListening)
  const keymap = useStudio((state) => state.keymap)
  const activeLayer = useStudio((state) => state.activeLayer)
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
        {open ? (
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
        <button
          type="button"
          className={`studio-btn is-light${listening ? ' is-on' : ''}`}
          disabled={!selected}
          onClick={() => setListening(!listening)}
        >
          {listening ? t.picker.listening : t.picker.listenKey}
        </button>
      </div>
      {open ? (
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
      ) : null}
    </section>
  )
}
