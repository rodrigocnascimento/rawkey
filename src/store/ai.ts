import { create } from 'zustand'
import { hidErrorMessage } from '../lib/hid/client.ts'
import { getMessages, useLocale } from '../lib/i18n/index.ts'
import {
  KEYCODES,
  keycodeFromName,
  keycodeHex,
  keycodeLegend,
  keycodeToName,
} from '../lib/qmk/keycodes.ts'
import { cloneKeymap } from '../lib/qmk/layout.ts'
import {
  createWebMcpBridge,
  detectWebMcpSupport,
  type KeymapAiBridge,
  type PendingAiProposal,
  type UndoLastBatchOutput,
  type WebMcpFeatureStatus,
  type WebMcpSurface,
} from '../lib/webmcp/index.ts'
import { useStudio } from './studio.ts'

const WEBMCP_ENABLED_KEY = 'rawkey-webmcp-enabled'

export interface BatchBackup {
  summary: string
  snapshot: number[][][]
  changedCount: number
  appliedAt: number
}

export interface AiState {
  webMcpSupported: boolean
  webMcpSurface: WebMcpSurface
  webMcpEnabled: boolean
  webMcpRegistered: boolean
  pendingAiChanges: PendingAiProposal | null
  lastBatchBackup: BatchBackup | null
  applying: boolean
  hydrateWebMcp: () => void
  setWebMcpEnabled: (enabled: boolean) => void
  setWebMcpRegistered: (registered: boolean) => void
  proposeChanges: (proposal: PendingAiProposal) => void
  discardPendingChanges: () => void
  applyPendingChanges: () => Promise<boolean>
  undoLastBatch: () => Promise<UndoLastBatchOutput>
}

export function getWebMcpStatus(
  state: Pick<AiState, 'webMcpSupported' | 'webMcpEnabled' | 'webMcpRegistered'>,
): WebMcpFeatureStatus {
  if (!state.webMcpSupported) return 'unsupported'
  if (state.webMcpEnabled && state.webMcpRegistered) return 'active'
  return 'supported'
}

function readSavedEnabled(): boolean | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(WEBMCP_ENABLED_KEY)
    if (raw === 'true') return true
    if (raw === 'false') return false
    return null
  } catch {
    return null
  }
}

function saveEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(WEBMCP_ENABLED_KEY, String(enabled))
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export const useAiStore = create<AiState>((set, get) => ({
  webMcpSupported: false,
  webMcpSurface: null,
  webMcpEnabled: false,
  webMcpRegistered: false,
  pendingAiChanges: null,
  lastBatchBackup: null,
  applying: false,

  hydrateWebMcp: () => {
    const detection = detectWebMcpSupport()
    const saved = readSavedEnabled()
    set({
      webMcpSupported: detection.isSupported,
      webMcpSurface: detection.surface,
      webMcpEnabled: detection.isSupported ? (saved ?? true) : false,
      webMcpRegistered: false,
    })
  },

  setWebMcpEnabled: (enabled) => {
    saveEnabled(enabled)
    set({
      webMcpEnabled: enabled,
      webMcpRegistered: enabled ? get().webMcpRegistered : false,
    })
  },

  setWebMcpRegistered: (registered) => set({ webMcpRegistered: registered }),

  proposeChanges: (proposal) => {
    set({ pendingAiChanges: proposal })
    const firstLayer = proposal.changes[0]?.layer
    if (firstLayer !== undefined) {
      useStudio.getState().setLayer(firstLayer)
    }
    useStudio.setState({
      message: {
        kind: 'info',
        text: (t) => t.ai.proposalReady(proposal.changes.length),
      },
    })
  },

  discardPendingChanges: () => {
    if (!get().pendingAiChanges) return
    set({ pendingAiChanges: null })
    useStudio.setState({
      message: {
        kind: 'info',
        text: (t) => t.ai.proposalDiscarded,
      },
    })
  },

  applyPendingChanges: async () => {
    const proposal = get().pendingAiChanges
    if (!proposal || get().applying) return false

    const studio = useStudio.getState()
    const backupSnapshot = cloneKeymap(studio.keymap)
    set({ applying: true })

    try {
      const result = await studio.applyKeymapBatch(
        proposal.changes.map((change) => ({
          layer: change.layer,
          row: change.row,
          col: change.col,
          keycode: change.nextCode,
        })),
      )

      if (result.error) {
        useStudio.setState({
          message: { kind: 'error', text: (_t, locale) => hidErrorMessage(result.error, locale) },
        })
        return false
      }

      set({
        pendingAiChanges: null,
        lastBatchBackup:
          result.applied > 0
            ? {
                summary: proposal.summary,
                snapshot: backupSnapshot,
                changedCount: result.applied,
                appliedAt: Date.now(),
              }
            : get().lastBatchBackup,
      })

      useStudio.setState({
        message: {
          kind: 'success',
          text: (t) =>
            result.writtenToDevice
              ? t.ai.appliedToDevice(result.applied)
              : t.ai.appliedToPreview(result.applied),
        },
      })
      return true
    } finally {
      set({ applying: false })
    }
  },

  undoLastBatch: async () => {
    const backup = get().lastBatchBackup
    if (!backup || get().applying) {
      const message = getMessages().ai.nothingToUndo
      return { undone: false, restoredCount: 0, message }
    }

    set({ applying: true })
    try {
      const result = await useStudio.getState().restoreKeymapSnapshot(backup.snapshot)
      if (result.error) {
        const errorText = hidErrorMessage(result.error, useLocale.getState().locale)
        return { undone: false, restoredCount: 0, message: errorText }
      }

      set({ lastBatchBackup: null })
      const restoredCount = result.applied
      useStudio.setState({
        message: {
          kind: 'success',
          text: (t) => t.ai.batchUndone(restoredCount),
        },
      })
      return {
        undone: true,
        restoredCount,
        message: getMessages().ai.batchUndone(restoredCount),
      }
    } finally {
      set({ applying: false })
    }
  },
}))

/**
 * Dependency-injected bridge binding the isolated WebMCP adapter to RawKey's stores.
 * Future providers (Cloudflare Worker, BYOK, etc.) can reuse this exact bridge.
 */
export function createStudioAiBridge(): KeymapAiBridge {
  return createWebMcpBridge({
    getSnapshot: () => {
      const state = useStudio.getState()
      return {
        keyboard: state.keyboard,
        mode: state.mode,
        activeLayer: state.activeLayer,
        layerCount: state.layerCount,
        rows: state.rows,
        cols: state.cols,
        layout: state.layout,
        keymap: state.keymap,
      }
    },
    keycodes: {
      entries: KEYCODES,
      fromName: keycodeFromName,
      toName: keycodeToName,
      toHex: keycodeHex,
      toLegend: (name) => keycodeLegend(name, useLocale.getState().locale),
    },
    onProposal: (proposal) => useAiStore.getState().proposeChanges(proposal),
    onUndoLastBatch: () => useAiStore.getState().undoLastBatch(),
  })
}
