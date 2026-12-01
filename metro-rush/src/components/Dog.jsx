import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { player } from './gameState.js'

const FUR = '#8a5a2b'
const DARK = '#3d2410'

function Box({ size, position, color = FUR }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

export default function Dog() {
  const root = useRef()
  const legs = useRef([])
  const tail = useRef()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime * 16
    const dog = root.current

    // kutta thori der se player ke peeche aata hai
    dog.position.x += (player.x - dog.position.x) * Math.min(1, dt * 6)
    dog.position.y += (player.y - dog.position.y) * Math.min(1, dt * 9)
    dog.position.z = 2.3 + Math.sin(t / 8) * 0.25

    legs.current.forEach((leg, i) => {
      leg.rotation.x = Math.sin(t + (i < 2 ? 0 : Math.PI)) * 0.8
    })
    tail.current.rotation.z = Math.sin(t) * 0.5
  })

  return (
    <group ref={root} position={[0, 0, 2.3]}>
      <Box size={[0.45, 0.4, 0.85]} position={[0, 0.55, 0]} />
      {/* sar, thoothni, kaan */}
      <Box size={[0.4, 0.38, 0.36]} position={[0, 0.88, -0.5]} />
      <Box size={[0.22, 0.18, 0.22]} position={[0, 0.8, -0.75]} color={DARK} />
      <Box size={[0.1, 0.22, 0.12]} position={[-0.17, 1.14, -0.45]} color={DARK} />
      <Box size={[0.1, 0.22, 0.12]} position={[0.17, 1.14, -0.45]} color={DARK} />

      <group ref={tail} position={[0, 0.7, 0.42]}>
        <Box size={[0.1, 0.4, 0.1]} position={[0, 0.18, 0.05]} color={DARK} />
      </group>

      {/* aagay ki 2, peeche ki 2 taangein */}
      {[
        [-0.16, -0.3],
        [0.16, -0.3],
        [-0.16, 0.3],
        [0.16, 0.3],
      ].map(([x, z], i) => (
        <group
          key={i}
          position={[x, 0.4, z]}
          ref={(el) => {
            legs.current[i] = el
          }}
        >
          <Box size={[0.13, 0.4, 0.13]} position={[0, -0.2, 0]} />
        </group>
      ))}
    </group>
  )
}