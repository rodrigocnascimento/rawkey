import { ChevronDown, ChevronUp, RotateCcw, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { applyGameModeToKeymap, overrideKey } from '../../lib/game-mode/index.ts'
import { useI18n } from '../../lib/i18n/index.ts'
import {
  KEYCODES,
  keycapFace,
  keycapKind,
  keycodeHex,
  keycodeLegend,
  type KeycodeCategory,
} from '../../lib/qmk/keycodes.ts'
import { useGameMode } from '../../store/game-mode.ts'
import { useStudio } from '../../store/studio.ts'

const CATEGORY_IDS: Array<KeycodeCategory | 'all'> = [
  'all',
  'basic',
  'modifiers',
  'navigation',
  'layer',
  'special',
]

const DOCK_HEIGHT_KEY = 'rawkey-dock-height'
const DEFAULT_GRID_HEIGHT = 188
const MIN_GRID_HEIGHT = 72
const MAX_GRID_HEIGHT_RATIO = 0.62

export function KeyPicker() {
  const { locale, t } = useI18n()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<KeycodeCategory | 'all'>('basic')
  const [open, setOpen] = useState(true)
  const [gridHeight, setGridHeight] = useState(DEFAULT_GRID_HEIGHT)
  const [resizing, setResizing] = useState(false)
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null)

  useEffect(() => {
    const saved = Number(window.localStorage.getItem(DOCK_HEIGHT_KEY))
    if (Number.isFinite(saved) && saved >= MIN_GRID_HEIGHT) {
      const max = Math.max(MIN_GRID_HEIGHT, Math.round(window.innerHeight * MAX_GRID_HEIGHT_RATIO))
      setGridHeight(Math.min(saved, max))
    }
  }, [])

  function clampHeight(next: number): number {
    const max =
      typeof window !== 'undefined'
        ? Math.max(MIN_GRID_HEIGHT, Math.round(window.innerHeight * MAX_GRID_HEIGHT_RATIO))
        : 480
    return Math.max(MIN_GRID_HEIGHT, Math.min(max, Math.round(next)))
  }

  function onResizeStart(event: React.PointerEvent<HTMLDivElement>) {
    if (!open) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { startY: event.clientY, startHeight: gridHeight }
    setResizing(true)
  }

  function onResizeMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return
    const delta = dragRef.current.startY - event.clientY
    setGridHeight(clampHeight(dragRef.current.startHeight + delta))
  }

  function onResizeEnd(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
    setResizing(false)
    window.localStorage.setItem(DOCK_HEIGHT_KEY, String(gridHeight))
  }

  function onResizeReset() {
    setGridHeight(DEFAULT_GRID_HEIGHT)
    window.localStorage.setItem(DOCK_HEIGHT_KEY, String(DEFAULT_GRID_HEIGHT))
  }
  const assignKey = useStudio((state) => state.assignKey)
  const selected = useStudio((state) => state.selected)
  const listening = useStudio((state) => state.listening)
  const setListening = useStudio((state) => state.setListening)
  const keymap = useStudio((state) => state.keymap)
  const activeLayer = useStudio((state) => state.activeLayer)
  const draft = useGameMode((state) => state.draft)
  const baseSnapshot = useGameMode((state) => state.baseSnapshot)
  const setDraftKey = useGameMode((state) => state.setDraftKey)
  const clearDraftKey = useGameMode((state) => state.clearDraftKey)

  const displayKeymap = useMemo(
    () => (draft ? applyGameModeToKeymap(baseSnapshot ?? keymap, draft) : keymap),
    [baseSnapshot, draft, keymap],
  )
  const code = selected ? (displayKeymap[activeLayer]?.[selected.row]?.[selected.col] ?? 0) : null
  const hasDraftOverride = Boolean(
    draft && selected && overrideKey(activeLayer, selected.row, selected.col) in draft.overrides,
  )
  const face = code === null ? null : keycapFace(code)

  function handleAssign(keycode: number) {
    if (draft && selected) {
      setDraftKey(activeLayer, selected.row, selected.col, keycode)
      return
    }
    void assignKey(keycode)
  }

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
    ? `${t.picker.matrix} [${selected.row},${selected.col}]${face ? ` · ${face.primary}` : ''}${code !== null ? ` · ${keycodeHex(code)}` : ''}`
    : t.picker.noKeySelected

  return (
    <section
      className={`studio-dock${open ? '' : ' is-shut'}${resizing ? ' is-resizing' : ''}`}
      aria-label={t.picker.dockAria}
    >
      {open ? (
        <div
          className="dock-resizer"
          role="separator"
          aria-orientation="horizontal"
          onPointerDown={onResizeStart}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
          onDoubleClick={onResizeReset}
        >
          <span className="dock-resizer-grip" aria-hidden="true" />
        </div>
      ) : null}
      <div className="dock-bar">
        <button
          type="button"
          className="studio-btn is-icon is-ghost"
          aria-expanded={open}
          aria-label={open ? t.picker.collapse : t.picker.expand}
          title={open ? t.picker.collapse : t.picker.expand}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>

        {open ? (
          <>
            <div className="dock-search-wrap">
              <Search size={13} className="dock-search-icon" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.picker.searchPlaceholder}
                className="dock-search"
              />
            </div>

            <div className="dock-filters" role="tablist">
              {CATEGORY_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={category === id}
                  onClick={() => setCategory(id)}
                  className={`studio-tab${category === id ? ' is-select' : ''}`}
                >
                  {t.picker.categories[id]}
                </button>
              ))}
            </div>
          </>
        ) : null}

        <div className="dock-spacer" />

        <p className="dock-meta" title={summary}>
          {summary}
        </p>

        {hasDraftOverride && selected ? (
          <button
            type="button"
            className="studio-btn"
            onClick={() => clearDraftKey(activeLayer, selected.row, selected.col)}
          >
            <RotateCcw size={12} /> {t.gameMode.resetKey}
          </button>
        ) : null}

        <button
          type="button"
          className={`studio-btn${listening ? ' is-select' : ''}`}
          disabled={!selected}
          onClick={() => setListening(!listening)}
        >
          {listening ? t.picker.listening : t.picker.listenKey}
        </button>
      </div>

      {open ? (
        <div className="dock-grid" style={{ height: `${gridHeight}px` }}>
          {visible.map((entry) => (
            <button
              key={entry.name}
              type="button"
              title={`${entry.localizedLegend} · ${entry.name}`}
              className={`dock-key cap-${keycapKind(entry.value)}`}
              onClick={() => handleAssign(entry.value)}
            >
              <span className="cap-primary">{entry.localizedLegend}</span>
              <span className="cap-secondary">{entry.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
