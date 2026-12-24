'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useDevicePerformance, useVisibilityChange, type DevicePerformance } from '../../hooks/useWebGL'
import { useTechLogos } from '../../hooks/useTechLogos'
import { FallbackOrbitalGraphic } from './OrbitalStaticFallback'

interface RingConfig {
  radius: number
  tube: number
  tiltX: number
  tiltZ: number
  speed: number
  color: string
  opacity: number
  logos: string[]
}

const RINGS: RingConfig[] = [
  {
    radius: 2.55,
    tube: 0.024,
    tiltX: 0.55,
    tiltZ: 0.32,
    speed: 0.26,
    color: '#7dd3fc',
    opacity: 0.68,
    logos: ['python', 'react', 'docker', 'postgresql'],
  },
  {
    radius: 3.35,
    tube: 0.02,
    tiltX: -0.42,
    tiltZ: -0.5,
    speed: -0.19,
    color: '#f59e0b',
    opacity: 0.52,
    logos: ['typescript', 'fastapi', 'android', 'tensorflow-keras'],
  },
  {
    radius: 4.15,
    tube: 0.016,
    tiltX: 0.28,
    tiltZ: 0.78,
    speed: 0.14,
    color: '#bae6fd',
    opacity: 0.44,
    logos: ['flask', 'three-js', 'opencv', 'linux'],
  },
  {
    radius: 4.95,
    tube: 0.013,
    tiltX: -0.68,
    tiltZ: -0.22,
    speed: -0.11,
    color: '#7dd3fc',
    opacity: 0.34,
    logos: ['sqlite', 'tailwind-css', 'onnx-runtime', 'git-github-gitlab'],
  },
]

function CoreSculpture() {
  const coreRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.16
      coreRef.current.rotation.x = Math.sin(t * 0.35) * 0.1
      coreRef.current.position.y = Math.sin(t * 0.7) * 0.1
    }
    if (innerRef.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.04
      innerRef.current.scale.setScalar(s)
    }
  })

  return (
    <group ref={coreRef}>
      <mesh>
        <icosahedronGeometry args={[1.42, 2]} />
        <meshPhysicalMaterial
          color="#15405f"
          metalness={0.92}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={2.3}
          flatShading
        />
      </mesh>
      <mesh scale={0.88}>
        <icosahedronGeometry args={[1.42, 1]} />
        <meshStandardMaterial
          color="#15405d"
          metalness={0.85}
          roughness={0.3}
          envMapIntensity={1.3}
          wireframe
          transparent
          opacity={0.22}
        />
      </mesh>
      <mesh ref={innerRef} scale={0.58}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#a5e4ff" transparent opacity={0.58} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.98, 0.034, 12, 160]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.9}
          roughness={0.2}
          emissive="#f59e0b"
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[1.78, 0.022, 12, 160]} />
        <meshStandardMaterial
          color="#7dd3fc"
          metalness={0.9}
          roughness={0.18}
          emissive="#7dd3fc"
          emissiveIntensity={0.65}
        />
      </mesh>
      <pointLight color="#7dd3fc" intensity={22} distance={9} decay={2} />
      <pointLight color="#f59e0b" intensity={8} distance={6} decay={2} position={[0, -0.6, 0.8]} />
    </group>
  )
}

const badgeCache = new Map<string, THREE.CanvasTexture>()

/** Circular glass medallion behind each floating logo so brand marks stay legible. */
function getLogoBadgeTexture(color: string): THREE.CanvasTexture {
  const cached = badgeCache.get(color)
  if (cached) return cached
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const cx = size / 2
    const grad = ctx.createRadialGradient(cx, cx * 0.78, 4, cx, cx, cx)
    grad.addColorStop(0, 'rgba(71, 92, 116, 0.96)')
    grad.addColorStop(0.7, 'rgba(19, 34, 50, 0.93)')
    grad.addColorStop(1, 'rgba(8, 15, 24, 0.9)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cx, cx - 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.75
    ctx.beginPath()
    ctx.arc(cx, cx, cx - 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cx, cx - 18, 0, Math.PI * 2)
    ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  badgeCache.set(color, texture)
  return texture
}

function OrbitalRing({ index }: { index: number }) {
  const config = RINGS[index]
  const spinRef = useRef<THREE.Group>(null)
  const textures = useTechLogos(config.logos, 256)
  const badgeTexture = useMemo(() => getLogoBadgeTexture(config.color), [config.color])

  useFrame((state, delta) => {
    const spin = spinRef.current
    if (!spin) return
    const t = state.clock.elapsedTime
    spin.rotation.y += Math.min(delta, 0.05) * config.speed
    spin.position.y = Math.sin(t * 0.7 + index * 1.3) * 0.08
  })

  return (
    <group rotation={[config.tiltX, 0, config.tiltZ]}>
      <group ref={spinRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[config.radius, config.tube, 14, 160]} />
          <meshStandardMaterial
            color={config.color}
            metalness={0.88}
            roughness={0.22}
            emissive={config.color}
            emissiveIntensity={0.35}
            transparent
            opacity={config.opacity}
          />
        </mesh>
        {config.logos.map((id, i) => {
          const angle = (i / config.logos.length) * Math.PI * 2
          const texture = textures[id]
          return (
            <group
              key={id}
              position={[Math.cos(angle) * config.radius, 0, Math.sin(angle) * config.radius]}
            >
              <sprite scale={[1.16, 1.16, 1]}>
                <spriteMaterial
                  map={badgeTexture}
                  transparent
                  depthWrite={false}
                  toneMapped={false}
                />
              </sprite>
              {texture ? (
                <sprite scale={[0.7, 0.7, 1]} position={[0, 0, 0.02]}>
                  <spriteMaterial
                    map={texture}
                    transparent
                    depthWrite={false}
                    toneMapped={false}
                  />
                </sprite>
              ) : (
                <mesh>
                  <sphereGeometry args={[0.16, 12, 12]} />
                  <meshBasicMaterial color={config.color} toneMapped={false} />
                </mesh>
              )}
            </group>
          )
        })}
      </group>
    </group>
  )
}

function ParticleField({ quality }: { quality: DevicePerformance }) {
  const pointsRef = useRef<THREE.Points>(null)
  const count = quality === 'high' ? 700 : quality === 'medium' ? 420 : 200

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const cyan = new THREE.Color('#7dd3fc')
    const amber = new THREE.Color('#f59e0b')
    const ice = new THREE.Color('#e0f2fe')
    const color = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const radius = 3.4 + Math.random() * 5.4
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)

      const mix = Math.random()
      if (mix > 0.86) color.copy(amber)
      else if (mix > 0.45) color.copy(cyan)
      else color.copy(ice)
      const fade = 0.45 + Math.random() * 0.55
      colors[i * 3] = color.r * fade
      colors[i * 3 + 1] = color.g * fade
      colors[i * 3 + 2] = color.b * fade
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [count])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    const points = pointsRef.current
    if (!points) return
    const dt = Math.min(delta, 0.05)
    points.rotation.y += dt * 0.022
    points.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.08
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={quality === 'low' ? 0.07 : 0.05}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

function CameraRig({ onComplete }: { onComplete: () => void }) {
  const camera = useThree((state) => state.camera)
  const elapsed = useRef(0)
  const completed = useRef(false)

  useFrame((state, delta) => {
    elapsed.current += Math.min(delta, 0.05)
    const t = elapsed.current
    const aspect = Math.max(state.size.width / Math.max(state.size.height, 1), 0.55)
    const restingZ = Math.max(11.8, 12.2 / Math.min(aspect, 1))
    const startZ = restingZ * 1.7
    const midZ = restingZ * 1.2

    let z = restingZ
    let y = 1.55
    let x = 0
    let lookY = 0.12

    if (t < 0.6) {
      const k = t / 0.6
      const e = 1 - Math.pow(1 - k, 3)
      z = THREE.MathUtils.lerp(startZ, midZ, e)
      y = THREE.MathUtils.lerp(2.9, 2.0, e)
      lookY = THREE.MathUtils.lerp(0.7, 0.35, e)
    } else if (t < 1.6) {
      const k = (t - 0.6) / 1.0
      const e = 1 - Math.pow(1 - k, 3)
      z = THREE.MathUtils.lerp(midZ, restingZ, e)
      y = THREE.MathUtils.lerp(2.0, 1.55, e)
      lookY = THREE.MathUtils.lerp(0.35, 0.12, e)
    } else {
      const settle = THREE.MathUtils.smoothstep(t, 1.6, 2.8)
      x = state.pointer.x * 0.65 * settle
      y = 1.55 + state.pointer.y * 0.32 * settle
    }

    if (t < 1.6) {
      camera.position.set(x, y, z)
    } else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, x, 0.05)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, y, 0.05)
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, z, 0.06)
    }
    camera.lookAt(0, lookY, 0)

    if (t > 2.1 && !completed.current) {
      completed.current = true
      onComplete()
    }
  })

  return null
}

function SceneContent({
  quality,
  onAnimationComplete,
}: {
  quality: DevicePerformance
  onAnimationComplete: () => void
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return
    const settle = THREE.MathUtils.smoothstep(state.clock.elapsedTime, 1.8, 3.2)
    const targetRotY = state.pointer.x * 0.16 * settle
    const targetRotX = -state.pointer.y * 0.1 * settle
    const k = Math.min(1, Math.min(delta, 0.05) * 3)
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, k)
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, k)
  })

  return (
    <>
      <CameraRig onComplete={onAnimationComplete} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[6, 9, 5]} intensity={2.2} color="#d8f3ff" />
      <directionalLight position={[-7, -3, -5]} intensity={1.5} color="#ffca7a" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={4}
          color="#e6f7ff"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer form="ring" intensity={3} color="#7dd3fc" position={[6, 2, 4]} scale={3.5} />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f59e0b"
          position={[-6, -2, -4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer form="circle" intensity={2} color="#ffffff" position={[0, -6, 2]} scale={4} />
      </Environment>

      <group ref={groupRef}>
        <CoreSculpture />
        {RINGS.map((_, i) => (
          <OrbitalRing key={i} index={i} />
        ))}
        <ParticleField quality={quality} />
        <Stars
          radius={80}
          depth={40}
          count={quality === 'high' ? 1400 : quality === 'medium' ? 800 : 400}
          factor={3}
          saturation={0}
          fade
          speed={0.4}
        />
      </group>

      <ContactShadows
        opacity={0.42}
        scale={10}
        blur={2.8}
        far={12}
        resolution={256}
        frames={1}
        position={[0, -2.4, 0]}
        color="#000000"
      />

      {quality !== 'low' && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            luminanceThreshold={0.55}
            luminanceSmoothing={0.2}
            intensity={0.75}
            radius={0.6}
            mipmapBlur
          />
          <Vignette offset={0.2} darkness={0.5} />
          <Noise opacity={0.018} />
        </EffectComposer>
      )}
    </>
  )
}

export interface HomeOrbitalSceneCanvasProps {
  className?: string
  style?: React.CSSProperties
  onLoaded?: () => void
  /** Allows the parent to suspend rendering while the scene is offscreen. */
  active?: boolean
}

export function HomeOrbitalSceneCanvas({
  className,
  style,
  onLoaded,
  active = true,
}: HomeOrbitalSceneCanvasProps) {
  const quality = useDevicePerformance()
  const tabVisible = useVisibilityChange()
  const [failed, setFailed] = useState(false)
  const readyRef = useRef(false)

  if (failed) {
    return (
      <div className={className} style={{ width: '100%', height: '100%', ...style }}>
        <FallbackOrbitalGraphic />
      </div>
    )
  }

  const dpr: number | [number, number] =
    quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : 1
  const frameloop: 'always' | 'never' = active && tabVisible ? 'always' : 'never'

  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', ...style }}
      aria-label="Interactive 3D orbital sculpture with floating technology logos"
      role="img"
    >
      <Canvas
        dpr={dpr}
        frameloop={frameloop}
        camera={{ position: [0, 2.9, 27], fov: 42, near: 0.1, far: 200 }}
        gl={{
          antialias: quality !== 'low',
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
          gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault()
              setFailed(true)
            },
            { once: true },
          )
        }}
      >
        <Suspense fallback={null}>
          <SceneContent
            quality={quality}
            onAnimationComplete={() => {
              if (!readyRef.current) {
                readyRef.current = true
                onLoaded?.()
              }
            }}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default HomeOrbitalSceneCanvas
