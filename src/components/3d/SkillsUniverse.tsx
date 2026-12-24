'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Link } from 'react-router-dom'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  skills,
  getProjectsForSkill,
  getContributionsForSkill,
  getSkillById,
} from '../../content/data'
import { UNIVERSE_CLUSTERS, UNIVERSE_CLUSTER_SKILLS } from '../../utils/skillCategories'
import { TechnologyIcon } from '../ui/TechnologyIcon'
import {
  useDevicePerformance,
  useVisibilityChange,
  type DevicePerformance,
} from '../../hooks/useWebGL'
import { useTechLogos } from '../../hooks/useTechLogos'
import { loadSvgTexture } from '../../utils/svgTextures'

type TimeRef = { current: number }

const CLUSTER_ORBIT_RADIUS = 5.45
const NODE_LOGO_SCALE = 0.56
const HALO_BASE_SCALE = 0.74
const ALL_SKILL_IDS = skills.map((skill) => skill.id)
const PROJECT_IDS = [
  'exohabitai',
  'iot-guardian',
  'nirva',
  'opentv-hub',
  'vaanix',
  'corpus-insight-hub',
  'lane-detection-system',
  'ai-disease-outbreak',
] as const

function useProjectLogos() {
  const [textures, setTextures] = useState<Record<string, THREE.Texture>>({})
  useEffect(() => {
    let cancelled = false
    Promise.all(
      PROJECT_IDS.map(async (id) => [id, await loadSvgTexture(`/icons/projects/${id}.svg`, 128)] as const),
    ).then((entries) => {
      if (cancelled) return
      const next: Record<string, THREE.Texture> = {}
      for (const [id, tex] of entries) {
        if (tex) next[id] = tex
      }
      setTextures(next)
    })
    return () => {
      cancelled = true
    }
  }, [])
  return textures
}

interface SkillPlacement {
  id: string
  offset: THREE.Vector3
}

interface ClusterLayout {
  category: (typeof UNIVERSE_CLUSTERS)[number]
  index: number
  center: THREE.Vector3
  skillIds: string[]
  localRadius: number
  placements: SkillPlacement[]
  labelPosition: [number, number, number]
}

// Hand-tuned vertical offsets keep the eight clusters evenly distributed on
// screen from the elevated desktop camera angle (left: practices / android /
// security, right: frontend / backend / databases, centre: languages / ai-ml).
const CLUSTER_VERTICAL_OFFSETS = [0.35, 0.2, 0.45, -0.35, 0.15, -0.75, 0.35, 0.45]

function buildClusterLayout(compact: boolean): ClusterLayout[] {
  return UNIVERSE_CLUSTERS.map((category, index) => {
    const angle = (index / UNIVERSE_CLUSTERS.length) * Math.PI * 2 - Math.PI / 2
    let center: THREE.Vector3
    if (compact) {
      // Two columns x four rows in a gently staggered XY plane. This lets the
      // logos and category labels render large enough to read and tap on phones.
      const col = index % 2
      const row = Math.floor(index / 2)
      center = new THREE.Vector3(
        col === 0 ? -2.2 : 2.2,
        (1.5 - row) * 3.0,
        col === 0 ? 0.55 : -0.55,
      )
    } else {
      center = new THREE.Vector3(
        Math.cos(angle) * CLUSTER_ORBIT_RADIUS,
        (CLUSTER_VERTICAL_OFFSETS[index] ?? 0) + Math.sin(index * 1.7) * 0.05,
        Math.sin(angle) * CLUSTER_ORBIT_RADIUS,
      )
    }

    const skillIds = UNIVERSE_CLUSTER_SKILLS[category.id] || []
    const localRadius = Math.max(0.58, (skillIds.length * 0.62) / (Math.PI * 2))
    const placements: SkillPlacement[] = skillIds.map((id, i) => {
      const a = (i / Math.max(skillIds.length, 1)) * Math.PI * 2 + index * 0.7
      return {
        id,
        offset: compact
          ? new THREE.Vector3(
              Math.cos(a) * localRadius,
              Math.sin(a) * localRadius,
              Math.sin(i * 1.3 + index) * 0.08,
            )
          : new THREE.Vector3(
              Math.cos(a) * localRadius,
              Math.sin(i * 1.3 + index) * 0.08,
              Math.sin(a) * localRadius,
            ),
      }
    })

    const labelPosition: [number, number, number] = compact
      ? [0, -(localRadius + 0.52), 0]
      : index === 3
        ? [0, -(localRadius + 0.42), 0]
        : [0, 1.32, 0]

    return { category, index, center, skillIds, localRadius, placements, labelPosition }
  })
}

const DESKTOP_CLUSTER_LAYOUT = buildClusterLayout(false)
const COMPACT_CLUSTER_LAYOUT = buildClusterLayout(true)

function buildSkillPositions(layout: ClusterLayout[]): Record<string, THREE.Vector3> {
  const map: Record<string, THREE.Vector3> = {}
  for (const cluster of layout) {
    for (const p of cluster.placements) {
      map[p.id] = cluster.center.clone().add(p.offset)
    }
  }
  return map
}

const DESKTOP_SKILL_POSITIONS = buildSkillPositions(DESKTOP_CLUSTER_LAYOUT)
const COMPACT_SKILL_POSITIONS = buildSkillPositions(COMPACT_CLUSTER_LAYOUT)

interface LabelSprite {
  texture: THREE.CanvasTexture
  aspect: number
}

function makeLabelSprite(
  text: string,
  color: string,
  fontSize: number = 84,
  weight: number = 600,
): LabelSprite {
  const paddingX = 40
  const canvasHeight = 128
  const font = `${weight} ${fontSize}px Inter, system-ui, -apple-system, sans-serif`
  const measureCanvas = document.createElement('canvas')
  const measureCtx = measureCanvas.getContext('2d')
  let textWidth = text.length * fontSize * 0.58
  if (measureCtx) {
    measureCtx.font = font
    textWidth = measureCtx.measureText(text).width
  }
  const canvasWidth = Math.min(1536, Math.max(160, Math.ceil(textWidth + paddingX * 2)))
  const canvas = document.createElement('canvas')
  canvas.width = canvasWidth
  canvas.height = canvasHeight
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)'
    ctx.shadowBlur = 14
    ctx.fillStyle = color
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2 + 4, canvasWidth - paddingX)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  texture.needsUpdate = true
  return { texture, aspect: canvasWidth / canvasHeight }
}

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.55)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function ClusterLabel({
  text,
  color,
  position,
}: {
  text: string
  color: string
  position: [number, number, number]
}) {
  const label = useMemo(() => makeLabelSprite(text, color, 84, 600), [text, color])
  const height = 0.52
  return (
    <sprite position={position} scale={[height * label.aspect, height, 1]} renderOrder={6}>
      <spriteMaterial
        map={label.texture}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        opacity={0.95}
      />
    </sprite>
  )
}

interface SkillNodeProps {
  skillId: string
  name: string
  position: THREE.Vector3
  color: string
  texture?: THREE.Texture
  glowTexture: THREE.Texture
  isSelected: boolean
  dimmed: boolean
  timeRef: TimeRef
  paused: boolean
  phase: number
  onSelect: (id: string) => void
}

function HoverLabel({ text, color, y }: { text: string; color: string; y: number }) {
  const label = useMemo(() => makeLabelSprite(text, '#f8fafc', 66, 600), [text])
  useEffect(() => () => label.texture.dispose(), [label])
  return (
    <sprite position={[0, y, 0.1]} scale={[0.3 * label.aspect, 0.3, 1]} renderOrder={9}>
      <spriteMaterial
        map={label.texture}
        color={color}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </sprite>
  )
}

function SkillNode({
  skillId,
  name,
  position,
  color,
  texture,
  glowTexture,
  isSelected,
  dimmed,
  timeRef,
  paused,
  phase,
  onSelect,
}: SkillNodeProps) {
  const groupRef = useRef<THREE.Group>(null)
  const haloRef = useRef<THREE.Sprite>(null)
  const haloMaterialRef = useRef<THREE.SpriteMaterial>(null)
  const logoMaterialRef = useRef<THREE.SpriteMaterial>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    const dt = Math.min(delta, 0.05)
    const t = timeRef.current
    const pulse = paused ? 1 : 1 + Math.sin(t * 1.9 + phase) * 0.04
    const active = isSelected ? 1.24 : hovered ? 1.12 : dimmed ? 0.74 : 1
    const target = active * pulse
    const k = Math.min(1, dt * 9)
    group.scale.x += (target - group.scale.x) * k
    group.scale.y += (target - group.scale.y) * k
    group.scale.z += (target - group.scale.z) * k
    group.position.y = position.y + (paused ? 0 : Math.sin(t * 0.85 + phase) * 0.045)

    const halo = haloRef.current
    if (halo) {
      const haloScale =
        isSelected ? 1.55 : hovered ? 1.28 : 1
      const haloPulse = paused ? 1 : 1 + Math.sin(t * 2.1 + phase) * 0.07
      const hs = target === 0 ? 1 : haloScale * haloPulse
      halo.scale.x += (HALO_BASE_SCALE * hs - halo.scale.x) * k
      halo.scale.y += (HALO_BASE_SCALE * hs - halo.scale.y) * k
      if (haloMaterialRef.current) {
        const targetOpacity = dimmed ? 0.05 : isSelected ? 0.58 : hovered ? 0.44 : 0.2
        haloMaterialRef.current.opacity += (targetOpacity - haloMaterialRef.current.opacity) * k
      }
    }
    if (logoMaterialRef.current) {
      const targetOpacity = dimmed ? 0.14 : 1
      logoMaterialRef.current.opacity += (targetOpacity - logoMaterialRef.current.opacity) * k
    }
  })

  return (
    <group
      ref={groupRef}
      position={[position.x, position.y, position.z]}
      userData={{ skillId, name }}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(skillId)
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        setHovered(false)
      }}
    >
      <sprite ref={haloRef} scale={[HALO_BASE_SCALE, HALO_BASE_SCALE, 1]} position={[0, 0, -0.02]}>
        <spriteMaterial
          ref={haloMaterialRef}
          map={glowTexture}
          color={color}
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {texture ? (
        <sprite scale={[NODE_LOGO_SCALE, NODE_LOGO_SCALE, 1]}>
          <spriteMaterial
            ref={logoMaterialRef}
            map={texture}
            transparent
            opacity={dimmed ? 0.22 : 1}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ) : (
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={dimmed ? 0.25 : 0.9}
            toneMapped={false}
          />
        </mesh>
      )}

      {(hovered || isSelected) && !dimmed && (
        <HoverLabel text={name} color={color} y={0.62} />
      )}

      {/* Invisible hit area sized for pointer and touch input */}
      <mesh>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

interface CategoryClusterProps {
  cluster: ClusterLayout
  compact: boolean
  textures: Record<string, THREE.Texture>
  glowTexture: THREE.Texture
  selectedSkillId: string | null
  matchedSkillIds: Set<string>
  hasActiveFilter: boolean
  timeRef: TimeRef
  paused: boolean
  onSelectSkill: (id: string) => void
}

function CategoryCluster({
  cluster,
  compact,
  textures,
  glowTexture,
  selectedSkillId,
  matchedSkillIds,
  hasActiveFilter,
  timeRef,
  paused,
  onSelectSkill,
}: CategoryClusterProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { category, center, index, localRadius, placements } = cluster
  const anyMatch = cluster.skillIds.some((id) => matchedSkillIds.has(id))
  const selectionElsewhere = Boolean(selectedSkillId) && !cluster.skillIds.includes(selectedSkillId || '')
  const clusterDimmed = (hasActiveFilter && !anyMatch) || selectionElsewhere

  useFrame(() => {
    const group = groupRef.current
    if (!group) return
    const t = timeRef.current
    group.position.y = center.y + (paused ? 0 : Math.sin(t * 0.52 + index * 1.2) * 0.07)
  })

  return (
    <group ref={groupRef} position={[center.x, center.y, center.z]}>
      <mesh rotation={compact ? [0, 0, 0] : [Math.PI / 2, 0, 0]}>
        <torusGeometry args={[localRadius, 0.012, 8, 96]} />
        <meshBasicMaterial
          color={category.color}
          transparent
          opacity={clusterDimmed ? 0.07 : 0.24}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {!(selectedSkillId && cluster.skillIds.includes(selectedSkillId)) && (
        <ClusterLabel
          text={category.shortLabel}
          color={clusterDimmed ? '#475569' : category.color}
          position={cluster.labelPosition}
        />
      )}

      {placements.map((placement, i) => {
        const skill = getSkillById(placement.id)
        if (!skill) return null
        const texture = textures[placement.id]
        const isSelected = selectedSkillId === placement.id
        const dimmedBySelection = Boolean(selectedSkillId) && !isSelected
        const dimmed = clusterDimmed || (hasActiveFilter && !matchedSkillIds.has(placement.id)) || dimmedBySelection
        return (
          <SkillNode
            key={placement.id}
            skillId={placement.id}
            name={skill.name}
            position={placement.offset}
            color={category.color}
            texture={texture}
            glowTexture={glowTexture}
            isSelected={isSelected}
            dimmed={dimmed}
            timeRef={timeRef}
            paused={paused}
            phase={i * 0.8 + index}
            onSelect={onSelectSkill}
          />
        )
      })}
    </group>
  )
}

interface ProjectNodeProps {
  project: { id: string; name: string; cardTitle?: string; slug: string }
  position: THREE.Vector3
  color: string
  logoTexture?: THREE.Texture | null
  timeRef: TimeRef
  paused: boolean
  onSelectProject: (slug: string) => void
}

function ProjectNode({
  project,
  position,
  color,
  logoTexture,
  timeRef,
  paused,
  onSelectProject,
}: ProjectNodeProps) {
  const nodeRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const title = project.cardTitle || project.name
  const shortTitle = title.length > 26 ? `${title.slice(0, 25)}…` : title

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useFrame((_, delta) => {
    const node = nodeRef.current
    if (!node) return
    const dt = Math.min(delta, 0.05)
    const t = timeRef.current
    const pulse = paused ? 1 : 1 + Math.sin(t * 2.6 + position.x) * 0.06
    const target = (hovered ? 1.32 : 1) * pulse
    const k = Math.min(1, dt * 10)
    node.scale.x += (target - node.scale.x) * k
    node.scale.y += (target - node.scale.y) * k
    node.scale.z += (target - node.scale.z) * k
  })

  return (
    <group
      ref={nodeRef}
      position={position}
      onClick={(event) => {
        event.stopPropagation()
        onSelectProject(project.slug)
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        setHovered(false)
      }}
    >
      {logoTexture ? (
        <sprite scale={[0.62, 0.62, 1]} renderOrder={8}>
          <spriteMaterial map={logoTexture} transparent depthWrite={false} depthTest={false} toneMapped={false} />
        </sprite>
      ) : (
        <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <boxGeometry args={[0.28, 0.28, 0.28]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={hovered ? 1.2 : 0.7} metalness={0.55} roughness={0.24} envMapIntensity={1.4} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={[0.34, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {hovered && <HoverLabel text={shortTitle} color="#bae6fd" y={0.78} />}
    </group>
  )
}

function ContributionNode({
  contribution,
  position,
  index,
  timeRef,
  paused,
}: {
  contribution: { id: string; title: string }
  position: THREE.Vector3
  index: number
  timeRef: TimeRef
  paused: boolean
}) {
  const nodeRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const shortTitle = contribution.title.length > 28 ? `${contribution.title.slice(0, 27)}…` : contribution.title
  const chip = useMemo(() => makeLabelSprite(`C${index}`, '#fde68a', 76, 700), [index])
  useEffect(() => () => chip.texture.dispose(), [chip])

  useFrame(() => {
    const node = nodeRef.current
    if (!node) return
    const t = timeRef.current
    node.rotation.y = paused ? 0 : t * 0.5
    const pulse = paused ? 1 : 1 + Math.sin(t * 2.2 + position.z) * 0.08
    node.scale.setScalar(pulse)
  })

  return (
    <group
      position={position}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        setHovered(false)
      }}
    >
      <mesh ref={nodeRef}>
        <octahedronGeometry args={[0.15, 0]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={hovered ? 1.2 : 0.75}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.28, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <sprite position={[0, 0.34, 0]} scale={[0.24 * chip.aspect, 0.24, 1]} renderOrder={7}>
        <spriteMaterial
          map={chip.texture}
          transparent
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
      {hovered && <HoverLabel text={shortTitle} color="#fde68a" y={0.7} />}
    </group>
  )
}

function ConnectionLine({
  start,
  end,
  color,
  variant,
  timeRef,
  paused,
}: {
  start: THREE.Vector3
  end: THREE.Vector3
  color: string
  variant: 'project' | 'contribution'
  timeRef: TimeRef
  paused: boolean
}) {
  const phaseRef = useRef(0)
  const pulseRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)

  const curve = useMemo(() => {
    const mid = start.clone().lerp(end, 0.5)
    mid.y += 0.32
    return new THREE.QuadraticBezierCurve3(start.clone(), mid, end.clone())
  }, [start, end])

  const geometry = useMemo(
    () => new THREE.TubeGeometry(curve, 32, variant === 'project' ? 0.015 : 0.011, 6, false),
    [curve, variant],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!paused) phaseRef.current = (phaseRef.current + dt * (variant === 'project' ? 0.36 : 0.24)) % 1
    if (pulseRef.current) {
      const point = curve.getPoint(phaseRef.current)
      pulseRef.current.position.set(point.x, point.y, point.z)
    }
    if (materialRef.current) {
      const pulse = paused ? 1 : 0.82 + Math.sin(timeRef.current * 2.4) * 0.18
      materialRef.current.opacity = (variant === 'project' ? 0.55 : 0.4) * pulse
    }
  })

  return (
    <>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          ref={materialRef}
          color={color}
          transparent
          opacity={variant === 'project' ? 0.55 : 0.4}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[variant === 'project' ? 0.055 : 0.042, 8, 8]} />
        <meshBasicMaterial color={variant === 'project' ? color : '#f59e0b'} toneMapped={false} />
      </mesh>
    </>
  )
}

function CentralHub({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group || paused) return
    group.rotation.y += Math.min(delta, 0.05) * 0.28
  })

  return (
    <group>
      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[0.6, 1]} />
          <meshStandardMaterial
            color="#0c2236"
            metalness={0.95}
            roughness={0.18}
            envMapIntensity={1.9}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.02, 10, 96]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.62} toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2.6, 0.5, 0]}>
          <torusGeometry args={[0.8, 0.014, 10, 96]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      <pointLight color="#7dd3fc" intensity={20} distance={9} decay={2} />
      <pointLight color="#f59e0b" intensity={8} distance={6} decay={2} position={[0.4, -0.4, 0.4]} />
    </group>
  )
}

interface SceneProps {
  selectedSkillId: string | null
  matchedSkillIds: Set<string>
  hasActiveFilter: boolean
  paused: boolean
  resetSignal: number
  quality: DevicePerformance
  timeRef: TimeRef
  onSelectSkill: (id: string) => void
  onSelectProject: (slug: string) => void
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}

function UniverseScene({
  selectedSkillId,
  matchedSkillIds,
  hasActiveFilter,
  paused,
  resetSignal,
  quality,
  timeRef,
  onSelectSkill,
  onSelectProject,
  controlsRef,
}: SceneProps) {
  const textures = useTechLogos(ALL_SKILL_IDS, 128)
  const projectLogos = useProjectLogos()
  const glowTexture = useMemo(() => makeGlowTexture(), [])
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const worldRef = useRef<THREE.Group>(null)

  const compact = size.width < 820 || size.width / Math.max(size.height, 1) < 1.15
  const layout = compact ? COMPACT_CLUSTER_LAYOUT : DESKTOP_CLUSTER_LAYOUT
  const skillPositions = compact ? COMPACT_SKILL_POSITIONS : DESKTOP_SKILL_POSITIONS

  useEffect(() => () => glowTexture.dispose(), [glowTexture])

  // When the details panel is open on desktop, glide the universe slightly
  // left so the selected technology and its connections are never hidden
  // underneath the panel.
  useFrame((_, delta) => {
    if (!paused) timeRef.current += Math.min(delta, 0.05)
    const world = worldRef.current
    if (!world) return
    const targetX = selectedSkillId && !compact ? -1.95 : 0
    world.position.x += (targetX - world.position.x) * Math.min(1, delta * 5)
  })

  // Responsive framing: desktop fits the ring field by width; compact phones
  // fit the two-column grid by height. Reset re-applies the same framing.
  useEffect(() => {
    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.5)
    if (compact) {
      const dist = 14.2 / 0.8284
      camera.position.set(0, 1.1, dist)
      camera.lookAt(0, -0.05, 0)
      const controls = controlsRef.current
      if (controls) {
        controls.target.set(0, -0.05, 0)
        controls.update()
      }
    } else {
      const dist = THREE.MathUtils.clamp(21.0 / (0.8284 * aspect), 10.4, 38)
      const position = new THREE.Vector3(0, 0.34, 1).normalize().multiplyScalar(dist)
      camera.position.copy(position)
      camera.lookAt(0, -0.15, 0)
      const controls = controlsRef.current
      if (controls) {
        controls.target.set(0, -0.15, 0)
        controls.update()
      }
    }
  }, [camera, size.width, size.height, resetSignal, controlsRef, compact])

  const selectedSkill = selectedSkillId ? getSkillById(selectedSkillId) : undefined
  const selectedPosition = selectedSkillId ? skillPositions[selectedSkillId] : undefined
  const relatedProjects = useMemo(
    () => (selectedSkillId ? getProjectsForSkill(selectedSkillId) : []),
    [selectedSkillId],
  )
  const relatedContributions = useMemo(
    () => (selectedSkillId ? getContributionsForSkill(selectedSkillId).slice(0, 5) : []),
    [selectedSkillId],
  )
  const selectedColor = selectedSkill
    ? layout.find((clone) => clone.skillIds.includes(selectedSkill.id))?.category.color ||
      '#7dd3fc'
    : '#7dd3fc'

  const projectPositions = useMemo(() => {
    if (!selectedPosition) return []
    const count = relatedProjects.length
    // Fan connected projects inward toward the centre of the universe (toward
    // the camera-facing middle) so they stay inside the view for every cluster,
    // alternating radius to keep neighbouring nodes and labels apart.
    const spread = Math.min(compact ? 2.35 : 2.5, Math.max(0.5, (count - 1) * (compact ? 0.4 : 0.34)))
    const inward = compact
      ? Math.atan2(-selectedPosition.y, -selectedPosition.x)
      : Math.atan2(-selectedPosition.z, -selectedPosition.x)
    const baseR = compact ? 1.42 : 1.95
    const stagger = compact ? 0.46 : 0.58
    return relatedProjects.map((_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1)
      const angle = inward + (t - 0.5) * spread
      const r = baseR + (i % 2 === 0 ? 0 : stagger)
      if (compact) {
        return new THREE.Vector3(
          selectedPosition.x + Math.cos(angle) * r,
          selectedPosition.y + Math.sin(angle) * r,
          selectedPosition.z + 0.35 + (i % 2) * 0.14,
        )
      }
      return new THREE.Vector3(
        selectedPosition.x + Math.cos(angle) * r,
        selectedPosition.y + (i % 2 === 0 ? 0.2 : -0.34),
        selectedPosition.z + Math.sin(angle) * r,
      )
    })
  }, [relatedProjects, selectedPosition, compact])

  const contributionPositions = useMemo(() => {
    if (!selectedPosition) return []
    const count = relatedContributions.length
    const spread = Math.min(compact ? 2.1 : 2.35, Math.max(0.5, (count - 1) * (compact ? 0.52 : 0.46)))
    const inward = compact
      ? Math.atan2(-selectedPosition.y, -selectedPosition.x)
      : Math.atan2(-selectedPosition.z, -selectedPosition.x)
    const baseR = compact ? 2.5 : 3.2
    const stagger = compact ? 0.38 : 0.42
    return relatedContributions.map((_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1)
      const angle = inward + (t - 0.5) * spread + 0.16
      const r = baseR + (i % 2 === 0 ? 0 : stagger)
      if (compact) {
        return new THREE.Vector3(
          selectedPosition.x + Math.cos(angle) * r,
          selectedPosition.y + Math.sin(angle) * r,
          selectedPosition.z + 0.55,
        )
      }
      return new THREE.Vector3(
        selectedPosition.x + Math.cos(angle) * r,
        selectedPosition.y - 0.72 + (i % 2 === 0 ? 0.12 : -0.34),
        selectedPosition.z + Math.sin(angle) * r,
      )
    })
  }, [relatedContributions, selectedPosition, compact])

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 9, 5]} intensity={1.5} color="#e0f2fe" />
      <directionalLight position={[-7, -4, -5]} intensity={1.1} color="#fcd9a0" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#e6f7ff"
          position={[0, 8, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
        />
        <Lightformer form="ring" intensity={2.2} color="#7dd3fc" position={[7, 3, 5]} scale={4} />
        <Lightformer form="ring" intensity={1.8} color="#f59e0b" position={[-7, -2, -5]} scale={4} />
      </Environment>

      <Stars
        radius={60}
        depth={35}
        count={quality === 'high' ? 900 : quality === 'medium' ? 500 : 250}
        factor={2.6}
        saturation={0}
        fade
        speed={0.3}
      />

      <group ref={worldRef}>
        <CentralHub paused={paused} />

        {layout.map((cluster) => (
          <CategoryCluster
            key={cluster.category.id}
            cluster={cluster}
            compact={compact}
            textures={textures}
            glowTexture={glowTexture}
            selectedSkillId={selectedSkillId}
            matchedSkillIds={matchedSkillIds}
            hasActiveFilter={hasActiveFilter}
            timeRef={timeRef}
            paused={paused}
            onSelectSkill={onSelectSkill}
          />
        ))}

        {selectedSkillId &&
          selectedPosition &&
          relatedProjects.map((project, i) => (
            <ConnectionLine
              key={`project-line-${project.id}`}
              start={selectedPosition}
              end={projectPositions[i]}
              color={selectedColor}
              variant="project"
              timeRef={timeRef}
              paused={paused}
            />
          ))}

        {selectedSkillId &&
          selectedPosition &&
          relatedContributions.map((contribution, i) => (
            <ConnectionLine
              key={`contribution-line-${contribution.id}`}
              start={selectedPosition}
              end={contributionPositions[i]}
              color="#f59e0b"
              variant="contribution"
              timeRef={timeRef}
              paused={paused}
            />
          ))}

        {selectedSkillId &&
          relatedProjects.map((project, i) => (
            <ProjectNode
              key={`project-${project.id}`}
              project={project}
              position={projectPositions[i]}
              color={selectedColor}
              logoTexture={projectLogos[project.id]}
              timeRef={timeRef}
              paused={paused}
              onSelectProject={onSelectProject}
            />
          ))}

        {selectedSkillId &&
          relatedContributions.map((contribution, i) => (
            <ContributionNode
              key={`contribution-${contribution.id}`}
              contribution={contribution}
              position={contributionPositions[i]}
              index={i + 1}
              timeRef={timeRef}
              paused={paused}
            />
          ))}
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan
        enableZoom
        enableRotate
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.65}
        zoomSpeed={0.8}
        panSpeed={0.6}
        minDistance={compact ? 6 : 5}
        maxDistance={compact ? 30 : 42}
        minPolarAngle={0.18}
        maxPolarAngle={Math.PI / 2.02}
        target={[0, 0, 0]}
      />

      {quality !== 'low' && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            luminanceThreshold={0.58}
            luminanceSmoothing={0.22}
            intensity={0.36}
            radius={0.5}
            mipmapBlur
          />
          <Vignette offset={0.22} darkness={0.48} />
        </EffectComposer>
      )}
    </>
  )
}

function SceneNotifier({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.()
  }, [onReady])
  return null
}

export interface SkillsUniverseCanvasProps {
  className?: string
  style?: React.CSSProperties
  selectedSkillId: string | null
  onSelectSkill: (skillId: string | null) => void
  onSelectProject: (slug: string) => void
  onRequestGrid?: () => void
  searchQuery: string
  categoryFilter: string
  paused: boolean
  resetSignal: number
  inView: boolean
  onReady?: () => void
}

export function SkillsUniverseCanvas({
  className,
  style,
  selectedSkillId,
  onSelectSkill,
  onSelectProject,
  onRequestGrid,
  searchQuery,
  categoryFilter,
  paused,
  resetSignal,
  inView,
  onReady,
}: SkillsUniverseCanvasProps) {
  const quality = useDevicePerformance()
  const tabVisible = useVisibilityChange()
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const timeRef = useRef(0)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const matchedSkillIds = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const category = categoryFilter === 'all' ? null : categoryFilter
    const categorySkillIds = category
      ? new Set(
          UNIVERSE_CLUSTERS.find((item) => item.id === category)?.skillIds ||
            // data-viz skills live in other clusters
            (category === 'data-viz' ? ['three-js', 'matplotlib', 'audio-signal-analysis'] : []),
        )
      : null
    const set = new Set<string>()
    for (const skill of skills) {
      if (categorySkillIds && !categorySkillIds.has(skill.id)) continue
      if (query) {
        const text = `${skill.name} ${skill.description || skill.summary || ''}`.toLowerCase()
        if (!text.includes(query)) continue
      }
      set.add(skill.id)
    }
    return set
  }, [searchQuery, categoryFilter])

  const hasActiveFilter = searchQuery.trim().length > 0 || categoryFilter !== 'all'
  const selectedSkill = selectedSkillId ? getSkillById(selectedSkillId) : undefined
  const relatedProjects = selectedSkillId ? getProjectsForSkill(selectedSkillId) : []
  const relatedContributions = selectedSkillId
    ? getContributionsForSkill(selectedSkillId).slice(0, 5)
    : []

  if (failed) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          padding: 32,
          textAlign: 'center',
          color: 'var(--muted)',
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          ...style,
        }}
      >
        <span>The 3D view stopped responding on this device.</span>
        {onRequestGrid && (
          <button
            type="button"
            onClick={onRequestGrid}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid rgba(125,211,252,0.5)',
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Switch to grid view
          </button>
        )}
      </div>
    )
  }

  const dpr: number | [number, number] =
    quality === 'high' ? [1, 1.75] : quality === 'medium' ? [1, 1.35] : 1
  const frameloop: 'always' | 'never' = inView && tabVisible ? 'always' : 'never'

  const handleSelectSkill = (id: string) => {
    onSelectSkill(selectedSkillId === id ? null : id)
  }

  return (
    <div
      className={`skills-universe-root ${className || ''}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 50% 40%, rgba(125,211,252,0.10), transparent 55%), radial-gradient(ellipse at 78% 78%, rgba(245,158,11,0.07), transparent 48%), #080d14',
        ...style,
      }}
    >
      <Canvas
        dpr={dpr}
        frameloop={frameloop}
        camera={{ position: [0, 6.6, 12.6], fov: 45, near: 0.1, far: 160 }}
        gl={{
          antialias: quality !== 'low',
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault()
              setFailed(true)
            },
            { once: true },
          )
        }}
        style={{ position: 'absolute', inset: 0, touchAction: 'none' }}
      >
        <Suspense fallback={null}>
          <UniverseScene
            selectedSkillId={selectedSkillId}
            matchedSkillIds={matchedSkillIds}
            hasActiveFilter={hasActiveFilter}
            paused={paused}
            resetSignal={resetSignal}
            quality={quality}
            timeRef={timeRef}
            onSelectSkill={handleSelectSkill}
            onSelectProject={onSelectProject}
            controlsRef={controlsRef}
          />
          <SceneNotifier
            onReady={() => {
              setReady(true)
              onReady?.()
            }}
          />
        </Suspense>
      </Canvas>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(8,13,20,0.72)',
          color: 'var(--muted)',
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          letterSpacing: '.12em',
          textTransform: 'uppercase',
          opacity: ready ? 0 : 1,
          transition: 'opacity .35s ease',
          pointerEvents: 'none',
        }}
      >
        Loading 3D universe...
      </div>

      <div className="skills-universe-hint" aria-hidden="true">
        Drag to rotate &middot; Scroll to zoom &middot; Click a logo
      </div>

      {hasActiveFilter && matchedSkillIds.size === 0 && (
        <div className="skills-universe-empty" role="status">
          No technologies match this filter. Try a different search or category.
        </div>
      )}

      {selectedSkill ? (
        <aside
          className="skills-info-panel"
          aria-label={`${selectedSkill.name} details`}
          aria-live="polite"
        >
          <div className="skills-info-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <TechnologyIcon skillId={selectedSkill.id} size={40} label={selectedSkill.name} />
              <div>
                <div className="skills-info-eyebrow">Selected technology</div>
                <h3>{selectedSkill.name}</h3>
              </div>
            </div>
            <button
              type="button"
              className="skills-info-close"
              aria-label="Close skill details"
              onClick={() => onSelectSkill(null)}
            >
              &times;
            </button>
          </div>
          <p className="skills-info-desc">
            {selectedSkill.description || selectedSkill.summary || 'Used across projects and contributions.'}
          </p>
          <div className="skills-info-section">
            <h4>Related projects</h4>
            {relatedProjects.length > 0 ? (
              <ol className="skills-info-list">
                {relatedProjects.map((project, i) => (
                  <li key={project.id}>
                    <Link to={`/projects/${project.slug}`} className="skills-info-link">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <span className="skills-info-index">{i + 1}</span>
                        <span>{project.cardTitle || project.name}</span>
                      </span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="skills-info-muted">No projects linked to this technology yet.</p>
            )}
          </div>
          {relatedContributions.length > 0 && (
            <div className="skills-info-section">
              <h4 className="amber">Open-source contributions</h4>
              <ol className="skills-info-contribs">
                {relatedContributions.map((contribution, i) => (
                  <li key={contribution.id}>
                    <span className="skills-info-index amber">C{i + 1}</span>
                    <span>{contribution.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      ) : (
        <div className="skills-universe-empty" role="status">
          Click or tap a glowing technology logo to highlight its projects and contributions.
        </div>
      )}

      <style>{`
        .skills-universe-hint {
          position: absolute;
          left: 16px;
          bottom: 14px;
          padding: 6px 10px;
          border-radius: 8px;
          background: rgba(8, 13, 20, 0.62);
          border: 1px solid rgba(148, 163, 184, 0.16);
          color: #94a3b8;
          font-family: var(--font-mono);
          font-size: 10.5px;
          letter-spacing: .06em;
          pointer-events: none;
          z-index: 4;
        }
        .skills-universe-empty {
          position: absolute;
          left: 50%;
          top: 14px;
          transform: translateX(-50%);
          max-width: min(480px, calc(100% - 28px));
          padding: 8px 14px;
          border-radius: 11px;
          background: rgba(8, 13, 20, 0.72);
          border: 1px solid rgba(125, 211, 252, 0.18);
          color: #cbd5e1;
          font-size: 12.5px;
          line-height: 1.55;
          text-align: center;
          z-index: 5;
          pointer-events: none;
        }
        .skills-info-panel {
          position: absolute;
          top: 14px;
          right: 14px;
          width: min(320px, calc(100% - 28px));
          max-height: calc(100% - 28px);
          overflow-y: auto;
          padding: 18px;
          border-radius: 16px;
          background: rgba(8, 13, 20, 0.88);
          border: 1px solid rgba(125, 211, 252, 0.26);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42);
          backdrop-filter: blur(16px);
          color: #f8fafc;
          z-index: 8;
        }
        .skills-info-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 12px;
        }
        .skills-info-eyebrow {
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: #7dd3fc;
          margin-bottom: 4px;
        }
        .skills-info-head h3 {
          margin: 0;
          font-family: var(--font-display);
          font-size: 20px;
          line-height: 1.15;
          color: #f8fafc;
        }
        .skills-info-close {
          width: 30px;
          height: 30px;
          flex: 0 0 30px;
          border-radius: 9px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          color: #cbd5e1;
          font-size: 18px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: border-color .2s ease, color .2s ease, background .2s ease;
        }
        .skills-info-close:hover {
          color: #7dd3fc;
          border-color: rgba(125, 211, 252, 0.55);
          background: rgba(125, 211, 252, 0.12);
        }
        .skills-info-desc {
          margin: 0 0 14px;
          color: #cbd5e1;
          font-size: 13.5px;
          line-height: 1.65;
        }
        .skills-info-section {
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid rgba(148, 163, 184, 0.16);
        }
        .skills-info-section h4 {
          margin: 0 0 8px;
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: #7dd3fc;
        }
        .skills-info-section h4.amber { color: #fbbf24; }
        .skills-info-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .skills-info-index {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 6px;
          background: rgba(125, 211, 252, 0.14);
          border: 1px solid rgba(125, 211, 252, 0.32);
          color: #bae6fd;
          font-family: var(--font-mono);
          font-size: 10.5px;
          font-weight: 600;
          line-height: 1;
        }
        .skills-info-index.amber {
          background: rgba(245, 158, 11, 0.14);
          border-color: rgba(245, 158, 11, 0.36);
          color: #fde68a;
          width: 24px;
        }
        .skills-info-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px;
          border-radius: 9px;
          background: rgba(125, 211, 252, 0.08);
          border: 1px solid rgba(125, 211, 252, 0.18);
          color: #f8fafc;
          font-size: 12.5px;
          text-decoration: none;
          transition: background .2s ease, border-color .2s ease;
        }
        .skills-info-link:hover {
          background: rgba(125, 211, 252, 0.16);
          border-color: rgba(125, 211, 252, 0.5);
        }
        .skills-info-contribs {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .skills-info-contribs li {
          padding: 6px 9px;
          border-radius: 8px;
          background: rgba(245, 158, 11, 0.07);
          color: #d6deea;
          font-size: 12px;
          line-height: 1.5;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .skills-info-muted {
          margin: 0;
          color: #94a3b8;
          font-size: 12.5px;
        }
        @media (max-width: 720px) {
          .skills-universe-hint { display: none; }
          .skills-universe-empty {
            top: 10px;
            padding: 6px 10px;
            font-size: 11px;
            line-height: 1.45;
            border-radius: 9px;
          }
          .skills-info-panel {
            top: auto;
            right: 10px;
            left: 10px;
            bottom: 10px;
            width: auto;
            max-height: 54%;
            padding: 14px;
          }
        }
      `}</style>
    </div>
  )
}

export default SkillsUniverseCanvas
