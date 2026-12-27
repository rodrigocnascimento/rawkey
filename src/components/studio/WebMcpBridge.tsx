import { useEffect } from 'react'
import { registerWebMcpTools } from '../../lib/webmcp/index.ts'
import { createStudioAiBridge, useAiStore } from '../../store/ai.ts'

/**
 * Headless client-only lifecycle bridge for WebMCP tool registration.
 * Zero side effects during SSR/SSG and automatic cleanup on unmount or flag toggle.
 */
export function WebMcpBridge() {
  const hydrateWebMcp = useAiStore((state) => state.hydrateWebMcp)
  const webMcpSupported = useAiStore((state) => state.webMcpSupported)
  const webMcpEnabled = useAiStore((state) => state.webMcpEnabled)
  const setWebMcpRegistered = useAiStore((state) => state.setWebMcpRegistered)

  useEffect(() => {
    hydrateWebMcp()
  }, [hydrateWebMcp])

  useEffect(() => {
    if (!webMcpSupported || !webMcpEnabled) {
      setWebMcpRegistered(false)
      return
    }

    const bridge = createStudioAiBridge()
    const registration = registerWebMcpTools(bridge, { enabled: true })
    setWebMcpRegistered(registration.registered)

    return () => {
      registration.cleanup()
      setWebMcpRegistered(false)
    }
  }, [setWebMcpRegistered, webMcpEnabled, webMcpSupported])

  return null
}
