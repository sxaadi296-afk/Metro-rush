import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import useControls from '../hooks/useControls.js'
import { LANE_WIDTH } from './config.js'
import { player, power } from './gameState.js'

const SKIN = '#e0a47c'
const SHIRT = '#ff3d71'
const PANTS = '#1d3557'
const SHOES = '#ffffff'

// jism ka aik gol hissa
function Part({ position, radius, length, color }) {
  return (
    <mesh position={position} castShadow>
      <capsuleGeometry args={[radius, length, 6, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

export default function Player() {
  const root = useRef()
  const bubble = useRef()
  const body = useRef()
  const hips = useRef([])
  const knees = useRef([])
  const shoulders = useRef([])
  const velocity = useRef(0)
  const time = useRef(0)
  const controls = useControls()

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const p = root.current

    // smooth lane change
    const targetX = controls.current.lane * LANE_WIDTH
    p.position.x += (targetX - p.position.x) * Math.min(1, dt * 12)
    p.rotation.z = (p.position.x - targetX) * 0.1 // mudte waqt jhukao

    // jump aur gravity
    if (controls.current.jump && p.position.y === 0) velocity.current = 10
    controls.current.jump = false
    velocity.current -= 24 * dt
    p.position.y = Math.max(0, p.position.y + velocity.current * dt)
    if (p.position.y === 0) velocity.current = 0

    // bhagne ki animation
    time.current += dt * 13
    const inAir = p.position.y > 0

    ;[0, 1].forEach((i) => {
      const t = time.current + i * Math.PI // dono taangein ulti chalti hain
      hips.current[i].rotation.x = inAir ? 0.9 - i * 0.6 : Math.sin(t) * 0.9
      knees.current[i].rotation.x = inAir
        ? -1.4
        : -0.2 - Math.max(0, Math.cos(t)) * 1.4
      shoulders.current[i].rotation.x = inAir ? 2.2 : -Math.sin(t) * 0.9
    })

    body.current.position.y = inAir ? 0 : Math.abs(Math.cos(time.current)) * 0.08

    // takkar check ke liye position save karein
    player.x = p.position.x
    player.y = p.position.y
    bubble.current.visible = power.shield
  })

  return (
    <group ref={root}>
      {/* shield ka ghera */}
      <mesh ref={bubble} position-y={0.95} visible={false}>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshStandardMaterial color="#00b4d8" transparent opacity={0.3} />
      </mesh>

      <group ref={body}>
        {/* taangein */}
        {[-0.17, 0.17].map((x, i) => (
          <group
            key={x}
            position={[x, 0.85, 0]}
            ref={(el) => {
              hips.current[i] = el
            }}
          >
            <Part position={[0, -0.2, 0]} radius={0.13} length={0.22} color={PANTS} />
            <group
              position={[0, -0.4, 0]}
              ref={(el) => {
                knees.current[i] = el
              }}
            >
              <Part position={[0, -0.18, 0]} radius={0.11} length={0.22} color={PANTS} />
              <mesh position={[0, -0.39, -0.07]} castShadow>
                <boxGeometry args={[0.22, 0.14, 0.38]} />
                <meshStandardMaterial color={SHOES} />
              </mesh>
            </group>
          </group>
        ))}

        {/* upar ka jism */}
        <group position={[0, 0.85, 0]} rotation-x={-0.18}>
          <Part position={[0, 0.36, 0]} radius={0.28} length={0.28} color={SHIRT} />

          {/* bag */}
          <mesh position={[0, 0.38, 0.3]} castShadow>
            <boxGeometry args={[0.38, 0.45, 0.2]} />
            <meshStandardMaterial color="#ffb703" />
          </mesh>

          {/* sar aur topi */}
          <mesh position={[0, 0.94, 0]} castShadow>
            <sphereGeometry args={[0.23, 20, 20]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
          <mesh position={[0, 1.02, 0]} castShadow>
            <sphereGeometry args={[0.25, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#222222" />
          </mesh>

          {/* baazu */}
          {[-0.37, 0.37].map((x, i) => (
            <group
              key={x}
              position={[x, 0.55, 0]}
              ref={(el) => {
                shoulders.current[i] = el
              }}
            >
              <Part position={[0, -0.14, 0]} radius={0.09} length={0.18} color={SHIRT} />
              <group position={[0, -0.28, 0]} rotation-x={1.2}>
                <Part position={[0, -0.13, 0]} radius={0.075} length={0.18} color={SKIN} />
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}