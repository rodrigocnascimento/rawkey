import { create } from 'zustand'
import {
  GAME_MODE_TEMPLATES,
  applyGameModeToKeymap,
  createGameModeId,
  diffKeymaps,
  exportGameModesDocument,
  keymapsEqual,
  loadPersistedGameModes,
  overrideKey,
  parseGameModesDocument,
  savePersistedGameModes,
  type GameModeDraft,
  type GameModeExportDocument,
  type GameModePresetId,
  type GameModeProfile,
} from '../lib/game-mode/index.ts'
import { hidErrorMessage } from '../lib/hid/client.ts'
import { useLocale } from '../lib/i18n/index.ts'
import { keycodeToName } from '../lib/qmk/keycodes.ts'
import { cloneKeymap } from '../lib/qmk/layout.ts'
import { useStudio } from './studio.ts'

export interface GameModeState {
  modes: GameModeProfile[]
  activeModeId: string | null
  baseSnapshot: number[][][] | null
  draft: GameModeDraft | null
  menuOpen: boolean
  busy: boolean
  driftDetected: boolean
  hydrateGameModes: () => void
  setMenuOpen: (open: boolean) => void
  startNewMode: (preset?: GameModePresetId) => void
  startEditMode: (id: string) => void
  updateDraftMeta: (patch: { name?: string; lockWinKey?: boolean }) => void
  setDraftKey: (layer: number, row: number, col: number, keycode: number) => void
  clearDraftKey: (layer: number, row: number, col: number) => void
  cancelDraft: () => void
  saveDraft: (activateAfter?: boolean) => Promise<boolean>
  duplicateMode: (id: string) => void
  deleteMode: (id: string) => Promise<void>
  activateMode: (id: string) => Promise<boolean>
  deactivateMode: () => Promise<boolean>
  importModes: (raw: unknown) => boolean
  exportModes: (singleId?: string) => GameModeExportDocument | null
  checkHardwareDrift: () => void
  dismissDrift: () => void
}

function persist(state: Pick<GameModeState, 'modes' | 'activeModeId' | 'baseSnapshot'>): void {
  savePersistedGameModes({
    modes: state.modes,
    activeModeId: state.activeModeId,
    baseSnapshot: state.baseSnapshot,
  })
}

function effectiveBaseKeymap(state: Pick<GameModeState, 'baseSnapshot'>): number[][][] {
  return state.baseSnapshot ?? useStudio.getState().keymap
}

export const useGameMode = create<GameModeState>((set, get) => ({
  modes: [],
  activeModeId: null,
  baseSnapshot: null,
  draft: null,
  menuOpen: false,
  busy: false,
  driftDetected: false,

  hydrateGameModes: () => {
    const persisted = loadPersistedGameModes()
    set({
      modes: persisted.modes,
      activeModeId: persisted.activeModeId,
      baseSnapshot: persisted.baseSnapshot,
    })
  },

  setMenuOpen: (open) => set({ menuOpen: open }),

  startNewMode: (preset = 'blank') => {
    const template = GAME_MODE_TEMPLATES[preset]
    const locale = useLocale.getState().locale
    const keyboard = useStudio.getState().keyboard
    set({
      menuOpen: false,
      draft: {
        editingId: null,
        name: template.defaultName[locale],
        keyboard,
        lockWinKey: template.lockWinKey,
        overrides: { ...template.overrides },
      },
    })
  },

  startEditMode: (id) => {
    const existing = get().modes.find((mode) => mode.id === id)
    if (!existing) return
    set({
      menuOpen: false,
      draft: {
        editingId: existing.id,
        name: existing.name,
        keyboard: existing.keyboard,
        lockWinKey: existing.lockWinKey,
        overrides: { ...existing.overrides },
      },
    })
  },

  updateDraftMeta: (patch) =>
    set((state) => {
      if (!state.draft) return state
      return {
        draft: {
          ...state.draft,
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.lockWinKey !== undefined ? { lockWinKey: patch.lockWinKey } : {}),
        },
      }
    }),

  setDraftKey: (layer, row, col, keycode) => {
    const state = get()
    if (!state.draft) return
    const base = effectiveBaseKeymap(state)
    const baseCode = base[layer]?.[row]?.[col]
    const key = overrideKey(layer, row, col)
    const nextOverrides = { ...state.draft.overrides }
    if (baseCode !== undefined && baseCode === keycode) {
      delete nextOverrides[key]
    } else {
      nextOverrides[key] = keycodeToName(keycode)
    }
    set({
      draft: {
        ...state.draft,
        overrides: nextOverrides,
      },
    })
    useStudio.setState({ listening: false })
  },

  clearDraftKey: (layer, row, col) =>
    set((state) => {
      if (!state.draft) return state
      const key = overrideKey(layer, row, col)
      if (!(key in state.draft.overrides)) return state
      const nextOverrides = { ...state.draft.overrides }
      delete nextOverrides[key]
      return {
        draft: {
          ...state.draft,
          overrides: nextOverrides,
        },
      }
    }),

  cancelDraft: () => set({ draft: null }),

  saveDraft: async (activateAfter = false) => {
    const state = get()
    const draft = state.draft
    if (!draft) return false

    const trimmedName = draft.name.trim()
    if (!trimmedName) {
      useStudio.setState({
        message: { kind: 'error', text: (t) => t.gameMode.nameRequired },
      })
      return false
    }

    const now = Date.now()
    const savedId = draft.editingId ?? createGameModeId()
    const profile: GameModeProfile = {
      id: savedId,
      name: trimmedName,
      keyboard: draft.keyboard,
      lockWinKey: draft.lockWinKey,
      overrides: { ...draft.overrides },
      updatedAt: now,
    }

    const exists = state.modes.some((mode) => mode.id === savedId)
    const nextModes = exists
      ? state.modes.map((mode) => (mode.id === savedId ? profile : mode))
      : [profile, ...state.modes]

    const nextState = {
      modes: nextModes,
      activeModeId: state.activeModeId,
      baseSnapshot: state.baseSnapshot,
    }
    persist(nextState)
    set({ modes: nextModes, draft: null })

    if (activateAfter || state.activeModeId === savedId) {
      return get().activateMode(savedId)
    }

    useStudio.setState({
      message: { kind: 'success', text: (t) => t.gameMode.saved(profile.name) },
    })
    return true
  },

  duplicateMode: (id) => {
    const state = get()
    const source = state.modes.find((mode) => mode.id === id)
    if (!source) return
    const copySuffix = useLocale.getState().locale === 'pt-BR' ? ' (cópia)' : ' (copy)'
    const clone: GameModeProfile = {
      id: createGameModeId(),
      name: `${source.name}${copySuffix}`,
      keyboard: source.keyboard,
      lockWinKey: source.lockWinKey,
      overrides: { ...source.overrides },
      updatedAt: Date.now(),
    }
    const nextModes = [clone, ...state.modes]
    persist({
      modes: nextModes,
      activeModeId: state.activeModeId,
      baseSnapshot: state.baseSnapshot,
    })
    set({ modes: nextModes })
  },

  deleteMode: async (id) => {
    const state = get()
    const target = state.modes.find((mode) => mode.id === id)
    if (!target) return

    if (state.activeModeId === id) {
      const restored = await get().deactivateMode()
      if (!restored) return
    }

    const latest = get()
    const nextModes = latest.modes.filter((mode) => mode.id !== id)
    persist({
      modes: nextModes,
      activeModeId: latest.activeModeId,
      baseSnapshot: latest.baseSnapshot,
    })
    set({
      modes: nextModes,
      draft: latest.draft?.editingId === id ? null : latest.draft,
    })
    useStudio.setState({
      message: { kind: 'info', text: (t) => t.gameMode.deleted(target.name) },
    })
  },

  activateMode: async (id) => {
    const state = get()
    if (state.busy) return false
    const mode = state.modes.find((entry) => entry.id === id)
    if (!mode) return false

    const studio = useStudio.getState()
    // Golden rule: capture baseSnapshot ONLY on Normal -> Game Mode transition.
    const base = state.baseSnapshot ? cloneKeymap(state.baseSnapshot) : cloneKeymap(studio.keymap)
    const targetKeymap = applyGameModeToKeymap(base, mode)
    const diff = diffKeymaps(studio.keymap, targetKeymap)

    set({ busy: true })
    try {
      const result = await studio.applyKeymapBatch(diff)
      if (result.error) {
        useStudio.setState({
          message: { kind: 'error', text: (_t, locale) => hidErrorMessage(result.error, locale) },
        })
        return false
      }

      const persisted = {
        modes: get().modes,
        activeModeId: mode.id,
        baseSnapshot: base,
      }
      persist(persisted)
      set({
        activeModeId: mode.id,
        baseSnapshot: base,
        driftDetected: false,
        menuOpen: false,
      })

      useStudio.setState({
        message: {
          kind: 'success',
          text: (t) =>
            result.writtenToDevice
              ? t.gameMode.activatedDevice(mode.name, result.applied)
              : t.gameMode.activatedPreview(mode.name, result.applied),
        },
      })
      return true
    } finally {
      set({ busy: false })
    }
  },

  deactivateMode: async () => {
    const state = get()
    if (state.busy || !state.activeModeId) return false
    const previousMode = state.modes.find((entry) => entry.id === state.activeModeId)
    const base = state.baseSnapshot

    set({ busy: true })
    try {
      let restoredCount = 0
      let writtenToDevice = false
      if (base) {
        const result = await useStudio.getState().restoreKeymapSnapshot(base)
        if (result.error) {
          useStudio.setState({
            message: { kind: 'error', text: (_t, locale) => hidErrorMessage(result.error, locale) },
          })
          return false
        }
        restoredCount = result.applied
        writtenToDevice = result.writtenToDevice
      }

      const persisted = {
        modes: get().modes,
        activeModeId: null,
        baseSnapshot: null,
      }
      persist(persisted)
      set({
        activeModeId: null,
        baseSnapshot: null,
        driftDetected: false,
        menuOpen: false,
      })

      const label = previousMode?.name ?? 'Game Mode'
      useStudio.setState({
        message: {
          kind: 'info',
          text: (t) =>
            writtenToDevice
              ? t.gameMode.deactivatedDevice(label, restoredCount)
              : t.gameMode.deactivatedPreview(label, restoredCount),
        },
      })
      return true
    } finally {
      set({ busy: false })
    }
  },

  importModes: (raw) => {
    const parsed = parseGameModesDocument(raw, useLocale.getState().locale)
    if (!parsed.ok) {
      useStudio.setState({ message: { kind: 'error', text: parsed.localizedError } })
      return false
    }

    const state = get()
    const byId = new Map(state.modes.map((mode) => [mode.id, mode]))
    for (const incoming of parsed.modes) {
      byId.set(incoming.id, incoming)
    }
    const nextModes = Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt)
    persist({
      modes: nextModes,
      activeModeId: state.activeModeId,
      baseSnapshot: state.baseSnapshot,
    })
    set({ modes: nextModes })

    const count = parsed.modes.length
    useStudio.setState({
      message: { kind: 'success', text: (t) => t.gameMode.imported(count) },
    })
    return true
  },

  exportModes: (singleId) => {
    const modes = get().modes
    const selected = singleId ? modes.filter((mode) => mode.id === singleId) : modes
    if (selected.length === 0) return null
    return exportGameModesDocument(selected)
  },

  checkHardwareDrift: () => {
    const state = get()
    const studio = useStudio.getState()
    if (studio.connection !== 'connected' || !state.activeModeId || !state.baseSnapshot) {
      if (state.driftDetected) set({ driftDetected: false })
      return
    }
    const active = state.modes.find((mode) => mode.id === state.activeModeId)
    if (!active) return
    const expected = applyGameModeToKeymap(state.baseSnapshot, active)
    const diverged = !keymapsEqual(studio.keymap, expected)
    if (diverged !== state.driftDetected) {
      set({ driftDetected: diverged })
    }
  },

  dismissDrift: () => set({ driftDetected: false }),
}))
