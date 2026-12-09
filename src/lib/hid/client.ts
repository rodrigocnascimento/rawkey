import { getMessages, type Locale } from '../i18n/index.ts'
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
  encodeGetLayerCount,
  encodeGetProtocolVersion,
  encodeGetSwitchMatrix,
  encodeGetUnlockStatus,
  encodeSetKeycode,
  keymapChunkPlan,
} from './protocol.ts'
import { ProtocolError, VIA_FILTER } from './types.ts'

type HidErrorCode = 'no_device' | 'timeout' | 'no_webhid'

class HidClientError extends Error {
  readonly code: HidErrorCode

  constructor(code: HidErrorCode) {
    super(code)
    this.name = 'HidClientError'
    this.code = code
  }
}

const RESPONSE_TIMEOUT_MS = 1500
const FALLBACK_LAYER_COUNT = 4

function browserHid(): HID | null {
  if (typeof navigator === 'undefined' || navigator.hid === undefined) return null
  return navigator.hid
}

export function webHidAvailable(): boolean {
  return browserHid() !== null
}

export function hidErrorMessage(error: unknown, locale?: Locale): string {
  const { hid } = getMessages(locale)
  if (error instanceof DOMException) {
    if (error.name === 'NotFoundError') return hid.notFound
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      return hid.denied
    }
  }
  if (error instanceof HidClientError) {
    if (error.code === 'no_device') return hid.noDevice
    if (error.code === 'timeout') return hid.timeout
    return hid.noWebHid
  }
  if (error instanceof ProtocolError && error.command !== undefined) {
    return hid.commandUnsupported(error.command.toString(16))
  }
  if (error instanceof Error && error.message) return error.message
  return hid.failed
}

function isViaDevice(device: HIDDevice): boolean {
  return device.collections.some(
    (collection) =>
      collection.usagePage === VIA_FILTER.usagePage && collection.usage === VIA_FILTER.usage,
  )
}

/**
 * Sequential Raw HID client. One in-flight report at a time so a fast
 * keymap read cannot pair a response with the wrong command.
 */
export class HidClient {
  private device: HIDDevice | null = null
  private chain: Promise<void> = Promise.resolve()
  private pending: ((bytes: Uint8Array) => void) | null = null
  private timer: ReturnType<typeof setTimeout> | null = null

  get connected(): boolean {
    return this.device?.opened === true
  }

  get productName(): string | null {
    return this.device?.productName || null
  }

  private readonly onReport = (event: HIDInputReportEvent): void => {
    const view = event.data
    const bytes = new Uint8Array(view.byteLength)
    for (let index = 0; index < view.byteLength; index += 1) {
      bytes[index] = view.getUint8(index)
    }
    const resolve = this.pending
    this.pending = null
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    resolve?.(bytes)
  }

  private readonly onDisconnect = (event: Event): void => {
    const detail = (event as HIDConnectionEvent).device
    if (detail === this.device) {
      this.device = null
    }
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.chain.then(task, task)
    this.chain = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }

  private async transact(payload: Uint8Array): Promise<Uint8Array> {
    const device = this.device
    if (!device?.opened) {
      throw new HidClientError('no_device')
    }
    const response = new Promise<Uint8Array>((resolve, reject) => {
      this.pending = resolve
      this.timer = setTimeout(() => {
        this.pending = null
        this.timer = null
        reject(new HidClientError('timeout'))
      }, RESPONSE_TIMEOUT_MS)
    })
    await device.sendReport(0, payload)
    return response
  }

  private attach(device: HIDDevice): void {
    this.device = device
    device.addEventListener('inputreport', this.onReport)
    browserHid()?.addEventListener('disconnect', this.onDisconnect)
  }

  private detach(): void {
    const device = this.device
    if (!device) return
    device.removeEventListener('inputreport', this.onReport)
    browserHid()?.removeEventListener('disconnect', this.onDisconnect)
    this.device = null
  }

  /** Reattach a device the user already granted. Does not open the picker. */
  async reconnectGranted(): Promise<HIDDevice | null> {
    const hid = browserHid()
    if (!hid) {
      throw new HidClientError('no_webhid')
    }
    const granted = (await hid.getDevices()).filter(isViaDevice)
    const device = granted[0]
    if (!device) return null
    if (!device.opened) await device.open()
    this.detach()
    this.attach(device)
    return device
  }

  async connect(): Promise<HIDDevice> {
    const hid = browserHid()
    if (!hid) {
      throw new HidClientError('no_webhid')
    }
    const device = await hid.requestDevice({ filters: [VIA_FILTER] })
    const selected = device[0]
    if (!selected) {
      throw new DOMException('No device selected', 'NotFoundError')
    }
    if (!selected.opened) await selected.open()
    this.detach()
    this.attach(selected)
    return selected
  }

  async disconnect(): Promise<void> {
    const device = this.device
    this.detach()
    if (device?.opened) await device.close()
  }

  getProtocolVersion(): Promise<number> {
    return this.enqueue(async () => decodeProtocolVersion(await this.transact(encodeGetProtocolVersion())))
  }

  /** `null` when the firmware answers `0xFF` — treat that as 4 layers. */
  async getLayerCount(): Promise<number> {
    return this.enqueue(async () => {
      const count = decodeLayerCount(await this.transact(encodeGetLayerCount()))
      return count ?? FALLBACK_LAYER_COUNT
    })
  }

  getKeycode(layer: number, row: number, col: number): Promise<number> {
    return this.enqueue(async () =>
      decodeKeycode(await this.transact(encodeGetKeycode(layer, row, col))),
    )
  }

  setKeycode(layer: number, row: number, col: number, keycode: number): Promise<number> {
    return this.enqueue(async () =>
      decodeKeycode(await this.transact(encodeSetKeycode(layer, row, col, keycode))),
    )
  }

  /**
   * Read the dynamic keymap with `0x12` in 28-byte slices.
   * Geometry comes from the loaded layout until a Vial `0xFE` definition exists.
   */
  /**
   * Row bitmasks from VIA `0x02` / `0x03`.
   * `null` when the firmware refuses the command (locked or compiled out).
   */
  getSwitchMatrix(rows: number, cols: number): Promise<boolean[][] | null> {
    return this.enqueue(async () => decodeSwitchMatrix(await this.transact(encodeGetSwitchMatrix()), rows, cols))
  }

  /** `null` when the device is not running Vial. */
  getUnlockStatus(): Promise<{ unlocked: boolean; inProgress: boolean } | null> {
    return this.enqueue(async () => decodeUnlockStatus(await this.transact(encodeGetUnlockStatus())))
  }

  readKeymap(layers: number, rows: number, cols: number): Promise<number[][][]> {
    return this.enqueue(async () => {
      const total = layers * rows * cols * 2
      const buffer = new Uint8Array(total)
      for (const chunk of keymapChunkPlan(total)) {
        const response = await this.transact(encodeGetKeymapBuffer(chunk.offset, chunk.size))
        buffer.set(decodeKeymapChunk(response, chunk.size), chunk.offset)
      }
      return bytesToKeymap(buffer, layers, rows, cols)
    })
  }
}

export const hidClient = new HidClient()
