import { MESSAGES, type Locale, type LocalizedText, type Messages } from '../i18n/index.ts'
import { keycodeFromName, keycodeToName } from '../qmk/keycodes.ts'
import { parseOverrideKey } from './engine.ts'
import {
  GAME_MODE_EXPORT_FORMAT,
  GAME_MODE_EXPORT_VERSION,
  type GameModeExportDocument,
  type GameModeProfile,
} from './types.ts'

export type ParseGameModesResult =
  | { ok: true; modes: GameModeProfile[] }
  | { ok: false; error: string; localizedError: LocalizedText }

type GameModeIoError = (m: Messages['gameMode']) => string

function fail(format: GameModeIoError, locale: Locale): ParseGameModesResult {
  return {
    ok: false,
    error: format(MESSAGES[locale].gameMode),
    localizedError: (t) => format(t.gameMode),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isGameModeExportFile(raw: unknown): boolean {
  return isRecord(raw) && raw.format === GAME_MODE_EXPORT_FORMAT
}

export function createGameModeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `gm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function exportGameModesDocument(
  modes: readonly GameModeProfile[],
): GameModeExportDocument {
  return {
    format: GAME_MODE_EXPORT_FORMAT,
    version: GAME_MODE_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    modes: modes.map((mode) => ({
      id: mode.id,
      name: mode.name,
      keyboard: mode.keyboard,
      lockWinKey: mode.lockWinKey,
      overrides: { ...mode.overrides },
      updatedAt: mode.updatedAt,
    })),
  }
}

export function parseGameModesDocument(
  raw: unknown,
  locale: Locale = 'pt-BR',
): ParseGameModesResult {
  if (!isRecord(raw) || raw.format !== GAME_MODE_EXPORT_FORMAT) {
    return fail((m) => m.invalidFileFormat, locale)
  }

  if (raw.version !== GAME_MODE_EXPORT_VERSION) {
    return fail((m) => m.unsupportedFileVersion, locale)
  }

  if (!Array.isArray(raw.modes) || raw.modes.length === 0) {
    return fail((m) => m.emptyImportFile, locale)
  }

  const parsed: GameModeProfile[] = []
  for (let index = 0; index < raw.modes.length; index += 1) {
    const entry = raw.modes[index]
    if (!isRecord(entry)) {
      return fail((m) => m.invalidModeEntry(index), locale)
    }

    const name = typeof entry.name === 'string' ? entry.name.trim() : ''
    if (!name) {
      return fail((m) => m.missingModeName(index), locale)
    }

    const keyboard =
      typeof entry.keyboard === 'string' && entry.keyboard.trim().length > 0
        ? entry.keyboard.trim()
        : 'silakka54'

    if (!isRecord(entry.overrides)) {
      return fail((m) => m.invalidModeOverrides(name), locale)
    }

    const overrides: Record<string, string> = {}
    for (const [cellKey, rawCode] of Object.entries(entry.overrides)) {
      if (!parseOverrideKey(cellKey) || typeof rawCode !== 'string') {
        return fail((m) => m.invalidOverrideEntry(name, cellKey), locale)
      }
      const numeric = keycodeFromName(rawCode.trim())
      if (numeric === null) {
        return fail((m) => m.unknownOverrideKeycode(name, rawCode), locale)
      }
      overrides[cellKey] = keycodeToName(numeric)
    }

    parsed.push({
      id:
        typeof entry.id === 'string' && entry.id.trim().length > 0
          ? entry.id.trim()
          : createGameModeId(),
      name,
      keyboard,
      lockWinKey: Boolean(entry.lockWinKey),
      overrides,
      updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
    })
  }

  return { ok: true, modes: parsed }
}
