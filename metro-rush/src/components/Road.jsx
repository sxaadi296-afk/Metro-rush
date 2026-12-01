import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED, LANE_WIDTH } from './config.js'

const LENGTH = 20
const COUNT = 5

export default function Road() {
  const pieces = useRef([])

  useFrame((_, delta) => {
    pieces.current.forEach((piece) => {
      piece.position.z += SPEED * Math.min(delta, 0.05)
      // jo tukra camera ke peeche chala jaye, usay aage bhej dein
      if (piece.position.z > LENGTH) piece.position.z -= LENGTH * COUNT
    })
  })

  return Array.from({ length: COUNT }, (_, i) => (
    <group
      key={i}
      ref={(el) => {
        pieces.current[i] = el
      }}
      position-z={-i * LENGTH}
    >
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[LANE_WIDTH * 3, LENGTH]} />
        <meshStandardMaterial color="#3a3d44" />
      </mesh>

      {/* footpath */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 5.3, 0.1, 0]} receiveShadow>
          <boxGeometry args={[4, 0.2, LENGTH]} />
          <meshStandardMaterial color="#b8b2a7" />
        </mesh>
      ))}

      {/* lane ki lines */}
      {[-0.5, 0.5].map((lane) =>
        [-7.5, -2.5, 2.5, 7.5].map((z) => (
          <mesh
            key={`${lane}${z}`}
            position={[lane * LANE_WIDTH, 0.01, z]}
            rotation-x={-Math.PI / 2}
          >
            <planeGeometry args={[0.12, 2.2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        ))
      )}
    </group>
  ))
}