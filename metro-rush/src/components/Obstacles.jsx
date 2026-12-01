import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED, LANE_WIDTH } from './config.js'
import { player, power, game } from './gameState.js'

const COUNT = 6
const GAP = 20
const TYPES = {
  barrier: { height: 0.8, length: 0.6, rush: 1 },
  parked: { height: 1.15, length: 2.4, rush: 1 },
  moving: { height: 1.15, length: 2.4, rush: 1.35 }, // samne se aati gari
  truck: { height: 2.6, length: 2.6, rush: 1 },
}
const NAMES = Object.keys(TYPES)

function pickType() {
  // level barhne par mushkil rukawatein zyada
  const hard = Math.min(0.65, 0.15 + game.level * 0.07)
  if (Math.random() < hard) return Math.random() < 0.6 ? 'moving' : 'truck'
  return Math.random() < 0.5 ? 'barrier' : 'parked'
}

function setup(slot) {
  const type = pickType()
  slot.group.position.x = (Math.floor(Math.random() * 3) - 1) * LANE_WIDTH
  slot.group.children.forEach((child, i) => {
    child.visible = NAMES[i] === type
  })
  slot.group.visible = true
  slot.type = type
}

function Box({ size, position, color }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function Wheels({ z }) {
  return [-0.75, 0.75].flatMap((x) =>
    [-z, z].map((wz) => (
      <mesh key={`${x}${wz}`} position={[x, 0.3, wz]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
    ))
  )
}

function Car({ color, lights }) {
  return (
    <group>
      <Box size={[1.6, 0.5, 2.4]} position={[0, 0.55, 0]} color={color} />
      <Box size={[1.35, 0.4, 1.2]} position={[0, 0.98, -0.15]} color="#bde0fe" />
      <Box size={[1.4, 0.08, 1]} position={[0, 1.17, -0.15]} color={color} />
      {[-0.5, 0.5].map((x) => (
        <Box
          key={x}
          size={[0.3, 0.18, 0.05]}
          position={[x, 0.6, 1.22]}
          color={lights}
        />
      ))}
      <Wheels z={0.75} />
    </group>
  )
}

export default function Obstacles({ onCrash }) {
  const slots = useRef(
    Array.from({ length: COUNT }, (_, i) => ({
      group: null,
      type: 'barrier',
      z: -30 - i * GAP,
    }))
  )
  const crashed = useRef(false)

  useLayoutEffect(() => {
    slots.current.forEach((slot) => {
      setup(slot)
      slot.group.position.z = slot.z
    })
  }, [])

  useFrame((_, delta) => {
    if (crashed.current) return

    slots.current.forEach((slot) => {
      slot.z += SPEED * Math.min(delta, 0.05)

      if (slot.z > 10) {
        slot.z -= GAP * COUNT
        setup(slot)
      }

      const info = TYPES[slot.type]
      slot.group.position.z = slot.z * info.rush

      // takkar check
      const hitZ = Math.abs(slot.group.position.z) < info.length / 2 + 0.25
      const hitX = Math.abs(slot.group.position.x - player.x) < 1
      const hitY = player.y < info.height

      if (slot.group.visible && hitZ && hitX && hitY) {
        if (power.shield) {
          power.shield = false
          slot.group.visible = false
        } else {
          crashed.current = true
          onCrash()
        }
      }
    })
  })

  return slots.current.map((slot, i) => (
    <group
      key={i}
      ref={(el) => {
        slot.group = el
      }}
    >
      {/* tarteeb TYPES jaisi: barrier, parked, moving, truck */}
      <group>
        <Box size={[1.7, 0.35, 0.4]} position={[0, 0.6, 0]} color="#ffb703" />
        <Box size={[0.15, 0.5, 0.4]} position={[-0.65, 0.25, 0]} color="#333333" />
        <Box size={[0.15, 0.5, 0.4]} position={[0.65, 0.25, 0]} color="#333333" />
      </group>
      <Car color="#3a86ff" lights="#d00000" />
      <Car color="#e63946" lights="#fff3b0" />
      <group>
        <Box size={[1.7, 2, 1.7]} position={[0, 1.6, -0.45]} color="#6a040f" />
        <Box size={[1.6, 1.4, 0.8]} position={[0, 1.2, 0.85]} color="#f48c06" />
        <Wheels z={0.85} />
      </group>
    </group>
  ))
}