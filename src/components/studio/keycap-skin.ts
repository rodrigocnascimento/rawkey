const CREAM = '#f3ecdf'
const CAP_GRAY = '#b7b7bc'
const CAP_ORANGE = '#ff5a28'

/** Positions from the physical Silakka54: gray modifiers, orange Esc and inner right thumb. */
const GRAY_KEYS = new Set(['1:0', '1:1', '1:2', '2:0', '2:1', '4:3', '4:4', '5:0', '9:3', '9:4'])
const ORANGE_KEYS = new Set(['0:0', '9:5'])

export function silakkaCap(row: number, col: number): { color: string; ink: 'light' | 'dark' } {
  const id = `${row}:${col}`
  if (ORANGE_KEYS.has(id)) return { color: CAP_ORANGE, ink: 'light' }
  if (GRAY_KEYS.has(id)) return { color: CAP_GRAY, ink: 'dark' }
  return { color: CREAM, ink: 'dark' }
}
