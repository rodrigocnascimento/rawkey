/** Minimal WebHID types. The bundled DOM lib does not include this API yet. */

interface HIDDevice {
  opened: boolean
  productName: string
  collections: Array<{ usagePage: number; usage: number }>
  open(): Promise<void>
  close(): Promise<void>
  sendReport(reportId: number, data: Uint8Array): Promise<void>
  addEventListener(type: 'inputreport', listener: (event: HIDInputReportEvent) => void): void
  removeEventListener(type: 'inputreport', listener: (event: HIDInputReportEvent) => void): void
}

interface HIDInputReportEvent extends Event {
  data: DataView
  device: HIDDevice
}

interface HIDConnectionEvent extends Event {
  device: HIDDevice
}

interface HID extends EventTarget {
  getDevices(): Promise<HIDDevice[]>
  requestDevice(options: {
    filters: Array<{ usagePage: number; usage: number }>
  }): Promise<HIDDevice[]>
  addEventListener(type: 'disconnect', listener: (event: HIDConnectionEvent) => void): void
  removeEventListener(type: 'disconnect', listener: (event: HIDConnectionEvent) => void): void
}

interface Navigator {
  hid?: HID
}
