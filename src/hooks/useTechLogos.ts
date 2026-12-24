import { useEffect, useState } from 'react'
import type * as THREE from 'three'
import { loadSvgTexture, techIconUrl } from '../utils/svgTextures'

/**
 * Loads official technology SVGs as rasterised canvas textures for WebGL.
 * Accepts an array of skill ids; the effect keys on the joined string so
 * callers can pass an inline array without causing reload loops.
 */
export function useTechLogos(
  skillIds: string[],
  size: number = 128,
): Record<string, THREE.CanvasTexture> {
  const key = skillIds.join(',')
  const [textures, setTextures] = useState<Record<string, THREE.CanvasTexture>>({})

  useEffect(() => {
    let alive = true
    const ids = key ? key.split(',') : []
    Promise.all(
      ids.map(async (id) => [id, await loadSvgTexture(techIconUrl(id), size)] as const),
    )
      .then((entries) => {
        if (!alive) return
        const next: Record<string, THREE.CanvasTexture> = {}
        for (const [id, texture] of entries) next[id] = texture
        setTextures(next)
      })
      .catch(() => {
        // Leave whichever logos loaded; nodes fall back to glowing orbs.
      })
    return () => {
      alive = false
    }
  }, [key, size])

  return textures
}

export default useTechLogos
