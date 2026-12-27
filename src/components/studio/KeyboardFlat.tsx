import { useMemo } from 'react'
import { applyGameModeToKeymap } from '../../lib/game-mode/index.ts'
import { keycapFace, keycodeToName } from '../../lib/qmk/keycodes.ts'
import { useGameMode } from '../../store/game-mode.ts'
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
  const draft = useGameMode((state) => state.draft)
  const activeModeId = useGameMode((state) => state.activeModeId)
  const baseSnapshot = useGameMode((state) => state.baseSnapshot)
  const keys = useMemo(() => layoutToKeys(layout), [layout])
  const cases = useMemo(() => casesFor(keys), [keys])
  const referenceBase = baseSnapshot ?? keymap
  const displayKeymap = useMemo(
    () => (draft ? applyGameModeToKeymap(referenceBase, draft) : keymap),
    [draft, keymap, referenceBase],
  )
  const layer = displayKeymap[activeLayer] ?? []
  const baseLayer = referenceBase[activeLayer] ?? []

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
        const code = layer[spec.row]?.[spec.col] ?? 0
        const baseCode = baseLayer[spec.row]?.[spec.col] ?? code
        const isGameChanged = (draft !== null || activeModeId !== null) && code !== baseCode
        const face = keycapFace(code)
        const skin = silakkaCap(spec.row, spec.col)
        const id = `${spec.row}:${spec.col}`
        const pressed = (pressCounts[id] ?? 0) > 0
        const isSelected = selected?.row === spec.row && selected?.col === spec.col
        const marked = pressed || isSelected
        const isDraftHighlight = draft !== null && isGameChanged
        const ink = marked || isDraftHighlight || skin.ink === 'dark' ? '#1e2026' : '#fff7ed'
        const inkDim = marked || isDraftHighlight || skin.ink === 'dark' ? '#5c616e' : '#ffedd5'
        return (
          <button
            key={id}
            type="button"
            title={
              isGameChanged ? `${keycodeToName(baseCode)} → ${keycodeToName(code)}` : undefined
            }
            className={`cap${pressed ? ' is-down' : ''}${isSelected ? ' is-selected' : ''}${isGameChanged ? ' is-game-override' : ''}`}
            style={{
              left: `calc(50% + ${spec.position[0] * UNIT}px)`,
              top: `calc(50% + ${spec.position[2] * UNIT}px)`,
              transform: `translate(-50%, -50%) rotate(${spec.rotation[1]}rad)`,
              background: marked ? '#dbeafe' : isDraftHighlight ? '#fecaca' : skin.color,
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
