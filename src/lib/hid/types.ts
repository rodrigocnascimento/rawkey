export const PACKET_SIZE = 32

/** VIA/Vial Raw HID collection. */
export const VIA_FILTER = { usagePage: 0xff60, usage: 0x61 } as const

/**
 * VIA command ids. Byte 0 of the 32-byte payload.
 * WebHID passes report id 0 separately via `device.sendReport(0, payload)`.
 *
 * Not implemented yet (extension points):
 * - macros `0x0C`–`0x10`
 * - encoders `0x14`–`0x15`
 * - Vial definition download `0xFE` (keyboard id, size, compressed JSON)
 * - `qmk json2c` / `qmk compile` stay outside the browser
 */
export const ViaCommand = {
  GetProtocolVersion: 0x01,
  GetKeyboardValue: 0x02,
  GetKeycode: 0x04,
  SetKeycode: 0x05,
  GetLayerCount: 0x11,
  GetKeymapBuffer: 0x12,
  Vial: 0xfe,
  Unhandled: 0xff,
} as const

/** Byte 1 of an `id_get_keyboard_value` (`0x02`) request. */
export const ViaValue = {
  SwitchMatrix: 0x03,
} as const

/** Byte 1 of a Vial `0xFE` request. */
export const VialCommand = {
  GetUnlockStatus: 0x05,
} as const

export type ViaCommandId = (typeof ViaCommand)[keyof typeof ViaCommand]

/** Largest keymap slice that fits after the 4-byte header. */
export const KEYMAP_CHUNK_SIZE = 28

export type HidConnection = 'idle' | 'connecting' | 'connected' | 'error'

export class ProtocolError extends Error {
  readonly command?: number

  constructor(message: string, command?: number) {
    super(message)
    this.name = 'ProtocolError'
    this.command = command
  }
}
