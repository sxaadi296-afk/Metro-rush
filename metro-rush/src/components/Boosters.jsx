import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED, LANE_WIDTH } from './config.js'
import { player, power } from './gameState.js'

const TYPES = ['shield', 'magnet', 'double']
const COLORS = ['#00b4d8', '#9d4edd', '#38b000']
const TIME = 8 // magnet aur 2x kitne second chalein
const START = [0, 1.1, -75]

export default function Boosters({ onChange }) {
  const ref = useRef()
  const type = useRef(0)
  const label = useRef('')
  const ready = useRef(false)

  const randomize = (item) => {
    type.current = Math.floor(Math.random() * TYPES.length)
    item.position.x = (Math.floor(Math.random() * 3) - 1) * LANE_WIDTH
    item.children.forEach((child, i) => {
      child.visible = i === type.current
    })
    item.visible = true
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const item = ref.current

    if (!ready.current) {
      randomize(item)
      ready.current = true
    }

    item.position.z += SPEED * dt
    item.rotation.y += 3 * dt

    if (item.position.z > 10) {
      item.position.z -= 140
      randomize(item)
    }

    const hit =
      Math.abs(item.position.z) < 0.8 &&
      Math.abs(item.position.x - player.x) < 1 &&
      player.y < 1.8

    if (item.visible && hit) {
      item.visible = false
      const name = TYPES[type.current]
      if (name === 'shield') power.shield = true
      else power[name] = TIME
    }

    power.magnet = Math.max(0, power.magnet - dt)
    power.double = Math.max(0, power.double - dt)

    // screen par active boosters dikhane ke liye
    const text = [
      power.shield && '🛡️ Shield',
      power.magnet > 0 && `🧲 Magnet ${Math.ceil(power.magnet)}s`,
      power.double > 0 && `✨ 2x ${Math.ceil(power.double)}s`,
    ]
      .filter(Boolean)
      .join('  ')

    if (text !== label.current) {
      label.current = text
      onChange(text)
    }
  })

  return (
    <group ref={ref} position={START}>
      {/* shield */}
      <mesh>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={COLORS[0]} emissive={COLORS[0]} />
      </mesh>
      {/* magnet */}
      <mesh>
        <torusGeometry args={[0.4, 0.17, 12, 24, Math.PI * 1.4]} />
        <meshStandardMaterial color={COLORS[1]} emissive={COLORS[1]} />
      </mesh>
      {/* double score */}
      <mesh>
        <octahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color={COLORS[2]} emissive={COLORS[2]} />
      </mesh>
    </group>
  )
}