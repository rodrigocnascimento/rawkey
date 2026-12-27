import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createStudioAiBridge, useAiStore } from '../../store/ai.ts'
import { useStudio } from '../../store/studio.ts'
import { createSilakka54Keymap, SILAKKA54_LAYOUT } from '../qmk/presets/silakka54.ts'
import { keycodeFromName } from '../qmk/keycodes.ts'
import {
  detectWebMcpSupport,
  registerWebMcpTools,
  WEBMCP_TOOL_NAMES,
  type ModelContextApi,
  type WebMcpToolDefinition,
} from './index.ts'

describe('detectWebMcpSupport', () => {
  it('is SSR-safe when window is unavailable', () => {
    expect(detectWebMcpSupport({ win: undefined })).toEqual({
      isSupported: false,
      surface: null,
    })
  })

  it('returns unsupported when neither navigator nor document exposes modelContext', () => {
    expect(detectWebMcpSupport({ win: {}, nav: {}, doc: {} })).toEqual({
      isSupported: false,
      surface: null,
    })
  })

  it('detects navigator.modelContext first', () => {
    const api: ModelContextApi = { registerTool: () => undefined }
    expect(
      detectWebMcpSupport({
        win: {},
        nav: { modelContext: api },
        doc: { modelContext: api },
      }),
    ).toEqual({ isSupported: true, surface: 'navigator' })
  })

  it('falls back to document.modelContext', () => {
    const api: ModelContextApi = { provideContext: () => undefined }
    expect(
      detectWebMcpSupport({
        win: {},
        nav: {},
        doc: { modelContext: api },
      }),
    ).toEqual({ isSupported: true, surface: 'document' })
  })

  it('never throws if accessing modelContext throws', () => {
    const hostileNav = {}
    Object.defineProperty(hostileNav, 'modelContext', {
      get() {
        throw new Error('blocked')
      },
    })
    expect(detectWebMcpSupport({ win: {}, nav: hostileNav, doc: {} })).toEqual({
      isSupported: false,
      surface: null,
    })
  })
})

describe('WebMCP bridge, registration, and preview/undo store', () => {
  beforeEach(() => {
    useStudio.setState({
      keyboard: 'silakka54',
      mode: 'offline',
      activeLayer: 0,
      layerCount: 4,
      rows: 10,
      cols: 6,
      layout: SILAKKA54_LAYOUT,
      keymap: createSilakka54Keymap(),
      selected: null,
      connection: 'idle',
      message: null,
    })
    useAiStore.setState({
      webMcpSupported: false,
      webMcpSurface: null,
      webMcpEnabled: false,
      webMcpRegistered: false,
      pendingAiChanges: null,
      lastBatchBackup: null,
      applying: false,
    })
  })

  it('returns full keyboard state with split hands and searches QMK keycodes', () => {
    const bridge = createStudioAiBridge()
    const state = bridge.getKeyboardState()

    expect(state.keyboard).toBe('silakka54')
    expect(state.mode).toBe('offline')
    expect(state.activeLayer).toBe(0)
    expect(state.keys).toHaveLength(54)

    const leftEsc = state.keys.find((key) => key.row === 0 && key.col === 0)
    const rightBspc = state.keys.find((key) => key.row === 6 && key.col === 0)
    expect(leftEsc).toMatchObject({ hand: 'left', currentKeycode: 'KC_ESC' })
    expect(rightBspc).toMatchObject({ hand: 'right', currentKeycode: 'KC_BSPC' })

    const search = bridge.searchKeycodes({ query: 'LCTL', category: 'modifiers' })
    expect(search.total).toBeGreaterThan(0)
    expect(search.keycodes[0]?.name).toBe('KC_LCTL')
  })

  it('validates proposals, discards invalid edits, stages preview only, applies, and undoes', async () => {
    const bridge = createStudioAiBridge()
    const originalEsc = useStudio.getState().keymap[0]![0]![0]!

    const result = bridge.proposeKeymapChanges({
      summary: 'Test swap Esc to Caps Lock',
      changes: [
        { layer: 0, row: 0, col: 0, keycode: 'KC_CAPS' },
        { layer: 99, row: 0, col: 0, keycode: 'KC_A' },
        { layer: 0, row: 4, col: 0, keycode: 'KC_A' }, // empty slot on Silakka54
        { layer: 0, row: 0, col: 1, keycode: 'NOT_A_KEYCODE' },
      ],
    })

    expect(result.accepted).toBe(1)
    expect(result.rejected).toBe(3)
    expect(result.proposal?.changes[0]).toMatchObject({
      layer: 0,
      row: 0,
      col: 0,
      previousKeycode: 'KC_ESC',
      nextKeycode: 'KC_CAPS',
    })

    // Preview only: live keymap must NOT be mutated before user approval
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(originalEsc)
    expect(useAiStore.getState().pendingAiChanges?.changes).toHaveLength(1)

    // User approves and applies
    const applied = await useAiStore.getState().applyPendingChanges()
    expect(applied).toBe(true)
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(keycodeFromName('KC_CAPS'))
    expect(useAiStore.getState().pendingAiChanges).toBeNull()
    expect(useAiStore.getState().lastBatchBackup?.changedCount).toBe(1)

    // Undo restores original snapshot
    const undo = await bridge.undoLastBatch()
    expect(undo.undone).toBe(true)
    expect(undo.restoredCount).toBe(1)
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(originalEsc)
    expect(useAiStore.getState().lastBatchBackup).toBeNull()
  })

  it('registers and unregisters WebMCP tools cleanly and no-ops when unsupported', () => {
    const bridge = createStudioAiBridge()

    const noopRes = registerWebMcpTools(bridge, {
      enabled: true,
      env: { win: {}, nav: {}, doc: {} },
    })
    expect(noopRes.registered).toBe(false)
    expect(() => noopRes.cleanup()).not.toThrow()

    const registeredTools: WebMcpToolDefinition[] = []
    const unregisterTool = vi.fn()
    const api: ModelContextApi = {
      registerTool(tool) {
        registeredTools.push(tool)
      },
      unregisterTool,
    }

    const res = registerWebMcpTools(bridge, {
      enabled: true,
      env: { win: {}, nav: { modelContext: api }, doc: {} },
    })

    expect(res.registered).toBe(true)
    expect(res.surface).toBe('navigator')
    expect(registeredTools.map((tool) => tool.name)).toEqual([...WEBMCP_TOOL_NAMES])

    res.cleanup()
    expect(unregisterTool).toHaveBeenCalledTimes(WEBMCP_TOOL_NAMES.length)
  })
})
