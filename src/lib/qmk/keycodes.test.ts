import { describe, expect, it } from 'vitest'
import { KC_NO, KC_TRNS, keycapFace, keycapKind, keycodeFromName, keycodeMeaning, keycodeToName } from './keycodes.ts'
import { layerGesture } from './layer-gesture.ts'
import { readFileSync } from 'node:fs'
import { exportKeymapDocument, parseImportedKeymap, parseKeymapDocument } from './keymap-io.ts'
import { createSilakka54Keymap, SILAKKA54_LAYOUT } from './presets/silakka54.ts'
import { webHidAvailable } from '../hid/client.ts'

describe('keycodes', () => {
  it('round-trips names and quantum layer codes', () => {
    expect(keycodeFromName('KC_A')).toBe(0x0004)
    expect(keycodeToName(0x0004)).toBe('KC_A')
    expect(keycodeFromName('MO(1)')).toBe(0x5221)
    expect(keycodeToName(0x5221)).toBe('MO(1)')
    expect(keycodeFromName('TG(2)')).toBe(0x5262)
    expect(keycodeToName(0x5262)).toBe('TG(2)')
    expect(keycodeFromName('KC_NO')).toBe(KC_NO)
    expect(keycodeFromName('KC_TRNS')).toBe(KC_TRNS)
    expect(keycodeToName(0xabcd)).toBe('0xABCD')
    expect(keycodeFromName('0xABCD')).toBe(0xabcd)
    expect(keycodeMeaning(0x0004)).toBe('A')
    expect(keycodeMeaning(KC_NO)).toBe('Desligada')
    expect(keycodeMeaning(0x0028)).toBe('Enter')
    expect(keycodeMeaning(0x5221)).toBe('Segura a layer 1')
    expect(keycodeToName(0x5701)).toBe('TD(1)')
    expect(keycodeFromName('TD(1)')).toBe(0x5701)
    expect(keycodeMeaning(0x5701)).toBe('Tap dance 1')
    expect(keycodeToName(0x4000 | (1 << 8) | 0x2c)).toBe('LT1(SPC)')
    expect(keycodeFromName('LT1(SPC)')).toBe(0x4000 | (1 << 8) | 0x2c)
    expect(keycodeToName(0x2000 | (0x01 << 8) | 0x04)).toBe('LCTL_T(A)')
    expect(keycodeFromName('LCTL_T(A)')).toBe(0x2000 | (0x01 << 8) | 0x04)
    expect(keycapKind(0x0004)).toBe('alpha')
    expect(keycapKind(0x0028)).toBe('modifier')
    expect(keycapKind(0x0029)).toBe('layer')
    expect(keycapKind(KC_TRNS)).toBe('transparent')
    expect(keycapFace(KC_TRNS).primary).toBe('TRNS')
    expect(keycapFace(0x0004)).toEqual({ primary: 'A', secondary: 'KC_A' })
  })
})

describe('silakka54 document', () => {
  it('exports and imports the preset', () => {
    expect(SILAKKA54_LAYOUT).toHaveLength(54)
    const keymap = createSilakka54Keymap()
    expect(keycodeToName(keymap[0]![0]![0]!)).toBe('KC_ESC')
    expect(keycodeToName(keymap[0]![4]![4]!)).toBe('MO(1)')
    expect(keycodeToName(keymap[0]![5]![5]!)).toBe('KC_6')
    const document = exportKeymapDocument('silakka54', SILAKKA54_LAYOUT, keymap)
    const parsed = parseKeymapDocument(document)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.value.keymap[0]![5]![0]).toBe(keymap[0]![5]![0])
    expect(parsed.value.layout).toHaveLength(54)
    expect(parsed.value.tapDances).toEqual([])
    expect(document.tapDances).toEqual([])
  })

  it('keeps the Vial tap dance and the rest of the backup in our JSON', () => {
    const raw = JSON.parse(
      readFileSync('C:/Users/rodri/Documents/vial2.0-windows.vil', 'utf8'),
    ) as { macro: unknown; combo: unknown; settings: unknown }
    const parsed = parseImportedKeymap(raw)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const document = exportKeymapDocument(
      parsed.value.keyboard,
      parsed.value.layout,
      parsed.value.keymap,
      parsed.value.tapDances,
      parsed.value.vial,
    )
    expect(document.tapDances[1]).toEqual({
      tap: 'M1',
      hold: 'MO(1)',
      doubleTap: 'KC_NO',
      tapHold: 'KC_NO',
      term: 10,
    })
    expect(document.vial?.macro).toEqual(raw.macro)
    expect(document.vial?.combo).toEqual(raw.combo)
    expect(document.vial?.settings).toEqual(raw.settings)
    const again = parseKeymapDocument(document)
    expect(again.ok).toBe(true)
    if (!again.ok) return
    expect(layerGesture(again.value.keymap[0]![9]![5]!, again.value.tapDances)).toEqual({
      kind: 'momentary',
      layer: 1,
    })
    expect(again.value.vial.macro).toEqual(raw.macro)
  })

  it('reads the real Vial backup and the TD(1) hold', () => {
    const raw = JSON.parse(
      readFileSync('C:/Users/rodri/Documents/vial2.0-windows.vil', 'utf8'),
    ) as unknown
    const parsed = parseImportedKeymap(raw)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(keycodeToName(parsed.value.keymap[0]![9]![5]!)).toBe('TD(1)')
    expect(keycodeToName(parsed.value.keymap[0]![9]![3]!)).toBe('KC_F14')
    expect(layerGesture(parsed.value.keymap[0]![9]![5]!, parsed.value.tapDances)).toEqual({
      kind: 'momentary',
      layer: 1,
    })
  })

  it('reads a Vial .vil backup into the Silakka54 matrix', () => {
    const raw = JSON.parse(
      readFileSync('C:/Users/rodri/Documents/vial1.0-windows.vil', 'utf8'),
    ) as unknown
    const parsed = parseImportedKeymap(raw)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.value.source).toBe('vial')
    expect(parsed.value.keyboard).toBe('silakka54')
    expect(parsed.value.layerCount).toBe(8)
    expect(parsed.value.layout).toHaveLength(54)
    expect(keycodeToName(parsed.value.keymap[0]![0]![0]!)).toBe('KC_GRV')
    expect(keycodeToName(parsed.value.keymap[0]![9]![3]!)).toBe('M0')
    expect(keycodeToName(parsed.value.keymap[0]![9]![5]!)).toBe('TD(1)')
    expect(layerGesture(parsed.value.keymap[0]![9]![5]!, parsed.value.tapDances)).toEqual({
      kind: 'momentary',
      layer: 1,
    })
    expect(keycodeToName(parsed.value.keymap[1]![4]![0]!)).toBe('KC_NO')
  })

  it('rejects an unknown keycode', () => {
    const parsed = parseKeymapDocument({
      keyboard: 'silakka54',
      layout: [{ x: 0, y: 0, row: 0, col: 0 }],
      layers: [[['NOT_A_KEY']]],
    })
    expect(parsed.ok).toBe(false)
  })
})

describe('webhid availability', () => {
  it('is false outside a browser', () => {
    expect(webHidAvailable()).toBe(false)
  })
})
