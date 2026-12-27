import { beforeEach, describe, expect, it } from 'vitest'
import { useGameMode } from '../../store/game-mode.ts'
import { useStudio } from '../../store/studio.ts'
import { KC_NO, keycodeFromName } from '../qmk/keycodes.ts'
import { parseKeymapDocument } from '../qmk/keymap-io.ts'
import { createSilakka54Keymap, SILAKKA54_LAYOUT } from '../qmk/presets/silakka54.ts'
import {
  KC_LGUI_CODE,
  applyGameModeToKeymap,
  diffKeymaps,
  exportGameModesDocument,
  overrideKey,
  parseGameModesDocument,
} from './index.ts'

describe('game-mode engine and I/O', () => {
  it('applies overrides and lockWinKey without mutating the base keymap', () => {
    const base = createSilakka54Keymap()
    const origEsc = base[0]![0]![0]!
    const origWin = base[0]![4]![3]!
    expect(origWin).toBe(KC_LGUI_CODE)

    const result = applyGameModeToKeymap(base, {
      lockWinKey: true,
      overrides: {
        [overrideKey(0, 0, 0)]: 'KC_CAPS',
      },
    })

    expect(base[0]![0]![0]).toBe(origEsc)
    expect(base[0]![4]![3]).toBe(KC_LGUI_CODE)
    expect(result[0]![0]![0]).toBe(keycodeFromName('KC_CAPS'))
    expect(result[0]![4]![3]).toBe(KC_NO)

    const diff = diffKeymaps(base, result)
    expect(diff).toHaveLength(2)
  })

  it('round-trips dedicated Game Mode export/import and rejects mismatched files', () => {
    const doc = exportGameModesDocument([
      {
        id: 'valorant',
        name: 'Valorant',
        keyboard: 'silakka54',
        lockWinKey: true,
        overrides: { [overrideKey(0, 4, 5)]: 'KC_SPC' },
        updatedAt: 1700000000000,
      },
    ])

    const parsed = parseGameModesDocument(doc, 'en-US')
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.modes).toHaveLength(1)
      expect(parsed.modes[0]?.name).toBe('Valorant')
      expect(parsed.modes[0]?.overrides['0:4:5']).toBe('KC_SPC')
    }

    // Default keymap import rejects Game Mode files with a dedicated hint
    const wrongDefault = parseKeymapDocument(doc, 'pt-BR')
    expect(wrongDefault.ok).toBe(false)
    if (!wrongDefault.ok) {
      expect(wrongDefault.error).toContain('Game Mode')
    }

    // Game Mode import rejects regular keymap files
    const wrongGm = parseGameModesDocument(
      { keyboard: 'silakka54', layout: [], layers: [] },
      'en-US',
    )
    expect(wrongGm.ok).toBe(false)
    if (!wrongGm.ok) {
      expect(wrongGm.error).toContain('Game Mode')
    }
  })
})

describe('useGameMode store lifecycle', () => {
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
    useGameMode.setState({
      modes: [],
      activeModeId: null,
      baseSnapshot: null,
      draft: null,
      menuOpen: false,
      busy: false,
      driftDetected: false,
    })
  })

  it('keeps draft sandboxed, preserves baseSnapshot across mode switches, and restores on deactivate', async () => {
    const originalEsc = useStudio.getState().keymap[0]![0]![0]!
    const originalTab = useStudio.getState().keymap[0]![1]![0]!

    // Create Mode A (Valorant) in draft
    useGameMode.getState().startNewMode('blank')
    useGameMode.getState().updateDraftMeta({ name: 'Valorant', lockWinKey: true })
    useGameMode.getState().setDraftKey(0, 0, 0, keycodeFromName('KC_CAPS')!)

    // Draft must NOT mutate studio keymap before save+activate
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(originalEsc)

    const savedA = await useGameMode.getState().saveDraft(true)
    expect(savedA).toBe(true)
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(keycodeFromName('KC_CAPS'))
    expect(useStudio.getState().keymap[0]![4]![3]).toBe(KC_NO)
    expect(useGameMode.getState().baseSnapshot?.[0]?.[0]?.[0]).toBe(originalEsc)

    // Create Mode B (CS2) and switch directly from Valorant -> CS2
    useGameMode.getState().startNewMode('blank')
    useGameMode.getState().updateDraftMeta({ name: 'CS2', lockWinKey: false })
    useGameMode.getState().setDraftKey(0, 1, 0, keycodeFromName('KC_M')!)
    const savedB = await useGameMode.getState().saveDraft(true)
    expect(savedB).toBe(true)

    // Mode A override is reverted, Mode B override is active, and baseSnapshot STILL holds Normal!
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(originalEsc)
    expect(useStudio.getState().keymap[0]![1]![0]).toBe(keycodeFromName('KC_M'))
    expect(useStudio.getState().keymap[0]![4]![3]).toBe(KC_LGUI_CODE)
    expect(useGameMode.getState().baseSnapshot?.[0]?.[0]?.[0]).toBe(originalEsc)
    expect(useGameMode.getState().baseSnapshot?.[0]?.[1]?.[0]).toBe(originalTab)

    // Deactivate restores original work layout
    const deactivated = await useGameMode.getState().deactivateMode()
    expect(deactivated).toBe(true)
    expect(useStudio.getState().keymap[0]![0]![0]).toBe(originalEsc)
    expect(useStudio.getState().keymap[0]![1]![0]).toBe(originalTab)
    expect(useGameMode.getState().activeModeId).toBeNull()
    expect(useGameMode.getState().baseSnapshot).toBeNull()
  })
})
