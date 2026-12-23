import { create } from 'zustand'
import { hidClient, hidErrorMessage, webHidAvailable } from '../lib/hid/client.ts'
import { matrixPressEdges } from '../lib/hid/protocol.ts'
import { useLocale, type LocalizedText } from '../lib/i18n/index.ts'
import { KC_TRNS, keycodeToName } from '../lib/qmk/keycodes.ts'
import { isTapDance, layerGesture, type TapDance } from '../lib/qmk/layer-gesture.ts'
import { exportKeymapDocument, parseImportedKeymap, type VialExtras } from '../lib/qmk/keymap-io.ts'
import { cloneKeymap, type KeyPosition } from '../lib/qmk/layout.ts'
import {
  createSilakka54Keymap,
  SILAKKA54_COLS,
  SILAKKA54_LAYER_COUNT,
  SILAKKA54_LAYOUT,
  SILAKKA54_NAME,
  SILAKKA54_ROWS,
} from '../lib/qmk/presets/silakka54.ts'
import type { HidConnection } from '../lib/hid/types.ts'

export type StudioMode = 'offline' | 'live'

export interface StatusMessage {
  kind: 'info' | 'success' | 'error'
  text: LocalizedText
}

export interface KeySelection {
  row: number
  col: number
}

export interface KeymapBatchEntry {
  layer: number
  row: number
  col: number
  keycode: number
}

export interface KeymapBatchResult {
  applied: number
  writtenToDevice: boolean
  error?: unknown
}

interface StudioState {
  keyboard: string
  mode: StudioMode
  activeLayer: number
  layerCount: number
  rows: number
  cols: number
  layout: KeyPosition[]
  keymap: number[][][]
  selected: KeySelection | null
  connection: HidConnection
  deviceName: string | null
  protocolVersion: number | null
  hidSupported: boolean | null
  message: StatusMessage | null
  pressCounts: Record<string, number>
  listening: boolean
  tapDances: TapDance[]
  vial: VialExtras
  layerReturn: { row: number; col: number; layer: number } | null
  hydrateBrowser: () => Promise<void>
  setMode: (mode: StudioMode) => Promise<void>
  setLayer: (layer: number) => void
  selectKey: (key: KeySelection | null) => void
  assignKey: (keycode: number) => Promise<void>
  applyKeymapBatch: (changes: readonly KeymapBatchEntry[]) => Promise<KeymapBatchResult>
  restoreKeymapSnapshot: (snapshot: number[][][]) => Promise<KeymapBatchResult>
  connect: () => Promise<void>
  disconnect: () => Promise<void>
  importDocument: (raw: unknown) => void
  pressKey: (row: number, col: number, active: boolean) => void
  engageKey: (row: number, col: number) => void
  /** `restore` returns a momentary layer when a physical switch goes up. A click on the drawing keeps the layer. */
  releaseKey: (row: number, col: number, restore?: boolean) => void
  setPressedKeycode: (keycode: number, active: boolean) => void
  clearPressed: () => void
  setListening: (listening: boolean) => void
}

function keycodeAt(state: StudioState, row: number, col: number): number {
  for (let layer = state.activeLayer; layer >= 0; layer -= 1) {
    const code = state.keymap[layer]?.[row]?.[col]
    if (code === undefined || code === KC_TRNS) continue
    return code
  }
  return KC_TRNS
}

let matrixTimer: ReturnType<typeof setTimeout> | null = null
let matrixSeen: boolean[][] | null = null
let matrixActive = false
let matrixUnsupported = false
let lastEngageId = ''
let lastEngageAt = 0

function stopMatrixWatch() {
  matrixActive = false
  if (matrixTimer !== null) clearTimeout(matrixTimer)
  matrixTimer = null
  matrixSeen = null
}

function startMatrixWatch(
  get: () => StudioState,
  set: (partial: Partial<StudioState>) => void,
) {
  if (matrixActive || matrixUnsupported) return
  matrixActive = true
  const tick = () => {
    matrixTimer = null
    const state = get()
    if (!matrixActive || !hidClient.connected || state.connection !== 'connected' || state.mode !== 'live') {
      matrixActive = false
      return
    }
    void hidClient
      .getSwitchMatrix(state.rows, state.cols)
      .then((matrix) => {
        if (!matrixActive) return
        if (!matrix) {
          matrixUnsupported = true
          matrixActive = false
          set({
            message: {
              kind: 'info',
              text: (t) => t.studio.matrixUnsupported,
            },
          })
          return
        }
        const edges = matrixPressEdges(matrixSeen, matrix)
        matrixSeen = matrix
        for (const key of edges.down) {
          get().pressKey(key.row, key.col, true)
          get().engageKey(key.row, key.col)
        }
        for (const key of edges.up) {
          get().pressKey(key.row, key.col, false)
          get().releaseKey(key.row, key.col, true)
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!matrixActive || matrixUnsupported) return
        matrixTimer = setTimeout(tick, 40)
      })
  }
  matrixTimer = setTimeout(tick, 40)
}

function bumpPress(
  set: (partial: Partial<StudioState>) => void,
  get: () => StudioState,
  ids: string[],
  delta: number,
) {
  const next = { ...get().pressCounts }
  let changed = false
  for (const id of ids) {
    const value = next[id] ?? 0
    if (delta < 0 && value <= 0) continue
    const updated = value + delta
    if (updated <= 0) delete next[id]
    else next[id] = updated
    changed = true
  }
  if (changed) set({ pressCounts: next })
}

async function pullDevice(set: (partial: Partial<StudioState>) => void, get: () => StudioState) {
  const version = await hidClient.getProtocolVersion()
  const layerCount = await hidClient.getLayerCount()
  const { rows, cols } = get()
  const keymap = await hidClient.readKeymap(layerCount, rows, cols)
  set({
    protocolVersion: version,
    layerCount,
    keymap,
    activeLayer: Math.min(get().activeLayer, layerCount - 1),
    connection: 'connected',
    deviceName: hidClient.productName,
    mode: 'live',
    message: { kind: 'success', text: (t) => t.studio.connectedVia(version) },
  })
  matrixUnsupported = false
  stopMatrixWatch()
  startMatrixWatch(get, set)
  void hidClient.getUnlockStatus().then((status) => {
    if (!status || status.unlocked || get().connection !== 'connected') return
    set({
      message: {
        kind: 'info',
        text: (t) => t.studio.keyboardLocked,
      },
    })
  })
}

export const useStudio = create<StudioState>((set, get) => ({
  keyboard: SILAKKA54_NAME,
  mode: 'offline',
  activeLayer: 0,
  layerCount: SILAKKA54_LAYER_COUNT,
  rows: SILAKKA54_ROWS,
  cols: SILAKKA54_COLS,
  layout: SILAKKA54_LAYOUT,
  keymap: createSilakka54Keymap(),
  selected: null,
  connection: 'idle',
  deviceName: null,
  protocolVersion: null,
  hidSupported: null,
  message: null,
  pressCounts: {},
  listening: false,
  tapDances: [],
  vial: {},
  layerReturn: null,

  hydrateBrowser: async () => {
    const supported = webHidAvailable()
    set({ hidSupported: supported })
    if (!supported) {
      set({
        message: {
          kind: 'info',
          text: (t) => t.studio.noWebHidOffline,
        },
      })
      return
    }
    try {
      const device = await hidClient.reconnectGranted()
      if (!device) return
      set({ connection: 'connecting', deviceName: device.productName })
      await pullDevice(set, get)
    } catch (error) {
      set({
        connection: 'error',
        message: { kind: 'error', text: (_t, locale) => hidErrorMessage(error, locale) },
      })
    }
  },

  setMode: async (mode) => {
    set({ mode, pressCounts: {} })
    if (mode === 'live' && get().connection === 'connected') {
      try {
        await pullDevice(set, get)
      } catch (error) {
        set({
          message: { kind: 'error', text: (_t, locale) => hidErrorMessage(error, locale) },
        })
      }
      return
    }
    stopMatrixWatch()
  },

  setLayer: (layer) => {
    if (layer >= 0 && layer < get().layerCount) set({ activeLayer: layer, layerReturn: null })
  },

  selectKey: (key) =>
    set((state) => {
      const same = key !== null && state.selected?.row === key.row && state.selected?.col === key.col
      const cleared = key === null
      const back = state.layerReturn
      return {
        selected: same || cleared ? null : key,
        listening: same ? false : state.listening,
        ...(cleared && back ? { activeLayer: back.layer, layerReturn: null } : {}),
      }
    }),

  assignKey: async (keycode) => {
    const { selected, activeLayer, mode, keymap } = get()
    if (!selected) {
      set({ message: { kind: 'info', text: (t) => t.studio.selectKeyPrompt } })
      return
    }
    const previous = cloneKeymap(keymap)
    const next = cloneKeymap(keymap)
    next[activeLayer]![selected.row]![selected.col] = keycode
    set({ keymap: next, listening: false })
    if (mode !== 'live' || get().connection !== 'connected') {
      const keyName = keycodeToName(keycode)
      set({
        message: { kind: 'success', text: (t) => t.studio.updatedPreview(keyName) },
      })
      return
    }
    try {
      await hidClient.setKeycode(activeLayer, selected.row, selected.col, keycode)
      const keyName = keycodeToName(keycode)
      set({
        message: { kind: 'success', text: (t) => t.studio.writtenToKeyboard(keyName) },
      })
    } catch (error) {
      set({
        keymap: previous,
        message: { kind: 'error', text: (_t, locale) => hidErrorMessage(error, locale) },
      })
    }
  },

  applyKeymapBatch: async (changes) => {
    const { keymap, mode, connection } = get()
    const previous = cloneKeymap(keymap)
    const next = cloneKeymap(keymap)
    const effective: KeymapBatchEntry[] = []

    for (const change of changes) {
      const layer = next[change.layer]
      const row = layer?.[change.row]
      if (!row || change.col < 0 || change.col >= row.length) continue
      if (row[change.col] === change.keycode) continue
      row[change.col] = change.keycode
      effective.push(change)
    }

    if (effective.length === 0) {
      return { applied: 0, writtenToDevice: false }
    }

    set({ keymap: next, listening: false })

    if (mode !== 'live' || connection !== 'connected') {
      return { applied: effective.length, writtenToDevice: false }
    }

    try {
      for (const change of effective) {
        await hidClient.setKeycode(change.layer, change.row, change.col, change.keycode)
      }
      return { applied: effective.length, writtenToDevice: true }
    } catch (error) {
      set({
        keymap: previous,
        message: { kind: 'error', text: (_t, locale) => hidErrorMessage(error, locale) },
      })
      return { applied: 0, writtenToDevice: false, error }
    }
  },

  restoreKeymapSnapshot: async (snapshot) => {
    const { keymap } = get()
    const diff: KeymapBatchEntry[] = []
    for (let layer = 0; layer < snapshot.length; layer += 1) {
      const snapLayer = snapshot[layer] ?? []
      for (let row = 0; row < snapLayer.length; row += 1) {
        const snapRow = snapLayer[row] ?? []
        for (let col = 0; col < snapRow.length; col += 1) {
          const code = snapRow[col]
          if (code === undefined) continue
          if (keymap[layer]?.[row]?.[col] !== code) {
            diff.push({ layer, row, col, keycode: code })
          }
        }
      }
    }
    return get().applyKeymapBatch(diff)
  },

  connect: async () => {
    if (!webHidAvailable()) {
      set({
        hidSupported: false,
        connection: 'error',
        message: {
          kind: 'error',
          text: (t) => t.studio.noWebHidError,
        },
      })
      return
    }
    set({ connection: 'connecting', message: null })
    try {
      const device = await hidClient.connect()
      set({ deviceName: device.productName })
      await pullDevice(set, get)
    } catch (error) {
      set({
        connection: hidClient.connected ? 'connected' : 'error',
        message: { kind: 'error', text: (_t, locale) => hidErrorMessage(error, locale) },
      })
    }
  },

  disconnect: async () => {
    stopMatrixWatch()
    matrixUnsupported = false
    await hidClient.disconnect()
    set({
      connection: 'idle',
      deviceName: null,
      protocolVersion: null,
      mode: 'offline',
      pressCounts: {},
      layerReturn: null,
      message: { kind: 'info', text: (t) => t.studio.disconnectedKept },
    })
  },

  importDocument: (raw) => {
    const parsed = parseImportedKeymap(raw, useLocale.getState().locale)
    if (!parsed.ok) {
      set({ message: { kind: 'error', text: parsed.localizedError } })
      return
    }
    const { source, layerCount, keyboard } = parsed.value
    set({
      keyboard,
      layout: parsed.value.layout,
      keymap: parsed.value.keymap,
      rows: parsed.value.rows,
      cols: parsed.value.cols,
      layerCount,
      activeLayer: 0,
      selected: null,
      mode: 'offline',
      pressCounts: {},
      listening: false,
      tapDances: parsed.value.tapDances,
      vial: parsed.value.vial,
      layerReturn: null,
      message: {
        kind: 'success',
        text: (t) =>
          source === 'vial'
            ? t.studio.vialImported(layerCount)
            : t.studio.jsonImported(keyboard),
      },
    })
  },

  pressKey: (row, col, active) => {
    bumpPress(set, get, [`${row}:${col}`], active ? 1 : -1)
  },

  engageKey: (row, col) => {
    const id = `${row}:${col}`
    const now = Date.now()
    if (lastEngageId === id && now - lastEngageAt < 50) return
    const state = get()
    const code = keycodeAt(state, row, col)
    const gesture = layerGesture(code, state.tapDances)
    if (!gesture || gesture.layer < 0 || gesture.layer >= state.layerCount) {
      if (isTapDance(code) && state.tapDances.length === 0) {
        set({
          message: {
            kind: 'info',
            text: (t) => t.studio.reimportVialTapDance,
          },
        })
      }
      return
    }
    lastEngageId = id
    lastEngageAt = now
    const back = state.layerReturn
    if (back && back.row === row && back.col === col && state.activeLayer === gesture.layer) {
      set({ activeLayer: back.layer, layerReturn: null })
      return
    }
    if (state.activeLayer === gesture.layer) return
    set({
      layerReturn: { row, col, layer: state.activeLayer },
      activeLayer: gesture.layer,
    })
  },

  releaseKey: (row, col, restore = false) => {
    if (!restore) return
    const state = get()
    const back = state.layerReturn
    if (!back || back.row !== row || back.col !== col) return
    const gesture = layerGesture(keycodeAt(state, row, col), state.tapDances)
    if (gesture?.kind !== 'momentary') return
    set({ activeLayer: back.layer, layerReturn: null })
  },

  setPressedKeycode: (keycode, active) => {
    const layer = get().keymap[get().activeLayer] ?? []
    const ids: string[] = []
    layer.forEach((row, rowIndex) => {
      row.forEach((code, colIndex) => {
        if (code === keycode) ids.push(`${rowIndex}:${colIndex}`)
      })
    })
    if (ids.length === 0) return
    if (active) {
      bumpPress(set, get, ids, 1)
      for (const id of ids) {
        const [row, col] = id.split(':').map(Number)
        get().engageKey(row ?? 0, col ?? 0)
      }
      return
    }
    bumpPress(set, get, ids, -1)
  },

  clearPressed: () => set({ pressCounts: {} }),

  setListening: (listening) => set({ listening }),
}))

export function currentKeymapDocument() {
  const state = useStudio.getState()
  return exportKeymapDocument(state.keyboard, state.layout, state.keymap, state.tapDances, state.vial)
}
