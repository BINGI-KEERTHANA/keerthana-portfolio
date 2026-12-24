import { useState, useEffect, useCallback } from 'react'

type WebGLVersion = 1 | 2

interface WebGLState {
  supported: boolean | null
  version: WebGLVersion | null
  error: Error | null
}

function detectWebGL(): WebGLState {
  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2')
    if (gl2) {
      // Release the probe context so repeated mounts never exhaust browser limits.
      gl2.getExtension('WEBGL_lose_context')?.loseContext()
      return { supported: true, version: 2, error: null }
    }
    const gl1 =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (gl1) {
      gl1.getExtension('WEBGL_lose_context')?.loseContext()
      return { supported: true, version: 1, error: null }
    }
    return { supported: false, version: null, error: null }
  } catch (e) {
    return {
      supported: false,
      version: null,
      error: e instanceof Error ? e : new Error('WebGL detection failed'),
    }
  }
}

/** WebGL capability detection and management */
export function useWebGL() {
  const [state, setState] = useState<WebGLState>({
    supported: null,
    version: null,
    error: null,
  })

  const checkWebGL = useCallback(() => {
    setState(detectWebGL())
  }, [])

  useEffect(() => {
    checkWebGL()
  }, [checkWebGL])

  return {
    webglSupported: state.supported,
    webglVersion: state.version,
    error: state.error,
    recheck: checkWebGL,
  }
}

/** Reduced motion preference hook */
export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReduced(mediaQuery.matches)
    const handler = (event: MediaQueryListEvent) => setPrefersReduced(event.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  return prefersReduced
}

export type DevicePerformance = 'high' | 'medium' | 'low'

/** Device performance classification used to scale 3D quality */
export function useDevicePerformance(): DevicePerformance {
  const [performance, setPerformance] = useState<DevicePerformance>('medium')

  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number
      connection?: { effectiveType?: string; saveData?: boolean }
    }
    const cores = nav.hardwareConcurrency || 4
    const memory = nav.deviceMemory || 4
    const connection = nav.connection
    const effectiveType = connection?.effectiveType
    const slowNetwork =
      connection?.saveData === true || effectiveType === 'slow-2g' || effectiveType === '2g'

    if (cores >= 8 && memory >= 8 && !slowNetwork) {
      setPerformance('high')
    } else if (cores >= 4 && memory >= 4 && !slowNetwork) {
      setPerformance('medium')
    } else {
      setPerformance('low')
    }
  }, [])

  return performance
}

/** Visibility change handler for performance optimization */
export function useVisibilityChange(): boolean {
  const [isVisible, setIsVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  return isVisible
}

/**
 * Central decision for whether a 3D scene should be mounted.
 * Visibility and viewport intersection are handled by the scenes themselves via
 * `frameloop` (offscreen suspension) so they do not count as a capability failure.
 */
export function useShouldRender3D(): {
  shouldRender: boolean
  reason?: string
  quality: DevicePerformance
} {
  const { webglSupported, webglVersion, error } = useWebGL()
  const prefersReduced = useReducedMotion()
  const quality = useDevicePerformance()

  if (webglSupported === null) {
    return { shouldRender: false, reason: 'Checking 3D support', quality }
  }
  if (!webglSupported) {
    return { shouldRender: false, reason: 'WebGL not supported', quality }
  }
  if (webglVersion === 1) {
    return { shouldRender: false, reason: 'WebGL 2.0 required', quality }
  }
  if (prefersReduced) {
    return { shouldRender: false, reason: 'Reduced motion preferred', quality }
  }
  if (error) {
    return { shouldRender: false, reason: `WebGL error: ${error.message}`, quality }
  }

  return { shouldRender: true, quality }
}

/** Pixel ratio management for performance */
export function usePixelRatio(maxRatio: number = 2): number {
  const [ratio, setRatio] = useState(() =>
    typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, maxRatio),
  )

  useEffect(() => {
    const handleResize = () => {
      setRatio(Math.min(window.devicePixelRatio || 1, maxRatio))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [maxRatio])

  return ratio
}

export default {
  useWebGL,
  useReducedMotion,
  useDevicePerformance,
  useVisibilityChange,
  useShouldRender3D,
  usePixelRatio,
}
