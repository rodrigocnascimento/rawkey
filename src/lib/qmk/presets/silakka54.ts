import { keycodeFromName } from '../keycodes.ts'
import { emptyKeymap, type KeyPosition } from '../layout.ts'

/**
 * Positions copied from QMK `keyboards/silakka54/keyboard.json`.
 * Right half starts at x: 7. Right-half columns are mirrored:
 * matrix [5, 5] sits at x: 7. The upstream file has no rotation.
 * Rows 0–4 are the left half, rows 5–9 the right half, 6 columns, 54 keys.
 */
export const SILAKKA54_LAYOUT: KeyPosition[] = [
  { matrix: [0, 0], x: 0, y: 0 },
  { matrix: [0, 1], x: 1, y: 0 },
  { matrix: [0, 2], x: 2, y: 0 },
  { matrix: [0, 3], x: 3, y: 0 },
  { matrix: [0, 4], x: 4, y: 0 },
  { matrix: [0, 5], x: 5, y: 0 },
  { matrix: [5, 5], x: 7, y: 0 },
  { matrix: [5, 4], x: 8, y: 0 },
  { matrix: [5, 3], x: 9, y: 0 },
  { matrix: [5, 2], x: 10, y: 0 },
  { matrix: [5, 1], x: 11, y: 0 },
  { matrix: [5, 0], x: 12, y: 0 },
  { matrix: [1, 0], x: 0, y: 1 },
  { matrix: [1, 1], x: 1, y: 1 },
  { matrix: [1, 2], x: 2, y: 1 },
  { matrix: [1, 3], x: 3, y: 1 },
  { matrix: [1, 4], x: 4, y: 1 },
  { matrix: [1, 5], x: 5, y: 1 },
  { matrix: [6, 5], x: 7, y: 1 },
  { matrix: [6, 4], x: 8, y: 1 },
  { matrix: [6, 3], x: 9, y: 1 },
  { matrix: [6, 2], x: 10, y: 1 },
  { matrix: [6, 1], x: 11, y: 1 },
  { matrix: [6, 0], x: 12, y: 1 },
  { matrix: [2, 0], x: 0, y: 2 },
  { matrix: [2, 1], x: 1, y: 2 },
  { matrix: [2, 2], x: 2, y: 2 },
  { matrix: [2, 3], x: 3, y: 2 },
  { matrix: [2, 4], x: 4, y: 2 },
  { matrix: [2, 5], x: 5, y: 2 },
  { matrix: [7, 5], x: 7, y: 2 },
  { matrix: [7, 4], x: 8, y: 2 },
  { matrix: [7, 3], x: 9, y: 2 },
  { matrix: [7, 2], x: 10, y: 2 },
  { matrix: [7, 1], x: 11, y: 2 },
  { matrix: [7, 0], x: 12, y: 2 },
  { matrix: [3, 0], x: 0, y: 3 },
  { matrix: [3, 1], x: 1, y: 3 },
  { matrix: [3, 2], x: 2, y: 3 },
  { matrix: [3, 3], x: 3, y: 3 },
  { matrix: [3, 4], x: 4, y: 3 },
  { matrix: [3, 5], x: 5, y: 3 },
  { matrix: [8, 5], x: 7, y: 3 },
  { matrix: [8, 4], x: 8, y: 3 },
  { matrix: [8, 3], x: 9, y: 3 },
  { matrix: [8, 2], x: 10, y: 3 },
  { matrix: [8, 1], x: 11, y: 3 },
  { matrix: [8, 0], x: 12, y: 3 },
  { matrix: [4, 3], x: 3, y: 4 },
  { matrix: [4, 4], x: 4, y: 4 },
  { matrix: [4, 5], x: 5, y: 4 },
  { matrix: [9, 5], x: 7, y: 4 },
  { matrix: [9, 4], x: 8, y: 4 },
  { matrix: [9, 3], x: 9, y: 4 },
].map(({ matrix: [row, col], x, y }) => ({ row, col, x, y }))

/** Default keymap from `keymaps/default/keymap.c`, in LAYOUT() order. Layers 2–3 are transparent. */
const LAYER_0 = [
  'KC_ESC', 'KC_1', 'KC_2', 'KC_3', 'KC_4', 'KC_5', 'KC_6', 'KC_7', 'KC_8', 'KC_9', 'KC_0', 'KC_MINS',
  'KC_TAB', 'KC_Q', 'KC_W', 'KC_E', 'KC_R', 'KC_T', 'KC_Y', 'KC_U', 'KC_I', 'KC_O', 'KC_P', 'KC_BSPC',
  'KC_LCTL', 'KC_A', 'KC_S', 'KC_D', 'KC_F', 'KC_G', 'KC_H', 'KC_J', 'KC_K', 'KC_L', 'KC_SCLN', 'KC_QUOT',
  'KC_LSFT', 'KC_Z', 'KC_X', 'KC_C', 'KC_V', 'KC_B', 'KC_N', 'KC_M', 'KC_COMM', 'KC_DOT', 'KC_SLSH', 'KC_RSFT',
  'KC_LGUI', 'MO(1)', 'KC_SPC', 'KC_ENT', 'KC_RCTL', 'KC_RALT',
]

const LAYER_1 = [
  'KC_GRV', 'KC_F1', 'KC_F2', 'KC_F3', 'KC_F4', 'KC_F5', 'KC_F6', 'KC_F7', 'KC_F8', 'KC_F9', 'KC_F10', 'KC_F11',
  'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_PGUP', 'KC_PGDN', 'KC_HOME', 'KC_END', 'KC_DEL', 'KC_F12',
  'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_LEFT', 'KC_DOWN', 'KC_UP', 'KC_RGHT', 'KC_LBRC', 'KC_RBRC',
  'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS',
  'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS',
]

export const SILAKKA54_NAME = 'silakka54'
export const SILAKKA54_ROWS = 10
export const SILAKKA54_COLS = 6
export const SILAKKA54_LAYER_COUNT = 4

function place(names: string[], keymap: number[][][], layer: number): void {
  names.forEach((name, index) => {
    const key = SILAKKA54_LAYOUT[index]
    if (!key) return
    const code = keycodeFromName(name)
    if (code === null) throw new Error(`Unknown preset keycode ${name}`)
    keymap[layer]![key.row]![key.col] = code
  })
}

export function createSilakka54Keymap(): number[][][] {
  const keymap = emptyKeymap(SILAKKA54_LAYER_COUNT, SILAKKA54_ROWS, SILAKKA54_COLS)
  place(LAYER_0, keymap, 0)
  place(LAYER_1, keymap, 1)
  for (const key of SILAKKA54_LAYOUT) {
    keymap[2]![key.row]![key.col] = keycodeFromName('KC_TRNS')!
    keymap[3]![key.row]![key.col] = keycodeFromName('KC_TRNS')!
  }
  return keymap
}
