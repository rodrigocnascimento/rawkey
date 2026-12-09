import {
  KEYMAP_CHUNK_SIZE,
  PACKET_SIZE,
  ProtocolError,
  ViaCommand,
  ViaValue,
  VialCommand,
} from './types.ts'

function packet(command: number, payload: number[] = []): Uint8Array {
  const bytes = new Uint8Array(PACKET_SIZE)
  bytes[0] = command & 0xff
  for (let index = 0; index < payload.length && index + 1 < PACKET_SIZE; index += 1) {
    bytes[index + 1] = payload[index]! & 0xff
  }
  return bytes
}

function assertHandled(bytes: Uint8Array, command: number): void {
  if (bytes[0] === ViaCommand.Unhandled) {
    throw new ProtocolError(
      `Command 0x${command.toString(16)} is not supported by this keyboard.`,
      command,
    )
  }
}

/** Protocol version is a big-endian uint16 at bytes 1–2. */
export function encodeGetProtocolVersion(): Uint8Array {
  return packet(ViaCommand.GetProtocolVersion)
}

export function decodeProtocolVersion(bytes: Uint8Array): number {
  assertHandled(bytes, ViaCommand.GetProtocolVersion)
  return ((bytes[1] ?? 0) << 8) | (bytes[2] ?? 0)
}

/** Keycodes travel big-endian: byte 4 is the high byte, byte 5 the low byte. */
export function encodeGetKeycode(layer: number, row: number, col: number): Uint8Array {
  return packet(ViaCommand.GetKeycode, [layer, row, col])
}

export function encodeSetKeycode(
  layer: number,
  row: number,
  col: number,
  keycode: number,
): Uint8Array {
  return packet(ViaCommand.SetKeycode, [layer, row, col, (keycode >> 8) & 0xff, keycode & 0xff])
}

export function decodeKeycode(bytes: Uint8Array): number {
  assertHandled(bytes, ViaCommand.GetKeycode)
  return ((bytes[4] ?? 0) << 8) | (bytes[5] ?? 0)
}

/**
 * Layer count is byte 1. A leading `0xFF` means the firmware did not handle
 * the command (pre-VIA-beta); callers should assume 4 layers.
 */
export function encodeGetLayerCount(): Uint8Array {
  return packet(ViaCommand.GetLayerCount)
}

export function decodeLayerCount(bytes: Uint8Array): number | null {
  if (bytes[0] === ViaCommand.Unhandled) return null
  const count = bytes[1] ?? 0
  if (count < 1) return null
  return count
}

export function encodeGetKeymapBuffer(offset: number, size: number): Uint8Array {
  const clamped = Math.min(size, KEYMAP_CHUNK_SIZE)
  return packet(ViaCommand.GetKeymapBuffer, [(offset >> 8) & 0xff, offset & 0xff, clamped])
}

/** Response bytes 4.. are the keymap slice. Offset is big-endian at bytes 1–2. */
export function decodeKeymapChunk(bytes: Uint8Array, size: number): Uint8Array {
  assertHandled(bytes, ViaCommand.GetKeymapBuffer)
  const clamped = Math.min(size, KEYMAP_CHUNK_SIZE)
  return bytes.slice(4, 4 + clamped)
}

export function keymapChunkPlan(totalBytes: number): Array<{ offset: number; size: number }> {
  const plan: Array<{ offset: number; size: number }> = []
  for (let offset = 0; offset < totalBytes; offset += KEYMAP_CHUNK_SIZE) {
    plan.push({
      offset,
      size: Math.min(KEYMAP_CHUNK_SIZE, totalBytes - offset),
    })
  }
  return plan
}

/**
 * Switch matrix. Request is `[0x02, 0x03, offset]`.
 * Current VIA leaves the offset at byte 2 and writes one byte per row
 * starting at byte 3 (bit 0 = column 0). `0xFF` means the firmware hid the matrix.
 */
export function encodeGetSwitchMatrix(): Uint8Array {
  return packet(ViaCommand.GetKeyboardValue, [ViaValue.SwitchMatrix, 0])
}

export function decodeSwitchMatrix(bytes: Uint8Array, rows: number, cols: number): boolean[][] | null {
  if (bytes[0] === ViaCommand.Unhandled) return null
  if (bytes[0] !== ViaCommand.GetKeyboardValue || bytes[1] !== ViaValue.SwitchMatrix) {
    throw new ProtocolError('Resposta de matriz inesperada.')
  }
  const width = Math.max(1, Math.ceil(cols / 8))
  const matrix: boolean[][] = []
  for (let row = 0; row < rows; row += 1) {
    const line: boolean[] = []
    for (let col = 0; col < cols; col += 1) {
      const lane = Math.floor(col / 8)
      const index = 3 + row * width + (width - 1 - lane)
      const bits = bytes[index] ?? 0
      line.push(((bits >> (col % 8)) & 1) === 1)
    }
    matrix.push(line)
  }
  return matrix
}

export interface MatrixEdges {
  down: Array<{ row: number; col: number }>
  up: Array<{ row: number; col: number }>
}

/** Switches that changed between two polls. `previous` null means nothing was down yet. */
export function matrixPressEdges(
  previous: ReadonlyArray<ReadonlyArray<boolean>> | null,
  next: ReadonlyArray<ReadonlyArray<boolean>>,
): MatrixEdges {
  const down: Array<{ row: number; col: number }> = []
  const up: Array<{ row: number; col: number }> = []
  const rowCount = Math.max(previous?.length ?? 0, next.length)
  for (let row = 0; row < rowCount; row += 1) {
    const colCount = Math.max(previous?.[row]?.length ?? 0, next[row]?.length ?? 0)
    for (let col = 0; col < colCount; col += 1) {
      const was = previous?.[row]?.[col] === true
      const now = next[row]?.[col] === true
      if (now && !was) down.push({ row, col })
      else if (was && !now) up.push({ row, col })
    }
  }
  return { down, up }
}

/** Vial unlock status. The reply replaces the buffer: byte 0 is unlocked, byte 1 is in progress. */
export function encodeGetUnlockStatus(): Uint8Array {
  return packet(ViaCommand.Vial, [VialCommand.GetUnlockStatus])
}

export function decodeUnlockStatus(bytes: Uint8Array): { unlocked: boolean; inProgress: boolean } | null {
  if (bytes[0] === ViaCommand.Unhandled || bytes[0] === ViaCommand.Vial) return null
  if (bytes[0] !== 0 && bytes[0] !== 1) return null
  return { unlocked: bytes[0] === 1, inProgress: bytes[1] === 1 }
}

/** Flat big-endian keycodes, ordered layer → row → column. */
export function bytesToKeymap(
  bytes: Uint8Array,
  layers: number,
  rows: number,
  cols: number,
): number[][][] {
  const keymap: number[][][] = []
  let cursor = 0
  for (let layer = 0; layer < layers; layer += 1) {
    const layerRows: number[][] = []
    for (let row = 0; row < rows; row += 1) {
      const rowCols: number[] = []
      for (let col = 0; col < cols; col += 1) {
        rowCols.push(((bytes[cursor] ?? 0) << 8) | (bytes[cursor + 1] ?? 0))
        cursor += 2
      }
      layerRows.push(rowCols)
    }
    keymap.push(layerRows)
  }
  return keymap
}
