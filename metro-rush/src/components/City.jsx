import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED } from './config.js'

const COLORS = ['#e76f51', '#f4a261', '#2a9d8f', '#e9c46a', '#8d99ae', '#b56576']
const SPACING = 6
const PER_SIDE = 16

export default function City() {
  const refs = useRef([])

  const buildings = useMemo(
    () =>
      [-1, 1].flatMap((side) =>
        Array.from({ length: PER_SIDE }, (_, i) => ({
          x: side * 10,
          z: 10 - i * SPACING,
          height: 4 + Math.random() * 9,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          side,
        }))
      ),
    []
  )

  useFrame((_, delta) => {
    refs.current.forEach((b) => {
      b.position.z += SPEED * Math.min(delta, 0.05)
      if (b.position.z > 16) b.position.z -= SPACING * PER_SIDE
    })
  })

  return buildings.map((b, i) => (
    <group
      key={i}
      ref={(el) => {
        refs.current[i] = el
      }}
      position={[b.x, 0, b.z]}
    >
      <mesh position-y={b.height / 2} castShadow>
        <boxGeometry args={[5, b.height, 4.5]} />
        <meshStandardMaterial color={b.color} />
      </mesh>

      {/* khirkiyan */}
      {Array.from({ length: Math.floor(b.height / 2) }, (_, floor) => (
        <mesh key={floor} position={[-b.side * 2.52, 1.3 + floor * 1.9, 0]}>
          <boxGeometry args={[0.05, 0.8, 3.4]} />
          <meshStandardMaterial color="#cdefff" emissive="#335566" />
        </mesh>
      ))}
    </group>
  ))
}