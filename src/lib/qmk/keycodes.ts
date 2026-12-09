/**
 * Subset of QMK keycodes from `quantum/keycodes.h` (basic HID usages)
 * and `quantum/quantum_keycodes.h`:
 * `MO(n) = 0x5220 | n`, `TG(n) = 0x5260 | n` (32 layers),
 * `TD(n) = 0x5700 | n` (tap dance index, 0–255).
 *
 * Combos and Macros are intentionally absent. Add them beside this dictionary
 * when those VIA/Vial opcodes are implemented.
 */

import { MESSAGES, type Locale } from '../i18n/messages.ts'

export const QK_MOMENTARY = 0x5220
export const QK_MOMENTARY_MAX = 0x523f
export const QK_TOGGLE_LAYER = 0x5260
export const QK_TOGGLE_LAYER_MAX = 0x527f
export const QK_TAP_DANCE = 0x5700
export const QK_TAP_DANCE_MAX = 0x57ff
export const QK_TO = 0x5200
export const QK_TO_MAX = 0x521f
export const QK_MACRO = 0x7700
export const QK_MACRO_MAX = 0x771f
export const QK_MODS = 0x0100
export const QK_MODS_MAX = 0x1fff
export const QK_MOD_TAP = 0x2000
export const QK_MOD_TAP_MAX = 0x3fff
export const QK_LAYER_TAP = 0x4000
export const QK_LAYER_TAP_MAX = 0x4fff
export const QK_LAYER_MOD = 0x5000
export const QK_LAYER_MOD_MAX = 0x51ff

export const KC_NO = 0x0000
export const KC_TRNS = 0x0001

export type KeycodeCategory = 'basic' | 'modifiers' | 'navigation' | 'layer' | 'special'

export interface KeycodeEntry {
  name: string
  value: number
  category: KeycodeCategory
  /** What the code does on a normal keyboard, shown next to the QMK name. */
  legend: string
}

const LEGEND: Record<string, string> = {
  KC_NO: 'Desligada',
  KC_TRNS: 'Transparente',
  KC_A: 'A',
  KC_B: 'B',
  KC_C: 'C',
  KC_D: 'D',
  KC_E: 'E',
  KC_F: 'F',
  KC_G: 'G',
  KC_H: 'H',
  KC_I: 'I',
  KC_J: 'J',
  KC_K: 'K',
  KC_L: 'L',
  KC_M: 'M',
  KC_N: 'N',
  KC_O: 'O',
  KC_P: 'P',
  KC_Q: 'Q',
  KC_R: 'R',
  KC_S: 'S',
  KC_T: 'T',
  KC_U: 'U',
  KC_V: 'V',
  KC_W: 'W',
  KC_X: 'X',
  KC_Y: 'Y',
  KC_Z: 'Z',
  KC_1: '1',
  KC_2: '2',
  KC_3: '3',
  KC_4: '4',
  KC_5: '5',
  KC_6: '6',
  KC_7: '7',
  KC_8: '8',
  KC_9: '9',
  KC_0: '0',
  KC_ENT: 'Enter',
  KC_ESC: 'Esc',
  KC_BSPC: 'Backspace',
  KC_TAB: 'Tab',
  KC_SPC: 'Espaço',
  KC_MINS: '-',
  KC_EQL: '=',
  KC_LBRC: '[',
  KC_RBRC: ']',
  KC_BSLS: '\\',
  KC_SCLN: ';',
  KC_QUOT: "'",
  KC_GRV: '`',
  KC_COMM: ',',
  KC_DOT: '.',
  KC_SLSH: '/',
  KC_F1: 'F1',
  KC_F2: 'F2',
  KC_F3: 'F3',
  KC_F4: 'F4',
  KC_F5: 'F5',
  KC_F6: 'F6',
  KC_F7: 'F7',
  KC_F8: 'F8',
  KC_F9: 'F9',
  KC_F10: 'F10',
  KC_F11: 'F11',
  KC_F12: 'F12',
  KC_F13: 'F13',
  KC_F14: 'F14',
  KC_F15: 'F15',
  KC_F16: 'F16',
  KC_F17: 'F17',
  KC_F18: 'F18',
  KC_F19: 'F19',
  KC_F20: 'F20',
  KC_F21: 'F21',
  KC_F22: 'F22',
  KC_F23: 'F23',
  KC_F24: 'F24',
  KC_CAPS: 'Caps Lock',
  KC_PSCR: 'Print Screen',
  KC_MUTE: 'Mudo',
  KC_VOLU: 'Volume +',
  KC_VOLD: 'Volume -',
  KC_MPLY: 'Play/Pause',
  KC_MSTP: 'Stop',
  KC_MSEL: 'Mídia',
  KC_MYCM: 'Meu computador',
  KC_LCTL: 'Ctrl esquerdo',
  KC_LSFT: 'Shift esquerdo',
  KC_LALT: 'Alt esquerdo',
  KC_LGUI: 'Win esquerdo',
  KC_RCTL: 'Ctrl direito',
  KC_RSFT: 'Shift direito',
  KC_RALT: 'Alt direito',
  KC_RGUI: 'Win direito',
  KC_INS: 'Insert',
  KC_HOME: 'Home',
  KC_PGUP: 'Page Up',
  KC_DEL: 'Delete',
  KC_END: 'End',
  KC_PGDN: 'Page Down',
  KC_RGHT: '→',
  KC_LEFT: '←',
  KC_DOWN: '↓',
  KC_UP: '↑',
}

export function keycodeLegend(name: string, locale: Locale = 'pt-BR'): string {
  const localized = MESSAGES[locale].keycodes.legends[name]
  if (localized) return localized
  const known = LEGEND[name]
  if (known) return known
  const layer = /^(MO|TG)\((\d+)\)$/.exec(name)
  if (layer) {
    return layer[1] === 'MO'
      ? MESSAGES[locale].keycodes.holdLayer(layer[2]!)
      : MESSAGES[locale].keycodes.toggleLayer(layer[2]!)
  }
  const tapDance = /^TD\((\d+)\)$/.exec(name)
  if (tapDance) return MESSAGES[locale].keycodes.tapDance(tapDance[1]!)
  const toLayer = /^TO\((\d+)\)$/.exec(name)
  if (toLayer) return MESSAGES[locale].keycodes.toLayer(toLayer[1]!)
  const macro = /^M(\d+)$/.exec(name)
  if (macro) return MESSAGES[locale].keycodes.macro(macro[1]!)
  return name
}

const BASIC: Array<[string, number]> = [
  ['KC_A', 0x0004],
  ['KC_B', 0x0005],
  ['KC_C', 0x0006],
  ['KC_D', 0x0007],
  ['KC_E', 0x0008],
  ['KC_F', 0x0009],
  ['KC_G', 0x000a],
  ['KC_H', 0x000b],
  ['KC_I', 0x000c],
  ['KC_J', 0x000d],
  ['KC_K', 0x000e],
  ['KC_L', 0x000f],
  ['KC_M', 0x0010],
  ['KC_N', 0x0011],
  ['KC_O', 0x0012],
  ['KC_P', 0x0013],
  ['KC_Q', 0x0014],
  ['KC_R', 0x0015],
  ['KC_S', 0x0016],
  ['KC_T', 0x0017],
  ['KC_U', 0x0018],
  ['KC_V', 0x0019],
  ['KC_W', 0x001a],
  ['KC_X', 0x001b],
  ['KC_Y', 0x001c],
  ['KC_Z', 0x001d],
  ['KC_1', 0x001e],
  ['KC_2', 0x001f],
  ['KC_3', 0x0020],
  ['KC_4', 0x0021],
  ['KC_5', 0x0022],
  ['KC_6', 0x0023],
  ['KC_7', 0x0024],
  ['KC_8', 0x0025],
  ['KC_9', 0x0026],
  ['KC_0', 0x0027],
  ['KC_ENT', 0x0028],
  ['KC_ESC', 0x0029],
  ['KC_BSPC', 0x002a],
  ['KC_TAB', 0x002b],
  ['KC_SPC', 0x002c],
  ['KC_MINS', 0x002d],
  ['KC_EQL', 0x002e],
  ['KC_LBRC', 0x002f],
  ['KC_RBRC', 0x0030],
  ['KC_BSLS', 0x0031],
  ['KC_SCLN', 0x0033],
  ['KC_QUOT', 0x0034],
  ['KC_GRV', 0x0035],
  ['KC_COMM', 0x0036],
  ['KC_DOT', 0x0037],
  ['KC_SLSH', 0x0038],
  ['KC_F1', 0x003a],
  ['KC_F2', 0x003b],
  ['KC_F3', 0x003c],
  ['KC_F4', 0x003d],
  ['KC_F5', 0x003e],
  ['KC_F6', 0x003f],
  ['KC_F7', 0x0040],
  ['KC_F8', 0x0041],
  ['KC_F9', 0x0042],
  ['KC_F10', 0x0043],
  ['KC_F11', 0x0044],
  ['KC_F12', 0x0045],
  ['KC_F13', 0x0068],
  ['KC_F14', 0x0069],
  ['KC_F15', 0x006a],
  ['KC_F16', 0x006b],
  ['KC_F17', 0x006c],
  ['KC_F18', 0x006d],
  ['KC_F19', 0x006e],
  ['KC_F20', 0x006f],
  ['KC_F21', 0x0070],
  ['KC_F22', 0x0071],
  ['KC_F23', 0x0072],
  ['KC_F24', 0x0073],
  ['KC_CAPS', 0x0039],
  ['KC_PSCR', 0x0046],
]

const MEDIA: Array<[string, number]> = [
  ['KC_MUTE', 0x00a8],
  ['KC_VOLU', 0x00a9],
  ['KC_VOLD', 0x00aa],
  ['KC_MPLY', 0x00ae],
  ['KC_MSTP', 0x00ad],
  ['KC_MSEL', 0x00af],
  ['KC_MYCM', 0x00b3],
]

const MODIFIERS: Array<[string, number]> = [
  ['KC_LCTL', 0x00e0],
  ['KC_LSFT', 0x00e1],
  ['KC_LALT', 0x00e2],
  ['KC_LGUI', 0x00e3],
  ['KC_RCTL', 0x00e4],
  ['KC_RSFT', 0x00e5],
  ['KC_RALT', 0x00e6],
  ['KC_RGUI', 0x00e7],
]

const NAVIGATION: Array<[string, number]> = [
  ['KC_INS', 0x0049],
  ['KC_HOME', 0x004a],
  ['KC_PGUP', 0x004b],
  ['KC_DEL', 0x004c],
  ['KC_END', 0x004d],
  ['KC_PGDN', 0x004e],
  ['KC_RGHT', 0x004f],
  ['KC_LEFT', 0x0050],
  ['KC_DOWN', 0x0051],
  ['KC_UP', 0x0052],
]

function entries(pairs: Array<[string, number]>, category: KeycodeCategory): KeycodeEntry[] {
  return pairs.map(([name, value]) => ({ name, value, category, legend: keycodeLegend(name) }))
}

function layerEntries(): KeycodeEntry[] {
  const list: KeycodeEntry[] = []
  for (let layer = 0; layer <= 3; layer += 1) {
    const momentary = `MO(${layer})`
    const toggle = `TG(${layer})`
    list.push({
      name: momentary,
      value: QK_MOMENTARY | layer,
      category: 'layer',
      legend: keycodeLegend(momentary),
    })
    list.push({
      name: toggle,
      value: QK_TOGGLE_LAYER | layer,
      category: 'layer',
      legend: keycodeLegend(toggle),
    })
    const toLayer = `TO(${layer})`
    list.push({
      name: toLayer,
      value: QK_TO | layer,
      category: 'layer',
      legend: keycodeLegend(toLayer),
    })
  }
  return list
}

function macroEntries(): KeycodeEntry[] {
  return Array.from({ length: 16 }, (_, index) => {
    const name = `M${index}`
    return { name, value: QK_MACRO + index, category: 'special' as const, legend: keycodeLegend(name) }
  })
}

export const KEYCODES: KeycodeEntry[] = [
  { name: 'KC_NO', value: KC_NO, category: 'special', legend: keycodeLegend('KC_NO') },
  { name: 'KC_TRNS', value: KC_TRNS, category: 'special', legend: keycodeLegend('KC_TRNS') },
  ...entries(BASIC, 'basic'),
  ...entries(MODIFIERS, 'modifiers'),
  ...entries(NAVIGATION, 'navigation'),
  ...entries(MEDIA, 'basic'),
  ...layerEntries(),
  ...macroEntries(),
]

const byName = new Map<string, number>(KEYCODES.map((entry) => [entry.name, entry.value]))
const byValue = new Map<number, string>()
for (const entry of KEYCODES) {
  if (!byValue.has(entry.value)) byValue.set(entry.value, entry.name)
}

const LAYER_PATTERN = /^(MO|TG)\((\d+)\)$/
const TAP_DANCE_PATTERN = /^TD\((\d+)\)$/
const TO_PATTERN = /^TO\((\d+)\)$/

/** Long names used by Vial backups, mapped to the short QMK alias we store. */
const VIAL_ALIASES: Record<string, string> = {
  KC_GRAVE: 'KC_GRV',
  KC_ESCAPE: 'KC_ESC',
  KC_BSPACE: 'KC_BSPC',
  KC_BACKSPACE: 'KC_BSPC',
  KC_ENTER: 'KC_ENT',
  KC_SPACE: 'KC_SPC',
  KC_MINUS: 'KC_MINS',
  KC_EQUAL: 'KC_EQL',
  KC_LBRACKET: 'KC_LBRC',
  KC_RBRACKET: 'KC_RBRC',
  KC_BSLASH: 'KC_BSLS',
  KC_SCOLON: 'KC_SCLN',
  KC_QUOTE: 'KC_QUOT',
  KC_COMMA: 'KC_COMM',
  KC_SLASH: 'KC_SLSH',
  KC_CAPSLOCK: 'KC_CAPS',
  KC_PSCREEN: 'KC_PSCR',
  KC_DELETE: 'KC_DEL',
  KC_INSERT: 'KC_INS',
  KC_PGDOWN: 'KC_PGDN',
  KC_RIGHT: 'KC_RGHT',
  KC_LCTRL: 'KC_LCTL',
  KC_RCTRL: 'KC_RCTL',
  KC_LSHIFT: 'KC_LSFT',
  KC_RSHIFT: 'KC_RSFT',
  KC_LCMD: 'KC_LGUI',
  KC_RCMD: 'KC_RGUI',
  KC_LWIN: 'KC_LGUI',
  KC_RWIN: 'KC_RGUI',
}

export function keycodeFromName(name: string): number | null {
  const trimmed = name.trim()
  const canonical = VIAL_ALIASES[trimmed] ?? trimmed
  const known = byName.get(canonical)
  if (known !== undefined) return known
  if (trimmed === 'KC_TRANSPARENT' || trimmed === '_______') return KC_TRNS
  if (trimmed === 'XXXXXXX') return KC_NO
  const layer = LAYER_PATTERN.exec(trimmed)
  if (layer) {
    const index = Number(layer[2])
    if (!Number.isInteger(index) || index < 0 || index > 31) return null
    return (layer[1] === 'MO' ? QK_MOMENTARY : QK_TOGGLE_LAYER) | index
  }
  const tapDance = TAP_DANCE_PATTERN.exec(trimmed)
  if (tapDance) {
    const index = Number(tapDance[1])
    if (!Number.isInteger(index) || index < 0 || index > 0xff) return null
    return QK_TAP_DANCE | index
  }
  const toLayer = TO_PATTERN.exec(trimmed)
  if (toLayer) {
    const index = Number(toLayer[1])
    if (!Number.isInteger(index) || index < 0 || index > 31) return null
    return QK_TO | index
  }
  const layerTap = /^LT(\d+)\(([^)]+)\)$/.exec(trimmed)
  if (layerTap) {
    const layer = Number(layerTap[1])
    const kc = tokenToBasic(layerTap[2] ?? '')
    if (!Number.isInteger(layer) || layer < 0 || layer > 15 || kc === null) return null
    return QK_LAYER_TAP | (layer << 8) | kc
  }
  const modTap = /^(LCTL_T|LSFT_T|LALT_T|LGUI_T|RCTL_T|RSFT_T|RALT_T|RGUI_T)\(([^)]+)\)$/.exec(
    trimmed,
  )
  if (modTap) {
    const mod = MOD_TAP_BITS[modTap[1] ?? '']
    const kc = tokenToBasic(modTap[2] ?? '')
    if (mod === undefined || kc === null) return null
    return QK_MOD_TAP | (mod << 8) | kc
  }
  if (/^0x[0-9a-fA-F]{1,4}$/.test(trimmed)) return Number.parseInt(trimmed, 16)
  return null
}

const MOD_TAP_BITS: Record<string, number> = {
  LCTL_T: 0x01,
  LSFT_T: 0x02,
  LALT_T: 0x04,
  LGUI_T: 0x08,
  RCTL_T: 0x11,
  RSFT_T: 0x12,
  RALT_T: 0x14,
  RGUI_T: 0x18,
}

const MOD_TAP_NAMES: Record<number, string> = {
  0x01: 'LCTL_T',
  0x02: 'LSFT_T',
  0x04: 'LALT_T',
  0x08: 'LGUI_T',
  0x11: 'RCTL_T',
  0x12: 'RSFT_T',
  0x14: 'RALT_T',
  0x18: 'RGUI_T',
}

const MOD_BITS: Array<[number, string]> = [
  [0x01, 'LCTL'],
  [0x02, 'LSFT'],
  [0x04, 'LALT'],
  [0x08, 'LGUI'],
  [0x11, 'RCTL'],
  [0x12, 'RSFT'],
  [0x14, 'RALT'],
  [0x18, 'RGUI'],
]

function tokenToBasic(token: string): number | null {
  const upper = token.trim().toUpperCase()
  const candidates = upper.startsWith('KC_') ? [upper] : [upper, `KC_${upper}`]
  for (const name of candidates) {
    const canonical = VIAL_ALIASES[name] ?? name
    const value = byName.get(canonical)
    if (value !== undefined && value <= 0xff) return value
  }
  return null
}

function basicLabel(kc: number): string {
  const name = byValue.get(kc)
  if (!name) return keycodeHex(kc)
  return name.replace(/^KC_/, '')
}

export type KeycapKind = 'alpha' | 'modifier' | 'layer' | 'transparent' | 'empty' | 'other'

export function keycapKind(value: number): KeycapKind {
  if (value === KC_TRNS) return 'transparent'
  if (value === KC_NO) return 'empty'
  if (
    (value >= QK_LAYER_TAP && value <= QK_LAYER_TAP_MAX) ||
    (value >= QK_LAYER_MOD && value <= QK_TOGGLE_LAYER_MAX) ||
    (value >= QK_TAP_DANCE && value <= QK_TAP_DANCE_MAX)
  ) {
    return 'layer'
  }
  if (
    (value >= QK_MODS && value <= QK_MODS_MAX) ||
    (value >= QK_MOD_TAP && value <= QK_MOD_TAP_MAX) ||
    (value >= 0xe0 && value <= 0xe7)
  ) {
    return 'modifier'
  }
  if (value === 0x29) return 'layer'
  if (value === 0x28 || value === 0x2a || value === 0x2b) return 'modifier'
  if ((value >= 0x04 && value <= 0x27) || (value >= 0x3a && value <= 0x45)) return 'alpha'
  return 'other'
}

export function keycodeToName(value: number): string {
  const known = byValue.get(value)
  if (known) return known
  if (value >= QK_MOMENTARY && value <= QK_MOMENTARY_MAX) return `MO(${value & 0x1f})`
  if (value >= QK_TOGGLE_LAYER && value <= QK_TOGGLE_LAYER_MAX) return `TG(${value & 0x1f})`
  if (value >= QK_TAP_DANCE && value <= QK_TAP_DANCE_MAX) return `TD(${value & 0xff})`
  if (value >= QK_TO && value <= QK_TO_MAX) return `TO(${value & 0x1f})`
  if (value >= QK_MACRO && value <= QK_MACRO_MAX) return `M${value - QK_MACRO}`
  if (value >= QK_MOD_TAP && value <= QK_MOD_TAP_MAX) {
    const mod = (value >> 8) & 0x1f
    const label = basicLabel(value & 0xff)
    const name = MOD_TAP_NAMES[mod]
    return name ? `${name}(${label})` : `MT(${mod},${label})`
  }
  if (value >= QK_LAYER_TAP && value <= QK_LAYER_TAP_MAX) {
    const layer = (value >> 8) & 0x0f
    return `LT${layer}(${basicLabel(value & 0xff)})`
  }
  if (value >= QK_LAYER_MOD && value <= QK_LAYER_MOD_MAX) {
    const layer = (value >> 5) & 0x0f
    const mod = value & 0x1f
    return `LM${layer}(${MOD_BITS.find(([bit]) => bit === mod)?.[1] ?? mod})`
  }
  if (value >= QK_MODS && value <= QK_MODS_MAX) {
    const mods = (value >> 8) & 0x1f
    const named = MOD_BITS.find(([bit]) => bit === mods)?.[1]
    return `${named ?? `MOD${mods}`}(${basicLabel(value & 0xff)})`
  }
  return keycodeHex(value)
}

export function keycodeHex(value: number): string {
  return `0x${(value & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`
}

/** Short label drawn on a keycap. */
export function keycodeLabel(value: number): string {
  return keycodeToName(value).replace(/^KC_/, '')
}

/** Primary legend plus a smaller secondary code for the keycap face. */
export function keycapFace(value: number): { primary: string; secondary: string } {
  const name = keycodeToName(value)
  return {
    primary: keycodeLabel(value),
    secondary: name.startsWith('KC_') ? name : keycodeHex(value),
  }
}

/** Human-readable key for a numeric code, such as "A" for KC_A. */
export function keycodeMeaning(value: number, locale: Locale = 'pt-BR'): string {
  return keycodeLegend(keycodeToName(value), locale)
}
