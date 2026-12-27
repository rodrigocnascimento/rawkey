export const GAME_MODE_EXPORT_FORMAT = 'rawkey-game-modes' as const
export const GAME_MODE_EXPORT_VERSION = 1 as const

export interface GameModeProfile {
  id: string
  name: string
  keyboard: string
  lockWinKey: boolean
  /** Map of "layer:row:col" -> QMK keycode name (e.g. "KC_SPC"). */
  overrides: Record<string, string>
  updatedAt: number
}

export interface GameModeDraft {
  editingId: string | null
  name: string
  keyboard: string
  lockWinKey: boolean
  overrides: Record<string, string>
}

export interface GameModeExportDocument {
  format: typeof GAME_MODE_EXPORT_FORMAT
  version: typeof GAME_MODE_EXPORT_VERSION
  exportedAt: string
  modes: GameModeProfile[]
}

export interface PersistedGameModeState {
  modes: GameModeProfile[]
  activeModeId: string | null
  baseSnapshot: number[][][] | null
}
