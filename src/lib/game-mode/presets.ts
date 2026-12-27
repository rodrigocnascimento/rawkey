import { overrideKey } from './engine.ts'

export type GameModePresetId = 'blank' | 'fps-left'

export interface GameModeTemplate {
  id: GameModePresetId
  defaultName: Record<'pt-BR' | 'en-US', string>
  lockWinKey: boolean
  overrides: Record<string, string>
}

/**
 * Ergonomic starter templates for split keyboards (Silakka54 left-half matrix):
 * - Left thumb [4, 5] = KC_SPC (jump), [4, 4] = KC_LALT, [4, 3] = KC_LCTL
 * - Row 2 outer pinky [2, 0] = KC_LSFT (sprint), Row 3 [3, 0] = KC_LCTL (crouch)
 * - Disables Left Win key to avoid accidental Alt-Tab / Start menu in games.
 */
export const GAME_MODE_TEMPLATES: Record<GameModePresetId, GameModeTemplate> = {
  blank: {
    id: 'blank',
    defaultName: {
      'pt-BR': 'Novo modo de jogo',
      'en-US': 'New Game Mode',
    },
    lockWinKey: true,
    overrides: {},
  },
  'fps-left': {
    id: 'fps-left',
    defaultName: {
      'pt-BR': 'FPS (Mão Esquerda)',
      'en-US': 'FPS (Left Hand)',
    },
    lockWinKey: true,
    overrides: {
      [overrideKey(0, 2, 0)]: 'KC_LSFT',
      [overrideKey(0, 3, 0)]: 'KC_LCTL',
      [overrideKey(0, 4, 4)]: 'KC_LALT',
      [overrideKey(0, 4, 5)]: 'KC_SPC',
    },
  },
}
