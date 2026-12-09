import { CanvasTexture, SRGBColorSpace } from 'three'

const cache = new Map<string, CanvasTexture>()

export type LegendInk = 'light' | 'dark'

/** Shared legend textures. Callers must not dispose individual entries; use disposeKeycapTextures. */
export function keycapTexture(primary: string, secondary: string, ink: LegendInk = 'light'): CanvasTexture {
  const id = `${ink}\n${primary}\n${secondary}`
  const cached = cache.get(id)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 160
  const context = canvas.getContext('2d')
  if (!context) {
    const empty = new CanvasTexture(canvas)
    cache.set(id, empty)
    return empty
  }
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = ink === 'dark' ? '#2a2a2e' : '#f4f4f5'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = '600 58px ui-sans-serif, system-ui, sans-serif'
  context.fillText(fit(primary, 10), 128, 62)
  context.fillStyle = ink === 'dark' ? '#5e5e66' : '#a1a1aa'
  context.font = '500 26px ui-monospace, monospace'
  context.fillText(fit(secondary, 16), 128, 118)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  cache.set(id, texture)
  return texture
}

function fit(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`
}

export function disposeKeycapTextures(): void {
  for (const texture of cache.values()) texture.dispose()
  cache.clear()
}
