/** Physical key in QMK/KLE units. Rotation is optional for later split boards. */
export interface KeyPosition {
  x: number
  y: number
  row: number
  col: number
  w?: number
  h?: number
  r?: number
  rx?: number
  ry?: number
}

export const KEY_UNIT_PX = 54

export function matrixSize(layout: KeyPosition[]): { rows: number; cols: number } {
  let rows = 0
  let cols = 0
  for (const key of layout) {
    rows = Math.max(rows, key.row + 1)
    cols = Math.max(cols, key.col + 1)
  }
  return { rows, cols }
}

export function emptyKeymap(
  layers: number,
  rows: number,
  cols: number,
  fill = 0,
): number[][][] {
  return Array.from({ length: layers }, () =>
    Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill)),
  )
}

export function cloneKeymap(keymap: number[][][]): number[][][] {
  return keymap.map((layer) => layer.map((row) => row.slice()))
}
