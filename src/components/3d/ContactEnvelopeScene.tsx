import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type Props = {
  active?: boolean
  paused?: boolean
  style?: React.CSSProperties
}

function EnvelopeModel({ paused = false }: { paused?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      target.current = { x, y }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const flapGeo = useMemo(() => {
    const flapShape = new THREE.Shape()
    flapShape.moveTo(-1.6, 0)
    flapShape.lineTo(1.6, 0)
    flapShape.lineTo(0, 0.95)
    flapShape.closePath()
    const geo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    })
    geo.translate(0, 0, -0.03)
    return geo
  }, [])

  const innerFlapGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-1.55, -0.95)
    s.lineTo(1.55, -0.95)
    s.lineTo(0, 0.05)
    s.closePath()
    return new THREE.ShapeGeometry(s)
  }, [])

  useEffect(() => {
    return () => {
      flapGeo.dispose()
      innerFlapGeo.dispose()
    }
  }, [flapGeo, innerFlapGeo])

  useFrame((state) => {
    if (!group.current) return
    pointer.current.x += (target.current.x - pointer.current.x) * 0.04
    pointer.current.y += (target.current.y - pointer.current.y) * 0.04
    const t = state.clock.elapsedTime
    const floatY = paused ? 0 : Math.sin(t * 0.9) * 0.12
    const bob = paused ? 0 : Math.sin(t * 0.6) * 0.06
    group.current.position.y = floatY
    group.current.rotation.y = 0.35 + pointer.current.x * 0.25 + (paused ? 0 : Math.sin(t * 0.35) * 0.08)
    group.current.rotation.x = -0.18 + pointer.current.y * 0.12 + bob * 0.15
  })

  const nodes: Array<{ pos: [number, number, number]; s: number }> = [
    { pos: [2.1, 1.1, 0.6], s: 0.07 },
    { pos: [-2.2, 0.6, 0.4], s: 0.06 },
    { pos: [1.9, -1.2, 0.5], s: 0.055 },
    { pos: [-1.8, -1.0, 0.7], s: 0.065 },
    { pos: [0.0, 1.8, 0.3], s: 0.05 },
  ]

  return (
    <group ref={group}>
      {/* Envelope body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.0, 0.22]} />
        <meshPhysicalMaterial color="#1a3a52" metalness={0.25} roughness={0.35} clearcoat={0.4} clearcoatRoughness={0.3} transparent opacity={0.96} />
      </mesh>

      {/* Body front face tint */}
      <mesh position={[0, 0, 0.114]}>
        <planeGeometry args={[3.16, 1.96]} />
        <meshStandardMaterial color="#1d4560" transparent opacity={0.18} />
      </mesh>

      {/* Inner pocket */}
      <mesh position={[0, -0.02, 0.116]} geometry={innerFlapGeo}>
        <meshStandardMaterial color="#15324a" transparent opacity={0.92} side={THREE.DoubleSide} />
      </mesh>

      {/* Flap */}
      <group position={[0, 1.0, 0.11]} rotation={[0.28, 0, 0]}>
        <mesh geometry={flapGeo} castShadow>
          <meshPhysicalMaterial color="#234d6b" metalness={0.2} roughness={0.32} clearcoat={0.35} clearcoatRoughness={0.3} transparent opacity={0.96} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Flap seam */}
      <mesh position={[0, 1.0, 0.125]}>
        <boxGeometry args={[3.2, 0.025, 0.01]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.35} transparent opacity={0.65} />
      </mesh>

      {/* Seal */}
      <mesh position={[0, 0.15, 0.145]}>
        <circleGeometry args={[0.18, 32]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.7} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.15, 0.14]}>
        <ringGeometry args={[0.22, 0.28, 32]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.45} />
      </mesh>

      {/* Communication nodes */}
      {nodes.map((n, i) => (
        <mesh key={i} position={n.pos}>
          <sphereGeometry args={[n.s, 16, 16]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.9} transparent opacity={0.85} />
        </mesh>
      ))}

      {/* Orbital rings */}
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[2.35, 0.012, 16, 120]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.25} transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 1.9, -0.35, 0.3]}>
        <torusGeometry args={[2.7, 0.01, 16, 120]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.2} transparent opacity={0.28} />
      </mesh>

      {/* Connection accents */}
      <mesh position={[1.9, 0.95, 0.45]} rotation={[0, 0, -0.45]}>
        <boxGeometry args={[0.45, 0.008, 0.008]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.3} transparent opacity={0.35} />
      </mesh>
      <mesh position={[-1.95, 0.45, 0.35]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.4, 0.008, 0.008]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.3} transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

export function ContactEnvelopeSceneCanvas({ active = true, paused = false, style }: Props) {
  return (
    <div style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 40 }}
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={active ? 'always' : 'demand'}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 5, 6]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-4, 2, 4]} intensity={18} color="#7dd3fc" distance={18} />
        <pointLight position={[4, -2, 3]} intensity={10} color="#8b5cf6" distance={16} />
        <spotLight position={[0, 4, 5]} intensity={8} angle={0.5} penumbra={0.8} color="#cfefff" />
        <EnvelopeModel paused={paused || !active} />
      </Canvas>
    </div>
  )
}
