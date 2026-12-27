import { isGameModeExportFile } from '../game-mode/io.ts'
import { MESSAGES, type Locale, type LocalizedText, type Messages } from '../i18n/index.ts'
import { KC_NO, keycodeFromName, keycodeToName } from './keycodes.ts'
import type { TapDance } from './layer-gesture.ts'
import { emptyKeymap, matrixSize, type KeyPosition } from './layout.ts'
import { SILAKKA54_COLS, SILAKKA54_LAYOUT, SILAKKA54_NAME, SILAKKA54_ROWS } from './presets/silakka54.ts'

/**
 * Portable keymap document. A later step can feed `layers` to `qmk json2c`
 * and `qmk compile`; this module only validates and converts names.
 */
/** Tap dance as stored in our keymap file: four keycode names plus the term in ms. */
export interface TapDanceDocument {
  tap: string
  hold: string
  doubleTap: string
  tapHold: string
  term: number
}

/**
 * Fields copied from a Vial backup. The studio does not edit them;
 * they stay in the file so an export does not drop macros, combos, or settings.
 */
export const VIAL_EXTRA_KEYS = [
  'version',
  'uid',
  'encoder_layout',
  'layout_options',
  'macro',
  'vial_protocol',
  'via_protocol',
  'combo',
  'key_override',
  'alt_repeat_key',
  'settings',
] as const

export type VialExtraKey = (typeof VIAL_EXTRA_KEYS)[number]
export type VialExtras = Partial<Record<VialExtraKey, unknown>>

export interface KeymapDocument {
  keyboard: string
  layout: KeyPosition[]
  layers: string[][][]
  tapDances: TapDanceDocument[]
  vial?: VialExtras
}

export interface ParsedKeymap {
  keyboard: string
  layout: KeyPosition[]
  keymap: number[][][]
  rows: number
  cols: number
  layerCount: number
  source: 'json' | 'vial'
  tapDances: TapDance[]
  vial: VialExtras
}

export type ParseResult =
  | { ok: true; value: ParsedKeymap }
  | { ok: false; error: string; localizedError: LocalizedText }

type KeymapIoError = (m: Messages['keymapIo']) => string

function fail(format: KeymapIoError, locale: Locale): ParseResult {
  return {
    ok: false,
    error: format(MESSAGES[locale].keymapIo),
    localizedError: (t) => format(t.keymapIo),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readPosition(value: unknown, index: number): KeyPosition | KeymapIoError {
  if (!isRecord(value)) return (m) => m.keyNotObject(index)
  const { x, y, row, col, w, h, r, rx, ry } = value
  if (typeof x !== 'number' || typeof y !== 'number') {
    return (m) => m.keyNeedsXY(index)
  }
  if (typeof row !== 'number' || typeof col !== 'number') {
    return (m) => m.keyNeedsRowCol(index)
  }
  const position: KeyPosition = { x, y, row, col }
  if (typeof w === 'number') position.w = w
  if (typeof h === 'number') position.h = h
  if (typeof r === 'number') position.r = r
  if (typeof rx === 'number') position.rx = rx
  if (typeof ry === 'number') position.ry = ry
  return position
}

export function exportKeymapDocument(
  keyboard: string,
  layout: KeyPosition[],
  keymap: number[][][],
  tapDances: readonly TapDance[] = [],
  vial: VialExtras = {},
): KeymapDocument {
  const document: KeymapDocument = {
    keyboard,
    layout,
    layers: keymap.map((layer) => layer.map((row) => row.map((code) => keycodeToName(code)))),
    tapDances: tapDances.map(tapDanceToDocument),
  }
  if (Object.keys(vial).length > 0) document.vial = vial
  return document
}

function tapDanceToDocument(dance: TapDance): TapDanceDocument {
  return {
    tap: keycodeToName(dance.tap),
    hold: keycodeToName(dance.hold),
    doubleTap: keycodeToName(dance.doubleTap),
    tapHold: keycodeToName(dance.tapHold),
    term: dance.term,
  }
}

function readTapDances(raw: unknown): TapDance[] | KeymapIoError {
  if (raw === undefined) return []
  if (!Array.isArray(raw)) return (m) => m.tapDancesNotArray
  const dances: TapDance[] = []
  for (let index = 0; index < raw.length; index += 1) {
    const entry = raw[index]
    if (!isRecord(entry)) return (m) => m.tapDanceNotObject(index)
    const names = [entry.tap, entry.hold, entry.doubleTap, entry.tapHold]
    const codes: number[] = []
    for (const name of names) {
      if (typeof name !== 'string') return (m) => m.tapDanceMissingFields(index)
      const code = keycodeFromName(name)
      if (code === null) return (m) => m.tapDanceUnknownKeycode(index, name)
      codes.push(code)
    }
    const term = entry.term
    dances.push({
      tap: codes[0] ?? KC_NO,
      hold: codes[1] ?? KC_NO,
      doubleTap: codes[2] ?? KC_NO,
      tapHold: codes[3] ?? KC_NO,
      term: typeof term === 'number' ? term : 200,
    })
  }
  return dances
}

function readVialExtras(raw: unknown): VialExtras | KeymapIoError {
  if (raw === undefined) return {}
  if (!isRecord(raw)) return (m) => m.vialNotObject
  return pickVialExtras(raw)
}

function pickVialExtras(raw: Record<string, unknown>): VialExtras {
  const extras: VialExtras = {}
  for (const key of VIAL_EXTRA_KEYS) {
    if (key in raw) extras[key] = raw[key]
  }
  return extras
}

export function parseKeymapDocument(raw: unknown, locale: Locale = 'pt-BR'): ParseResult {
  if (isGameModeExportFile(raw)) {
    return fail((m) => m.gameModeFileInDefaultImport, locale)
  }
  if (!isRecord(raw)) return fail((m) => m.jsonNotObject, locale)
  if (typeof raw.keyboard !== 'string' || raw.keyboard.length === 0) {
    return fail((m) => m.missingKeyboard, locale)
  }
  if (!Array.isArray(raw.layout) || raw.layout.length === 0) {
    return fail((m) => m.missingLayout, locale)
  }
  const layout: KeyPosition[] = []
  for (let index = 0; index < raw.layout.length; index += 1) {
    const position = readPosition(raw.layout[index], index)
    if (typeof position === 'function') return fail(position, locale)
    layout.push(position)
  }
  if (!Array.isArray(raw.layers) || raw.layers.length === 0) {
    return fail((m) => m.missingLayers, locale)
  }

  const tapDances = readTapDances(raw.tapDances)
  if (typeof tapDances === 'function') return fail(tapDances, locale)
  const vial = readVialExtras(raw.vial)
  if (typeof vial === 'function') return fail(vial, locale)

  const { rows, cols } = matrixSize(layout)
  const keymap = emptyKeymap(raw.layers.length, rows, cols)
  for (let layerIndex = 0; layerIndex < raw.layers.length; layerIndex += 1) {
    const layer = raw.layers[layerIndex]
    if (!Array.isArray(layer) || layer.length !== rows) {
      return fail((m) => m.layerRowCount(layerIndex, rows), locale)
    }
    for (let row = 0; row < rows; row += 1) {
      const line = layer[row]
      if (!Array.isArray(line) || line.length !== cols) {
        return fail((m) => m.layerColCount(layerIndex, row, cols), locale)
      }
      for (let col = 0; col < cols; col += 1) {
        const name = line[col]
        if (typeof name !== 'string') {
          const where = `[${layerIndex}][${row}][${col}]`
          return fail((m) => m.invalidKeycodeAt(where), locale)
        }
        const code = keycodeFromName(name)
        if (code === null) {
          return fail((m) => m.unknownKeycode(name), locale)
        }
        keymap[layerIndex]![row]![col] = code
      }
    }
  }

  return {
    ok: true,
    value: {
      keyboard: raw.keyboard,
      layout,
      keymap,
      rows,
      cols,
      layerCount: raw.layers.length,
      source: 'json',
      tapDances,
      vial,
    },
  }
}

function isVialBackup(raw: unknown): raw is Record<string, unknown> {
  if (!isRecord(raw) || !Array.isArray(raw.layout) || raw.layout.length === 0) return false
  const firstLayer = raw.layout[0]
  return Array.isArray(firstLayer) && Array.isArray(firstLayer[0])
}

function cellKeycode(cell: unknown, where: string): number | KeymapIoError {
  if (cell === -1) return KC_NO
  if (typeof cell === 'number') return cell
  if (typeof cell === 'string') {
    const code = keycodeFromName(cell)
    if (code === null) return (m) => m.unknownKeycodeAt(cell, where)
    return code
  }
  return (m) => m.invalidKeycodeAt(where)
}

/**
 * Vial saves a `.vil` backup as JSON. `layout` is the keymap matrix
 * (layer → row → column). `-1` is an empty matrix slot. Positions come from
 * the Silakka54 preset when the matrix is 10×6; otherwise keys sit on a grid.
 * Tap-dance hold actions are kept so the preview can follow MO/TG/TO.
 * Macros, combos, key overrides, and settings are copied into `vial`
 * and written back on export. They are not edited here.
 */
export function parseVialBackup(raw: unknown, locale: Locale = 'pt-BR'): ParseResult {
  if (!isVialBackup(raw)) return fail((m) => m.notVialBackup, locale)
  const layers = raw.layout as unknown[][][]
  const rows = layers[0]?.length ?? 0
  const cols = layers[0]?.[0]?.length ?? 0
  if (rows === 0 || cols === 0) return fail((m) => m.emptyVialLayout, locale)

  const keymap = emptyKeymap(layers.length, rows, cols, KC_NO)
  const occupied: boolean[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false))

  for (let layerIndex = 0; layerIndex < layers.length; layerIndex += 1) {
    const layer = layers[layerIndex]
    if (!Array.isArray(layer) || layer.length !== rows) {
      return fail((m) => m.vialLayerRowCount(layerIndex, rows), locale)
    }
    for (let row = 0; row < rows; row += 1) {
      const line = layer[row]
      if (!Array.isArray(line) || line.length !== cols) {
        return fail((m) => m.layerColCount(layerIndex, row, cols), locale)
      }
      for (let col = 0; col < cols; col += 1) {
        const code = cellKeycode(line[col], `[${layerIndex}][${row}][${col}]`)
        if (typeof code === 'function') return fail(code, locale)
        keymap[layerIndex]![row]![col] = code
        if (line[col] !== -1) occupied[row]![col] = true
      }
    }
  }

  const silakka = rows === SILAKKA54_ROWS && cols === SILAKKA54_COLS
  const layout = silakka
    ? SILAKKA54_LAYOUT
    : occupied.flatMap((rowFlags, row) =>
        rowFlags.flatMap((present, col) => (present ? [{ x: col, y: row, row, col }] : [])),
      )

  return {
    ok: true,
    value: {
      keyboard: silakka ? SILAKKA54_NAME : 'vial',
      layout,
      keymap,
      rows,
      cols,
      layerCount: layers.length,
      source: 'vial',
      tapDances: parseTapDances(raw.tap_dance),
      vial: pickVialExtras(raw),
    },
  }
}

function parseTapDances(raw: unknown): TapDance[] {
  if (!Array.isArray(raw)) return []
  const dances: TapDance[] = []
  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length < 4) continue
    const codes = [0, 1, 2, 3].map((index) => {
      const cell = entry[index]
      if (typeof cell !== 'string') return KC_NO
      return keycodeFromName(cell) ?? KC_NO
    })
    dances.push({
      tap: codes[0] ?? KC_NO,
      hold: codes[1] ?? KC_NO,
      doubleTap: codes[2] ?? KC_NO,
      tapHold: codes[3] ?? KC_NO,
      term: typeof entry[4] === 'number' ? entry[4] : 200,
    })
  }
  return dances
}

export function parseImportedKeymap(raw: unknown, locale: Locale = 'pt-BR'): ParseResult {
  if (isVialBackup(raw)) return parseVialBackup(raw, locale)
  return parseKeymapDocument(raw, locale)
}
