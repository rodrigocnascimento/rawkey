import { describe, expect, it } from 'vitest'
import { hidErrorMessage } from '../hid/client.ts'
import { ProtocolError } from '../hid/types.ts'
import { KC_NO, KC_TRNS, keycodeMeaning } from '../qmk/keycodes.ts'
import { parseKeymapDocument } from '../qmk/keymap-io.ts'
import { MESSAGES, resolveText } from './index.ts'

describe('i18n', () => {
  it('translates keycode legends in pt-BR and en-US', () => {
    expect(keycodeMeaning(KC_NO, 'pt-BR')).toBe('Desligada')
    expect(keycodeMeaning(KC_NO, 'en-US')).toBe('None')
    expect(keycodeMeaning(KC_TRNS, 'pt-BR')).toBe('Transparente')
    expect(keycodeMeaning(KC_TRNS, 'en-US')).toBe('Transparent')
    expect(keycodeMeaning(0x002c, 'pt-BR')).toBe('Espaço')
    expect(keycodeMeaning(0x002c, 'en-US')).toBe('Space')
    expect(keycodeMeaning(0x5221, 'pt-BR')).toBe('Segura a layer 1')
    expect(keycodeMeaning(0x5221, 'en-US')).toBe('Hold layer 1')
    expect(keycodeMeaning(0x5262, 'pt-BR')).toBe('Liga/desliga a layer 2')
    expect(keycodeMeaning(0x5262, 'en-US')).toBe('Toggle layer 2')
  })

  it('translates keymap import errors in both locales', () => {
    const pt = parseKeymapDocument({ keyboard: 'silakka54' }, 'pt-BR')
    const en = parseKeymapDocument({ keyboard: 'silakka54' }, 'en-US')
    expect(pt.ok).toBe(false)
    expect(en.ok).toBe(false)
    if (!pt.ok && !en.ok) {
      expect(pt.error).toBe('Campo layout ausente.')
      expect(en.error).toBe('Missing layout field.')
      expect(resolveText(pt.localizedError, 'en-US')).toBe('Missing layout field.')
      expect(resolveText(en.localizedError, 'pt-BR')).toBe('Campo layout ausente.')
    }
  })

  it('translates HID errors in both locales', () => {
    const notFound = new DOMException('cancelled', 'NotFoundError')
    expect(hidErrorMessage(notFound, 'pt-BR')).toBe('Nenhum teclado selecionado.')
    expect(hidErrorMessage(notFound, 'en-US')).toBe('No keyboard selected.')

    const proto = new ProtocolError('unsupported', 0x12)
    expect(hidErrorMessage(proto, 'pt-BR')).toBe('O comando 0x12 não é suportado por este teclado.')
    expect(hidErrorMessage(proto, 'en-US')).toBe('Command 0x12 is not supported by this keyboard.')
  })

  it('keeps identical top-level sections across pt-BR and en-US', () => {
    expect(Object.keys(MESSAGES['en-US']).sort()).toEqual(Object.keys(MESSAGES['pt-BR']).sort())
    expect(Object.keys(MESSAGES['en-US'].topBar).sort()).toEqual(
      Object.keys(MESSAGES['pt-BR'].topBar).sort(),
    )
    expect(Object.keys(MESSAGES['en-US'].picker.categories).sort()).toEqual(
      Object.keys(MESSAGES['pt-BR'].picker.categories).sort(),
    )
  })
})
