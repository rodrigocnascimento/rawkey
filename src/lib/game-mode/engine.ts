import { KC_NO, keycodeFromName } from '../qmk/keycodes.ts'
import { cloneKeymap } from '../qmk/layout.ts'
import type { GameModeProfile } from './types.ts'

export const KC_LGUI_CODE = 0x00e3

export interface KeymapDiffEntry {
  layer: number
  row: number
  col: number
  keycode: number
}

export function overrideKey(layer: number, row: number, col: number): string {
  return `${layer}:${row}:${col}`
}

export function parseOverrideKey(key: string): { layer: number; row: number; col: number } | null {
  const match = /^(\d+):(\d+):(\d+)$/.exec(key)
  if (!match) return null
  return {
    layer: Number(match[1]),
    row: Number(match[2]),
    col: Number(match[3]),
  }
}

/**
 * Produces the target keymap by applying a Game Mode's lockWinKey rule and
 * per-cell overrides on top of the base (normal) keymap.
 */
export function applyGameModeToKeymap(
  baseKeymap: number[][][],
  mode: Pick<GameModeProfile, 'overrides' | 'lockWinKey'>,
): number[][][] {
  const next = cloneKeymap(baseKeymap)

  if (mode.lockWinKey) {
    for (let layer = 0; layer < next.length; layer += 1) {
      const layerMatrix = next[layer]!
      for (let row = 0; row < layerMatrix.length; row += 1) {
        const line = layerMatrix[row]!
        for (let col = 0; col < line.length; col += 1) {
          if (line[col] === KC_LGUI_CODE) {
            line[col] = KC_NO
          }
        }
      }
    }
  }

  for (const [key, keycodeName] of Object.entries(mode.overrides)) {
    const pos = parseOverrideKey(key)
    if (!pos) continue
    const code = keycodeFromName(keycodeName)
    if (code === null) continue
    const targetRow = next[pos.layer]?.[pos.row]
    if (!targetRow || pos.col >= targetRow.length) continue
    targetRow[pos.col] = code
  }

  return next
}

/**
 * Returns ONLY the cells that differ between `current` and `target`.
 * Minimizes EEPROM writes when activating, switching, or deactivating modes.
 */
export function diffKeymaps(current: number[][][], target: number[][][]): KeymapDiffEntry[] {
  const entries: KeymapDiffEntry[] = []
  const layers = Math.min(current.length, target.length)
  for (let layer = 0; layer < layers; layer += 1) {
    const curLayer = current[layer] ?? []
    const tgtLayer = target[layer] ?? []
    const rows = Math.min(curLayer.length, tgtLayer.length)
    for (let row = 0; row < rows; row += 1) {
      const curRow = curLayer[row] ?? []
      const tgtRow = tgtLayer[row] ?? []
      const cols = Math.min(curRow.length, tgtRow.length)
      for (let col = 0; col < cols; col += 1) {
        const nextCode = tgtRow[col]
        if (nextCode === undefined) continue
        if (curRow[col] !== nextCode) {
          entries.push({ layer, row, col, keycode: nextCode })
        }
      }
    }
  }
  return entries
}

export function keymapsEqual(a: number[][][], b: number[][][]): boolean {
  if (a.length !== b.length) return false
  for (let layer = 0; layer < a.length; layer += 1) {
    const la = a[layer]!
    const lb = b[layer]!
    if (la.length !== lb.length) return false
    for (let row = 0; row < la.length; row += 1) {
      const ra = la[row]!
      const rb = lb[row]!
      if (ra.length !== rb.length) return false
      for (let col = 0; col < ra.length; col += 1) {
        if (ra[col] !== rb[col]) return false
      }
    }
  }
  return true
}

export function countModeChanges(
  baseKeymap: number[][][],
  mode: Pick<GameModeProfile, 'overrides' | 'lockWinKey'>,
): number {
  const target = applyGameModeToKeymap(baseKeymap, mode)
  return diffKeymaps(baseKeymap, target).length
}
