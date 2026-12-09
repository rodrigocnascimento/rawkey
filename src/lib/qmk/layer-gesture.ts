import {
  KC_NO,
  QK_LAYER_MOD,
  QK_LAYER_MOD_MAX,
  QK_LAYER_TAP,
  QK_LAYER_TAP_MAX,
  QK_MOMENTARY,
  QK_MOMENTARY_MAX,
  QK_TAP_DANCE,
  QK_TAP_DANCE_MAX,
  QK_TO,
  QK_TO_MAX,
  QK_TOGGLE_LAYER,
  QK_TOGGLE_LAYER_MAX,
} from './keycodes.ts'

/** Vial tap dance: single tap, single hold, double tap, tap-hold, term in ms. */
export interface TapDance {
  tap: number
  hold: number
  doubleTap: number
  tapHold: number
  term: number
}

export type LayerGesture =
  | { kind: 'momentary'; layer: number }
  | { kind: 'toggle'; layer: number }
  | { kind: 'move'; layer: number }

/**
 * What a key does to the active layer while it is held.
 * Tap dances use the hold action (`TD(1)` in the Silakka backup holds `MO(1)`).
 */
export function isTapDance(code: number): boolean {
  return code >= QK_TAP_DANCE && code <= QK_TAP_DANCE_MAX
}

export function layerGesture(code: number, dances: readonly TapDance[], depth = 0): LayerGesture | null {
  if (depth > 4) return null
  if (code >= QK_MOMENTARY && code <= QK_MOMENTARY_MAX) return { kind: 'momentary', layer: code & 0x1f }
  if (code >= QK_TOGGLE_LAYER && code <= QK_TOGGLE_LAYER_MAX) {
    return { kind: 'toggle', layer: code & 0x1f }
  }
  if (code >= QK_TO && code <= QK_TO_MAX) return { kind: 'move', layer: code & 0x1f }
  if (code >= QK_LAYER_TAP && code <= QK_LAYER_TAP_MAX) {
    return { kind: 'momentary', layer: (code >> 8) & 0x0f }
  }
  if (code >= QK_LAYER_MOD && code <= QK_LAYER_MOD_MAX) {
    return { kind: 'momentary', layer: (code >> 5) & 0x0f }
  }
  if (code >= QK_TAP_DANCE && code <= QK_TAP_DANCE_MAX) {
    const dance = dances[code & 0xff]
    if (!dance || dance.hold === KC_NO) return null
    return layerGesture(dance.hold, dances, depth + 1)
  }
  return null
}
