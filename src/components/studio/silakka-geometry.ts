import type { KeyPosition } from '../../lib/qmk/layout.ts'

export interface Key3D {
  row: number
  col: number
  half: 'left' | 'right'
  position: [number, number, number]
  rotation: [number, number, number]
}

export interface Case3D {
  half: 'left' | 'right'
  part: 'alpha' | 'thumb'
  position: [number, number, number]
  size: [number, number, number]
}

/**
 * Column stagger in key units, outer pinky (index 0) toward the inner column.
 * Positive Z sits closer to the user. Middle column is the highest.
 * Upstream keyboard.json is ortholinear; these offsets follow the physical
 * column-staggered Silakka54 (Corne-style).
 */
const STAGGER = [0.78, 0.4, 0.14, 0.0, 0.2, 0.46]
const PITCH = 1
const KEYCAP_Y = 0.46

const LEFT_THUMBS: Record<number, { x: number; z: number; yaw: number }> = {
  3: { x: -3.2, z: 3.22, yaw: 0.62 },
  4: { x: -2.05, z: 3.62, yaw: 0.32 },
  5: { x: -0.9, z: 3.12, yaw: 0.08 },
}

const RIGHT_THUMBS: Record<number, { x: number; z: number; yaw: number }> = {
  5: { x: 0.9, z: 3.12, yaw: -0.08 },
  4: { x: 2.05, z: 3.62, yaw: -0.32 },
  3: { x: 3.2, z: 3.22, yaw: -0.62 },
}

function isSilakka(layout: KeyPosition[]): boolean {
  if (layout.length < 50) return false
  let maxRow = 0
  let maxCol = 0
  for (const key of layout) {
    maxRow = Math.max(maxRow, key.row)
    maxCol = Math.max(maxCol, key.col)
  }
  return maxRow >= 9 && maxCol >= 5
}

function alphaPosition(side: 'left' | 'right', col: number, visualRow: number): [number, number, number] {
  const x = side === 'left' ? -0.72 - (5 - col) * PITCH : 0.72 + (5 - col) * PITCH
  const z = -1.55 + visualRow * PITCH + (STAGGER[col] ?? 0)
  return [x, KEYCAP_Y, z]
}

function placeSilakka(key: KeyPosition): Key3D {
  const left = key.row < 5
  const half = left ? 'left' : 'right'
  if (left && key.row === 4) {
    const thumb = LEFT_THUMBS[key.col] ?? { x: -1.5, z: 2.8, yaw: 0.2 }
    return { row: key.row, col: key.col, half, position: [thumb.x, KEYCAP_Y, thumb.z], rotation: [0, thumb.yaw, 0] }
  }
  if (!left && key.row === 9) {
    const thumb = RIGHT_THUMBS[key.col] ?? { x: 1.5, z: 2.8, yaw: -0.2 }
    return { row: key.row, col: key.col, half, position: [thumb.x, KEYCAP_Y, thumb.z], rotation: [0, thumb.yaw, 0] }
  }
  const visualRow = left ? key.row : key.row - 5
  return {
    row: key.row,
    col: key.col,
    half,
    position: alphaPosition(half, key.col, visualRow),
    rotation: [0, 0, 0],
  }
}

function placeFlat(layout: KeyPosition[]): Key3D[] {
  const keys = layout.map((key) => ({
    row: key.row,
    col: key.col,
    half: (key.x >= 6 ? 'right' : 'left') as 'left' | 'right',
    position: [(key.x - 6) * PITCH, KEYCAP_Y, (key.y - 2) * PITCH] as [number, number, number],
    rotation: [0, 0, 0] as [number, number, number],
  }))
  return centerKeys(keys)
}

function centerKeys(keys: Key3D[]): Key3D[] {
  if (keys.length === 0) return keys
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const key of keys) {
    minX = Math.min(minX, key.position[0])
    maxX = Math.max(maxX, key.position[0])
    minZ = Math.min(minZ, key.position[2])
    maxZ = Math.max(maxZ, key.position[2])
  }
  const cx = (minX + maxX) / 2
  const cz = (minZ + maxZ) / 2
  return keys.map((key) => ({
    ...key,
    position: [key.position[0] - cx, key.position[1], key.position[2] - cz],
  }))
}

export function layoutToKeys(layout: KeyPosition[]): Key3D[] {
  const placed = isSilakka(layout) ? layout.map(placeSilakka) : placeFlat(layout)
  return isSilakka(layout) ? centerKeys(placed) : placed
}

function caseBox(half: 'left' | 'right', part: 'alpha' | 'thumb', group: Key3D[], pad: number): Case3D | null {
  if (group.length === 0) return null
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const key of group) {
    minX = Math.min(minX, key.position[0])
    maxX = Math.max(maxX, key.position[0])
    minZ = Math.min(minZ, key.position[2])
    maxZ = Math.max(maxZ, key.position[2])
  }
  const height = 0.32
  return {
    half,
    part,
    position: [(minX + maxX) / 2, 0.0, (minZ + maxZ) / 2],
    size: [maxX - minX + pad * 2, height, maxZ - minZ + pad * 2],
  }
}

export function casesFor(keys: Key3D[]): Case3D[] {
  return (['left', 'right'] as const).flatMap((half) => {
    const group = keys.filter((key) => key.half === half)
    const thumbs = group.filter((key) => (half === 'left' ? key.row === 4 : key.row === 9))
    const alphas = group.filter((key) => !thumbs.includes(key))
    return [caseBox(half, 'alpha', alphas, 0.58), caseBox(half, 'thumb', thumbs, 0.52)].filter(
      (part): part is Case3D => part !== null,
    )
  })
}
