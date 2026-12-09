import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { KEYCODES, keycapFace, keycapKind, keycodeHex, type KeycodeCategory } from '../../lib/qmk/keycodes.ts'
import { useStudio } from '../../store/studio.ts'

const CATEGORIES: Array<{ id: KeycodeCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'basic', label: 'Basic' },
  { id: 'modifiers', label: 'Modifiers' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'layer', label: 'Layer' },
  { id: 'special', label: 'Special' },
]

export function KeyPicker() {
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
      if (!needle) return true
      return entry.name.toLowerCase().includes(needle) || entry.legend.toLowerCase().includes(needle)
    })
  }, [category, query])

  const summary = selected
    ? `Matrix [${selected.row}, ${selected.col}]${face ? ` · ${face.primary}` : ''}${code !== null ? ` · ${keycodeHex(code)}` : ''}`
    : 'Nenhuma tecla selecionada'

  return (
    <section className={`studio-dock${open ? '' : ' is-shut'}`} aria-label="Atribuir tecla">
      <div className="dock-bar">
        <button
          type="button"
          className="studio-btn"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          {open ? 'Recolher' : 'Expandir'}
        </button>
        {open ? (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar keycode"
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
          {listening ? 'Ouvindo…' : 'Escutar tecla'}
        </button>
      </div>
      {open ? (
        <>
          <div className="dock-filters">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`studio-tab${category === item.id ? ' is-on' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="dock-grid">
            {visible.map((entry) => (
              <button
                key={entry.name}
                type="button"
                title={`${entry.legend} · ${entry.name}`}
                className={`dock-key cap-${keycapKind(entry.value)}`}
                onClick={() => void assignKey(entry.value)}
              >
                <span className="cap-primary">{entry.legend}</span>
                <span className="cap-secondary">{entry.name}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </section>
  )
}
