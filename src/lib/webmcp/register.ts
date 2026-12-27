import { detectWebMcpSupport, resolveModelContext, type DetectionEnvironment } from './detect.ts'
import {
  WEBMCP_TOOL_NAMES,
  type KeymapAiBridge,
  type ProposeKeymapChangesInput,
  type SearchKeycodesInput,
  type WebMcpRegistrationResult,
  type WebMcpToolDefinition,
} from './types.ts'

export function buildWebMcpTools(
  bridge: KeymapAiBridge,
): ReadonlyArray<WebMcpToolDefinition<Record<string, unknown>, unknown>> {
  return [
    {
      name: 'get_keyboard_state',
      description:
        'Return the active keyboard model, mode (live or offline), active layer, matrix dimensions, and all physical keys with row, col, x, y, hand, and current QMK keycode.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      execute: () => bridge.getKeyboardState(),
    },
    {
      name: 'search_keycodes',
      description:
        'Search the QMK keycode dictionary by text query and/or category (all, basic, modifiers, navigation, layer, special) to find valid keycodes.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Optional substring to match against QMK name or human legend.',
          },
          category: {
            type: 'string',
            enum: ['all', 'basic', 'modifiers', 'navigation', 'layer', 'special'],
            description: 'Optional keycode category filter.',
          },
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 200,
            description: 'Maximum number of keycodes to return (default 40).',
          },
        },
        additionalProperties: false,
      },
      execute: (input) => bridge.searchKeycodes(input as unknown as SearchKeycodesInput),
    },
    {
      name: 'propose_keymap_changes',
      description:
        'Validate proposed QMK keymap edits and stage them in the visual preview for user approval. Never writes directly to the physical keyboard EEPROM.',
      inputSchema: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: 'Short human-readable summary of the proposed changes.',
          },
          changes: {
            type: 'array',
            description: 'List of key edits to preview.',
            items: {
              type: 'object',
              properties: {
                layer: { type: 'integer', minimum: 0, maximum: 7 },
                row: { type: 'integer', minimum: 0 },
                col: { type: 'integer', minimum: 0 },
                keycode: {
                  type: 'string',
                  description: 'Valid QMK keycode name (e.g. KC_LCTL, MO(1), KC_LEFT).',
                },
              },
              required: ['layer', 'row', 'col', 'keycode'],
              additionalProperties: false,
            },
          },
        },
        required: ['summary', 'changes'],
        additionalProperties: false,
      },
      execute: (input) =>
        bridge.proposeKeymapChanges(input as unknown as ProposeKeymapChangesInput, 'webmcp'),
    },
    {
      name: 'undo_last_batch',
      description:
        'Restore the keymap snapshot saved right before the last applied batch of AI changes.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      execute: () => bridge.undoLastBatch(),
    },
  ]
}

/**
 * Registers RawKey WebMCP tools on the detected browser ModelContext surface.
 * Completely no-ops if WebMCP is unavailable or disabled. Always returns a safe cleanup callback.
 */
export function registerWebMcpTools(
  bridge: KeymapAiBridge,
  options: { enabled?: boolean; env?: DetectionEnvironment } = {},
): WebMcpRegistrationResult {
  const { enabled = true, env } = options
  const noop = (): void => undefined

  if (!enabled) {
    return { registered: false, surface: null, toolNames: [], cleanup: noop }
  }

  const detection = detectWebMcpSupport(env)
  if (!detection.isSupported || !detection.surface) {
    return { registered: false, surface: null, toolNames: [], cleanup: noop }
  }

  const context = resolveModelContext(detection.surface, env)
  if (!context) {
    return { registered: false, surface: null, toolNames: [], cleanup: noop }
  }

  const tools = buildWebMcpTools(bridge)

  if (typeof context.registerTool === 'function') {
    const disposers: Array<() => void> = []
    const registeredNames: string[] = []

    let cleaned = false
    const registerDisposer = (handle: unknown) => {
      if (typeof handle === 'function') {
        const fn = handle as () => void
        if (cleaned) fn()
        else disposers.push(fn)
      } else if (handle && typeof handle === 'object') {
        const candidate = handle as { unregister?: () => void; dispose?: () => void }
        const fn =
          typeof candidate.unregister === 'function'
            ? () => candidate.unregister?.()
            : typeof candidate.dispose === 'function'
              ? () => candidate.dispose?.()
              : null
        if (fn) {
          if (cleaned) fn()
          else disposers.push(fn)
        }
      }
    }

    for (const tool of tools) {
      try {
        const handle = context.registerTool(tool)
        registeredNames.push(tool.name)
        if (handle && typeof (handle as PromiseLike<unknown>).then === 'function') {
          void Promise.resolve(handle).then(registerDisposer).catch(() => undefined)
        } else {
          registerDisposer(handle)
        }
      } catch {
        // Ignore individual tool registration errors from experimental implementations
      }
    }

    const cleanup = () => {
      if (cleaned) return
      cleaned = true
      for (const dispose of disposers) {
        try {
          dispose()
        } catch {
          // Best-effort cleanup
        }
      }
      if (typeof context.unregisterTool === 'function') {
        for (const name of registeredNames) {
          try {
            void Promise.resolve(context.unregisterTool(name)).catch(() => undefined)
          } catch {
            // Best-effort cleanup
          }
        }
      }
    }

    return {
      registered: registeredNames.length > 0,
      surface: detection.surface,
      toolNames: WEBMCP_TOOL_NAMES,
      cleanup,
    }
  }

  if (typeof context.provideContext === 'function') {
    try {
      context.provideContext({ tools })
      let cleaned = false
      return {
        registered: true,
        surface: detection.surface,
        toolNames: WEBMCP_TOOL_NAMES,
        cleanup: () => {
          if (cleaned) return
          cleaned = true
          try {
            context.clearContext?.()
          } catch {
            // Best-effort cleanup
          }
        },
      }
    } catch {
      return { registered: false, surface: null, toolNames: [], cleanup: noop }
    }
  }

  return { registered: false, surface: null, toolNames: [], cleanup: noop }
}
