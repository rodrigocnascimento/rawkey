import { useMemo } from 'react'
import { keycapFace } from '../../lib/qmk/keycodes.ts'
import type { ValidatedKeyChange } from '../../lib/webmcp/types.ts'
import { useAiStore } from '../../store/ai.ts'
import { useStudio } from '../../store/studio.ts'
import { silakkaCap } from './keycap-skin.ts'
import { casesFor, layoutToKeys } from './silakka-geometry.ts'

const UNIT = 52

/** CSS projection of the same Silakka placement the 3D stage uses. */
export function KeyboardFlat() {
  const layout = useStudio((state) => state.layout)
  const keymap = useStudio((state) => state.keymap)
  const activeLayer = useStudio((state) => state.activeLayer)
  const selected = useStudio((state) => state.selected)
  const pressCounts = useStudio((state) => state.pressCounts)
  const selectKey = useStudio((state) => state.selectKey)
  const pressKey = useStudio((state) => state.pressKey)
  const engageKey = useStudio((state) => state.engageKey)
  const releaseKey = useStudio((state) => state.releaseKey)
  const pendingAiChanges = useAiStore((state) => state.pendingAiChanges)
  const keys = useMemo(() => layoutToKeys(layout), [layout])
  const cases = useMemo(() => casesFor(keys), [keys])
  const pendingByCell = useMemo(() => {
    const map = new Map<string, ValidatedKeyChange>()
    if (!pendingAiChanges) return map
    for (const change of pendingAiChanges.changes) {
      if (change.layer === activeLayer) {
        map.set(`${change.row}:${change.col}`, change)
      }
    }
    return map
  }, [activeLayer, pendingAiChanges])
  const layer = keymap[activeLayer] ?? []

  return (
    <div className="flat-board" onPointerDown={() => selectKey(null)}>
      {cases.map((spec) => (
        <div
          key={`${spec.half}:${spec.part}`}
          className={`flat-case flat-case-${spec.part}`}
          style={{
            left: `calc(50% + ${spec.position[0] * UNIT}px)`,
            top: `calc(50% + ${spec.position[2] * UNIT}px)`,
            width: spec.size[0] * UNIT,
            height: spec.size[2] * UNIT,
          }}
        />
      ))}
      {keys.map((spec) => {
        const id = `${spec.row}:${spec.col}`
        const pending = pendingByCell.get(id)
        const code = pending ? pending.nextCode : (layer[spec.row]?.[spec.col] ?? 0)
        const face = keycapFace(code)
        const skin = silakkaCap(spec.row, spec.col)
        const pressed = (pressCounts[id] ?? 0) > 0
        const isSelected = selected?.row === spec.row && selected?.col === spec.col
        const marked = pressed || isSelected
        const isPreview = pending !== undefined
        const ink = marked || isPreview || skin.ink === 'dark' ? '#2a2a2e' : '#fff7ed'
        const inkDim = marked || isPreview || skin.ink === 'dark' ? '#5e5e66' : '#ffedd5'
        return (
          <button
            key={id}
            type="button"
            title={pending ? `${pending.previousKeycode} → ${pending.nextKeycode}` : undefined}
            className={`cap${pressed ? ' is-down' : ''}${isSelected ? ' is-selected' : ''}${isPreview ? ' is-ai-preview' : ''}`}
            style={{
              left: `calc(50% + ${spec.position[0] * UNIT}px)`,
              top: `calc(50% + ${spec.position[2] * UNIT}px)`,
              transform: `translate(-50%, -50%) rotate(${spec.rotation[1]}rad)`,
              background: marked ? '#ffe14a' : isPreview ? '#6ee7b7' : skin.color,
              color: ink,
            }}
            onPointerDown={(event) => {
              event.stopPropagation()
              selectKey({ row: spec.row, col: spec.col })
              pressKey(spec.row, spec.col, true)
              engageKey(spec.row, spec.col)
            }}
            onPointerUp={(event) => {
              event.stopPropagation()
              pressKey(spec.row, spec.col, false)
              releaseKey(spec.row, spec.col)
            }}
            onPointerLeave={() => pressKey(spec.row, spec.col, false)}
            onPointerCancel={() => pressKey(spec.row, spec.col, false)}
          >
            <span className="cap-primary">{face.primary}</span>
            <span className="cap-secondary" style={{ color: inkDim }}>
              {face.secondary}
            </span>
          </button>
        )
      })}
    </div>
  )
}
