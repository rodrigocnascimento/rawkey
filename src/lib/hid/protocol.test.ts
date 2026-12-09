import { describe, expect, it } from 'vitest'
import {
  bytesToKeymap,
  decodeKeycode,
  decodeKeymapChunk,
  decodeLayerCount,
  decodeProtocolVersion,
  decodeSwitchMatrix,
  decodeUnlockStatus,
  encodeGetKeycode,
  encodeGetKeymapBuffer,
  encodeGetProtocolVersion,
  encodeGetSwitchMatrix,
  encodeSetKeycode,
  keymapChunkPlan,
  matrixPressEdges,
} from './protocol.ts'
import { KEYMAP_CHUNK_SIZE, ViaCommand } from './types.ts'

describe('via packets', () => {
  it('puts the command in byte 0 of a 32-byte payload', () => {
    const packet = encodeGetProtocolVersion()
    expect(packet).toHaveLength(32)
    expect(packet[0]).toBe(ViaCommand.GetProtocolVersion)
    expect(decodeProtocolVersion(Uint8Array.from([0x01, 0x00, 0x0b]))).toBe(0x000b)
  })

  it('encodes and decodes a keycode as big-endian', () => {
    const packet = encodeSetKeycode(1, 4, 5, 0x5221)
    expect([...packet.slice(0, 6)]).toEqual([0x05, 1, 4, 5, 0x52, 0x21])
    const response = encodeGetKeycode(1, 4, 5)
    response[4] = 0x52
    response[5] = 0x21
    expect(decodeKeycode(response)).toBe(0x5221)
  })

  it('falls back when the layer-count command is unhandled', () => {
    expect(decodeLayerCount(Uint8Array.from([ViaCommand.Unhandled]))).toBeNull()
    expect(decodeLayerCount(Uint8Array.from([0x11, 4]))).toBe(4)
  })

  it('splits the keymap buffer into 28-byte slices', () => {
    const plan = keymapChunkPlan(60)
    expect(plan).toEqual([
      { offset: 0, size: KEYMAP_CHUNK_SIZE },
      { offset: KEYMAP_CHUNK_SIZE, size: KEYMAP_CHUNK_SIZE },
      { offset: 56, size: 4 },
    ])
    const request = encodeGetKeymapBuffer(256, 28)
    expect([...request.slice(0, 4)]).toEqual([0x12, 0x01, 0x00, 28])
    const response = new Uint8Array(32)
    response[0] = 0x12
    response[4] = 0x00
    response[5] = 0x04
    expect([...decodeKeymapChunk(response, 2)]).toEqual([0x00, 0x04])
  })

  it('reads a switch matrix with column 0 in bit 0', () => {
    const packet = encodeGetSwitchMatrix()
    expect([...packet.slice(0, 3)]).toEqual([0x02, 0x03, 0x00])
    const response = new Uint8Array(32)
    response[0] = 0x02
    response[1] = 0x03
    response[3 + 9] = 1 << 5
    const matrix = decodeSwitchMatrix(response, 10, 6)
    expect(matrix?.[9]?.[5]).toBe(true)
    expect(matrix?.[9]?.[4]).toBe(false)
    expect(matrix?.[0]?.[0]).toBe(false)
    expect(decodeSwitchMatrix(Uint8Array.from([0xff]), 10, 6)).toBeNull()
    const rows = matrix ?? []
    expect(matrixPressEdges(null, rows)).toEqual({ down: [{ row: 9, col: 5 }], up: [] })
    expect(matrixPressEdges(rows, rows)).toEqual({ down: [], up: [] })
  })

  it('reads a Vial unlock flag', () => {
    expect(decodeUnlockStatus(Uint8Array.from([0x01, 0x00]))).toEqual({ unlocked: true, inProgress: false })
    expect(decodeUnlockStatus(Uint8Array.from([0x00, 0x01]))).toEqual({ unlocked: false, inProgress: true })
    expect(decodeUnlockStatus(Uint8Array.from([0xfe, 0x05]))).toBeNull()
    expect(decodeUnlockStatus(Uint8Array.from([0xff]))).toBeNull()
  })

  it('rebuilds a matrix from big-endian pairs', () => {
    const keymap = bytesToKeymap(Uint8Array.from([0x00, 0x04, 0x00, 0x05, 0x00, 0x06, 0x00, 0x07]), 1, 2, 2)
    expect(keymap).toEqual([
      [
        [0x0004, 0x0005],
        [0x0006, 0x0007],
      ],
    ])
  })
})
