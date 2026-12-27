import type { GameModeProfile, PersistedGameModeState } from './types.ts'

const STORAGE_KEY = 'rawkey-game-modes-v1'

function isNumberMatrix3D(value: unknown): value is number[][][] {
  return (
    Array.isArray(value) &&
    value.every(
      (layer) =>
        Array.isArray(layer) &&
        layer.every((row) => Array.isArray(row) && row.every((cell) => typeof cell === 'number')),
    )
  )
}

function isProfile(value: unknown): value is GameModeProfile {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  if (
    typeof record.id !== 'string' ||
    typeof record.name !== 'string' ||
    typeof record.keyboard !== 'string' ||
    typeof record.lockWinKey !== 'boolean' ||
    typeof record.updatedAt !== 'number' ||
    typeof record.overrides !== 'object' ||
    record.overrides === null
  ) {
    return false
  }
  return Object.values(record.overrides as Record<string, unknown>).every(
    (item) => typeof item === 'string',
  )
}

export function loadPersistedGameModes(): PersistedGameModeState {
  const empty: PersistedGameModeState = {
    modes: [],
    activeModeId: null,
    baseSnapshot: null,
  }
  if (typeof window === 'undefined') return empty
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const modes = Array.isArray(parsed.modes) ? parsed.modes.filter(isProfile) : []
    const activeModeId =
      typeof parsed.activeModeId === 'string' && modes.some((m) => m.id === parsed.activeModeId)
        ? parsed.activeModeId
        : null
    const baseSnapshot =
      activeModeId && isNumberMatrix3D(parsed.baseSnapshot) ? parsed.baseSnapshot : null
    return {
      modes,
      activeModeId: baseSnapshot ? activeModeId : null,
      baseSnapshot,
    }
  } catch {
    return empty
  }
}

export function savePersistedGameModes(state: PersistedGameModeState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}
