import type { KeyPosition } from '../qmk/layout.ts'
import type {
  AiProposalSource,
  GetKeyboardStateOutput,
  KeyboardHand,
  KeymapAiBridge,
  PendingAiProposal,
  ProposeKeymapChangesInput,
  ProposeKeymapChangesOutput,
  RejectedKeyChange,
  SearchKeycodesInput,
  SearchKeycodesOutput,
  ValidatedKeyChange,
  WebMcpBridgeDeps,
} from './types.ts'

const DEFAULT_SEARCH_LIMIT = 40
const MAX_SEARCH_LIMIT = 200

function computeMidX(layout: readonly KeyPosition[]): number {
  if (layout.length === 0) return 0
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  for (const key of layout) {
    if (key.x < minX) minX = key.x
    if (key.x > maxX) maxX = key.x
  }
  return (minX + maxX) / 2
}

function handForKey(key: KeyPosition, midX: number): KeyboardHand {
  return key.x <= midX ? 'left' : 'right'
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function createProposalId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Decoupled adapter between WebMCP (or any external AI provider) and RawKey.
 * Proposals are strictly validated and written ONLY to visual preview state;
 * hardware writes never happen from this bridge.
 */
export function createWebMcpBridge(deps: WebMcpBridgeDeps): KeymapAiBridge {
  return {
    getKeyboardState(): GetKeyboardStateOutput {
      const snapshot = deps.getSnapshot()
      const layerMatrix = snapshot.keymap[snapshot.activeLayer] ?? []
      const midX = computeMidX(snapshot.layout)

      const keys = snapshot.layout.map((position) => {
        const rawCode = layerMatrix[position.row]?.[position.col] ?? 0
        return {
          row: position.row,
          col: position.col,
          x: position.x,
          y: position.y,
          hand: handForKey(position, midX),
          currentKeycode: deps.keycodes.toName(rawCode),
        }
      })

      return {
        keyboard: snapshot.keyboard,
        mode: snapshot.mode,
        activeLayer: snapshot.activeLayer,
        layerCount: snapshot.layerCount,
        rows: snapshot.rows,
        cols: snapshot.cols,
        keys,
      }
    },

    searchKeycodes(input: SearchKeycodesInput = {}): SearchKeycodesOutput {
      const query = typeof input.query === 'string' ? input.query.trim().toLowerCase() : ''
      const category = input.category ?? 'all'
      const requestedLimit =
        typeof input.limit === 'number' && Number.isFinite(input.limit)
          ? Math.max(1, Math.min(MAX_SEARCH_LIMIT, Math.trunc(input.limit)))
          : DEFAULT_SEARCH_LIMIT

      const matched = deps.keycodes.entries.filter((entry) => {
        if (category !== 'all' && entry.category !== category) return false
        if (!query) return true
        const legend = deps.keycodes.toLegend(entry.name).toLowerCase()
        return entry.name.toLowerCase().includes(query) || legend.includes(query)
      })

      return {
        total: matched.length,
        keycodes: matched.slice(0, requestedLimit).map((entry) => ({
          name: entry.name,
          hex: deps.keycodes.toHex(entry.value),
          category: entry.category,
          legend: deps.keycodes.toLegend(entry.name),
        })),
      }
    },

    proposeKeymapChanges(
      input: ProposeKeymapChangesInput,
      source: AiProposalSource = 'webmcp',
    ): ProposeKeymapChangesOutput {
      const snapshot = deps.getSnapshot()
      const validPositions = new Set(snapshot.layout.map((pos) => `${pos.row}:${pos.col}`))
      const rawChanges = Array.isArray(input.changes) ? input.changes : []
      const summary =
        typeof input.summary === 'string' && input.summary.trim().length > 0
          ? input.summary.trim()
          : 'Proposed keymap update'

      const rejectedChanges: RejectedKeyChange[] = []
      const deduped = new Map<string, ValidatedKeyChange>()

      rawChanges.forEach((rawItem, index) => {
        if (!isRecord(rawItem)) {
          rejectedChanges.push({
            index,
            layer: undefined,
            row: undefined,
            col: undefined,
            keycode: undefined,
            reason: 'Change entry must be an object.',
          })
          return
        }

        const { layer, row, col, keycode } = rawItem

        if (!isNonNegativeInt(layer) || layer >= snapshot.layerCount) {
          rejectedChanges.push({
            index,
            layer,
            row,
            col,
            keycode,
            reason: `Layer out of range (expected 0..${snapshot.layerCount - 1}).`,
          })
          return
        }

        if (!isNonNegativeInt(row) || row >= snapshot.rows || !isNonNegativeInt(col) || col >= snapshot.cols) {
          rejectedChanges.push({
            index,
            layer,
            row,
            col,
            keycode,
            reason: `Matrix position [${String(row)}, ${String(col)}] out of bounds.`,
          })
          return
        }

        if (!validPositions.has(`${row}:${col}`)) {
          rejectedChanges.push({
            index,
            layer,
            row,
            col,
            keycode,
            reason: `Matrix position [${row}, ${col}] has no physical key in layout.`,
          })
          return
        }

        if (typeof keycode !== 'string' || keycode.trim().length === 0) {
          rejectedChanges.push({
            index,
            layer,
            row,
            col,
            keycode,
            reason: 'Keycode must be a non-empty QMK keycode string.',
          })
          return
        }

        const nextCode = deps.keycodes.fromName(keycode.trim())
        if (nextCode === null) {
          rejectedChanges.push({
            index,
            layer,
            row,
            col,
            keycode,
            reason: `Unknown or unsupported QMK keycode: ${keycode}.`,
          })
          return
        }

        const previousCode = snapshot.keymap[layer]?.[row]?.[col] ?? 0
        const key = `${layer}:${row}:${col}`
        deduped.set(key, {
          layer,
          row,
          col,
          previousCode,
          previousKeycode: deps.keycodes.toName(previousCode),
          nextCode,
          nextKeycode: deps.keycodes.toName(nextCode),
        })
      })

      const changes = Array.from(deduped.values())
      if (changes.length === 0) {
        return {
          accepted: 0,
          rejected: rejectedChanges.length,
          proposal: null,
          rejectedChanges,
        }
      }

      const proposal: PendingAiProposal = {
        id: createProposalId(),
        source,
        summary,
        createdAt: Date.now(),
        changes,
        rejectedCount: rejectedChanges.length,
      }

      deps.onProposal(proposal)

      return {
        accepted: changes.length,
        rejected: rejectedChanges.length,
        proposal,
        rejectedChanges,
      }
    },

    undoLastBatch() {
      return deps.onUndoLastBatch()
    },
  }
}
