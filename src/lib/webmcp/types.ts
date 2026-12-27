import type { KeycodeCategory } from '../qmk/keycodes.ts'
import type { KeyPosition } from '../qmk/layout.ts'

export type WebMcpSurface = 'navigator' | 'document' | null

export type WebMcpFeatureStatus = 'unsupported' | 'supported' | 'active'

export interface WebMcpDetection {
  isSupported: boolean
  surface: WebMcpSurface
}

export type JsonSchemaType = 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean'

export interface JsonSchemaProperty {
  type: JsonSchemaType
  description?: string
  enum?: readonly string[]
  minimum?: number
  maximum?: number
  items?: JsonSchemaProperty
  properties?: Record<string, JsonSchemaProperty>
  required?: readonly string[]
  additionalProperties?: boolean
}

export interface JsonSchema {
  type: 'object'
  properties: Record<string, JsonSchemaProperty>
  required?: readonly string[]
  additionalProperties?: boolean
}

export const WEBMCP_TOOL_NAMES = [
  'get_keyboard_state',
  'search_keycodes',
  'propose_keymap_changes',
  'undo_last_batch',
] as const

export type WebMcpToolName = (typeof WEBMCP_TOOL_NAMES)[number]

export interface WebMcpToolDefinition<TInput = Record<string, unknown>, TOutput = unknown> {
  name: WebMcpToolName
  description: string
  inputSchema: JsonSchema
  execute: (input: TInput) => Promise<TOutput> | TOutput
}

export interface WebMcpToolRegistrationHandle {
  unregister?: () => void
  dispose?: () => void
}

export interface ModelContextApi {
  registerTool?: (
    tool: WebMcpToolDefinition<Record<string, unknown>, unknown>,
  ) =>
    | void
    | WebMcpToolRegistrationHandle
    | (() => void)
    | Promise<void | WebMcpToolRegistrationHandle | (() => void)>
  unregisterTool?: (name: string) => void | Promise<void>
  provideContext?: (context: {
    tools: ReadonlyArray<WebMcpToolDefinition<Record<string, unknown>, unknown>>
  }) => void | Promise<void>
  clearContext?: () => void | Promise<void>
}

export type KeyboardHand = 'left' | 'right'

export interface KeyboardKeySnapshot {
  row: number
  col: number
  x: number
  y: number
  hand: KeyboardHand
  currentKeycode: string
}

export interface GetKeyboardStateOutput {
  keyboard: string
  mode: 'live' | 'offline'
  activeLayer: number
  layerCount: number
  rows: number
  cols: number
  keys: KeyboardKeySnapshot[]
}

export interface SearchKeycodesInput {
  query?: string
  category?: KeycodeCategory | 'all'
  limit?: number
}

export interface SearchKeycodeMatch {
  name: string
  hex: string
  category: KeycodeCategory
  legend: string
}

export interface SearchKeycodesOutput {
  total: number
  keycodes: SearchKeycodeMatch[]
}

export interface ProposedKeyChangeInput {
  layer: number
  row: number
  col: number
  keycode: string
}

export interface ProposeKeymapChangesInput {
  summary: string
  changes: ProposedKeyChangeInput[]
}

export interface ValidatedKeyChange {
  layer: number
  row: number
  col: number
  previousCode: number
  previousKeycode: string
  nextCode: number
  nextKeycode: string
}

export interface RejectedKeyChange {
  index: number
  layer: unknown
  row: unknown
  col: unknown
  keycode: unknown
  reason: string
}

export type AiProposalSource = 'webmcp' | 'external'

export interface PendingAiProposal {
  id: string
  source: AiProposalSource
  summary: string
  createdAt: number
  changes: ValidatedKeyChange[]
  rejectedCount: number
}

export interface ProposeKeymapChangesOutput {
  accepted: number
  rejected: number
  proposal: PendingAiProposal | null
  rejectedChanges: RejectedKeyChange[]
}

export interface UndoLastBatchOutput {
  undone: boolean
  restoredCount: number
  message: string
}

export interface KeymapSnapshotSource {
  keyboard: string
  mode: 'live' | 'offline'
  activeLayer: number
  layerCount: number
  rows: number
  cols: number
  layout: readonly KeyPosition[]
  keymap: readonly (readonly (readonly number[])[])[]
}

export interface KeycodeDictionaryAdapter {
  entries: ReadonlyArray<{
    name: string
    value: number
    category: KeycodeCategory
  }>
  fromName: (name: string) => number | null
  toName: (code: number) => string
  toHex: (code: number) => string
  toLegend: (name: string) => string
}

/**
 * Provider-agnostic AI adapter contract.
 * WebMCP, a future Cloudflare Worker endpoint, or a BYOK client can all share
 * this exact proposal -> preview -> apply -> undo pipeline.
 */
export interface KeymapAiBridge {
  getKeyboardState: () => GetKeyboardStateOutput
  searchKeycodes: (input?: SearchKeycodesInput) => SearchKeycodesOutput
  proposeKeymapChanges: (
    input: ProposeKeymapChangesInput,
    source?: AiProposalSource,
  ) => ProposeKeymapChangesOutput
  undoLastBatch: () => Promise<UndoLastBatchOutput>
}

export interface WebMcpBridgeDeps {
  getSnapshot: () => KeymapSnapshotSource
  keycodes: KeycodeDictionaryAdapter
  onProposal: (proposal: PendingAiProposal) => void
  onUndoLastBatch: () => Promise<UndoLastBatchOutput>
}

export interface WebMcpRegistrationResult {
  registered: boolean
  surface: WebMcpSurface
  toolNames: readonly WebMcpToolName[]
  cleanup: () => void
}
