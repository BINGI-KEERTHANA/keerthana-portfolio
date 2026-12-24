import * as THREE from 'three'

const textureCache = new Map<string, Promise<THREE.CanvasTexture>>()

/**
 * Rasterises an SVG icon onto a canvas and returns a CanvasTexture.
 * The bundled Tech SVGs only define a viewBox (no intrinsic pixel size), so
 * handing them directly to THREE.TextureLoader produces empty/invalid textures.
 * Drawing them through an <img> onto a fixed-size canvas solves that and keeps
 * the original brand colours untouched.
 */
export function loadSvgTexture(url: string, size: number = 128): Promise<THREE.CanvasTexture> {
  const key = `${url}@${size}`
  const cached = textureCache.get(key)
  if (cached) return cached

  const promise = new Promise<THREE.CanvasTexture>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('2D canvas unavailable for icon rasterisation'))
          return
        }
        ctx.clearRect(0, 0, size, size)
        ctx.drawImage(img, 0, 0, size, size)
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.minFilter = THREE.LinearFilter
        texture.magFilter = THREE.LinearFilter
        texture.generateMipmaps = false
        texture.needsUpdate = true
        resolve(texture)
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to rasterise icon'))
      }
    }
    img.onerror = () => reject(new Error(`Failed to load icon: ${url}`))
    img.src = url
  })

  textureCache.set(key, promise)
  // If loading fails, evict so a later mount can retry.
  promise.catch(() => textureCache.delete(key))
  return promise
}

export function techIconUrl(skillId: string): string {
  return `/icons/tech/${skillId}.svg`
}
