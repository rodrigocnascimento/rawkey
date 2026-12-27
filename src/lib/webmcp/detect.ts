import type { ModelContextApi, WebMcpDetection, WebMcpSurface } from './types.ts'

export interface DetectionEnvironment {
  win?: unknown
  nav?: unknown
  doc?: unknown
}

function isModelContextApi(value: unknown): value is ModelContextApi {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.registerTool === 'function' ||
    typeof candidate.provideContext === 'function'
  )
}

function readModelContext(host: unknown): ModelContextApi | null {
  if (typeof host !== 'object' || host === null) return null
  try {
    const candidate = (host as Record<string, unknown>).modelContext
    return isModelContextApi(candidate) ? candidate : null
  } catch {
    return null
  }
}

/**
 * Pure, SSR/SSG-safe feature detection for experimental WebMCP surfaces
 * (`navigator.modelContext` and `document.modelContext`).
 */
export function detectWebMcpSupport(env?: DetectionEnvironment): WebMcpDetection {
  const hasWindow = env ? env.win !== undefined : typeof window !== 'undefined'
  if (!hasWindow) {
    return { isSupported: false, surface: null }
  }

  try {
    const nav = env ? env.nav : typeof navigator !== 'undefined' ? navigator : undefined
    if (readModelContext(nav)) {
      return { isSupported: true, surface: 'navigator' }
    }

    const doc = env ? env.doc : typeof document !== 'undefined' ? document : undefined
    if (readModelContext(doc)) {
      return { isSupported: true, surface: 'document' }
    }
  } catch {
    return { isSupported: false, surface: null }
  }

  return { isSupported: false, surface: null }
}

export function resolveModelContext(
  surface: WebMcpSurface,
  env?: DetectionEnvironment,
): ModelContextApi | null {
  if (surface === null) return null
  const hasWindow = env ? env.win !== undefined : typeof window !== 'undefined'
  if (!hasWindow) return null

  try {
    if (surface === 'navigator') {
      const nav = env ? env.nav : typeof navigator !== 'undefined' ? navigator : undefined
      return readModelContext(nav)
    }
    const doc = env ? env.doc : typeof document !== 'undefined' ? document : undefined
    return readModelContext(doc)
  } catch {
    return null
  }
}
