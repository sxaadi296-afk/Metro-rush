import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED } from './config.js'

const ACTIVITIES = ['wave', 'dance', 'exercise', 'football', 'chai']
const SHIRTS = ['#e63946', '#457b9d', '#8338ec', '#fb8500', '#06d6a0']
const PER_SIDE = 7
const SPACING = 12

function Limb({ color, length }) {
  return (
    <mesh position={[0, -length / 2, 0]}>
      <boxGeometry args={[0.16, length, 0.16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function Person({ activity, color, phase }) {
  const body = useRef()
  const arms = useRef([])
  const legs = useRef([])
  const ball = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime + phase
    const [leftArm, rightArm] = arms.current
    const [leftLeg, rightLeg] = legs.current

    if (activity === 'wave') {
      rightArm.rotation.z = 2.5 + Math.sin(t * 8) * 0.4
    }

    if (activity === 'dance') {
      leftArm.rotation.z = -1.8 - Math.sin(t * 6) * 0.9
      rightArm.rotation.z = 1.8 - Math.sin(t * 6) * 0.9
      body.current.position.y = Math.abs(Math.sin(t * 6)) * 0.2
      body.current.rotation.y = Math.sin(t * 3) * 0.7
    }

    if (activity === 'exercise') {
      const open = (Math.sin(t * 6) + 1) / 2
      leftArm.rotation.z = -open * 2.8
      rightArm.rotation.z = open * 2.8
      leftLeg.rotation.z = -open * 0.4
      rightLeg.rotation.z = open * 0.4
      body.current.position.y = Math.abs(Math.cos(t * 6)) * 0.1
    }

    if (activity === 'football') {
      const kick = Math.sin(t * 5)
      rightLeg.rotation.x = kick * 0.8
      leftArm.rotation.x = kick * 0.5
      ball.current.position.y = 0.18 + Math.max(0, kick) * 0.9
    }

    if (activity === 'chai') {
      rightArm.rotation.x = 1.2 + Math.sin(t * 5) * 0.3
      rightArm.rotation.z = Math.cos(t * 5) * 0.3
    }
  })

  return (
    <group>
      <group ref={body}>
        {/* dhar */}
        <mesh position-y={1}>
          <boxGeometry args={[0.5, 0.65, 0.3]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {/* sar */}
        <mesh position-y={1.55}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color="#d99a6c" />
        </mesh>
        {/* baal */}
        <mesh position={[0, 1.7, 0.03]}>
          <boxGeometry args={[0.32, 0.14, 0.32]} />
          <meshStandardMaterial color="#222222" />
        </mesh>

        {[-0.34, 0.34].map((x, i) => (
          <group
            key={x}
            position={[x, 1.28, 0]}
            ref={(el) => {
              arms.current[i] = el
            }}
          >
            <Limb color={color} length={0.6} />
          </group>
        ))}

        {[-0.14, 0.14].map((x, i) => (
          <group
            key={x}
            position={[x, 0.7, 0]}
            ref={(el) => {
              legs.current[i] = el
            }}
          >
            <Limb color="#22223b" length={0.7} />
          </group>
        ))}
      </group>

      {activity === 'football' && (
        <mesh ref={ball} position={[0.15, 0.18, -0.6]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      )}

      {activity === 'chai' && (
        <group position={[0, 0, -0.75]}>
          {/* chai ka thela */}
          <mesh position-y={0.45}>
            <boxGeometry args={[1.3, 0.7, 0.6]} />
            <meshStandardMaterial color="#8d5524" />
          </mesh>
          <mesh position={[0.25, 0.95, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 0.3, 16]} />
            <meshStandardMaterial color="#c0c0c0" />
          </mesh>
        </group>
      )}
    </group>
  )
}

const people = [-1, 1].flatMap((side) =>
  Array.from({ length: PER_SIDE }, (_, i) => {
    const n = i + (side === 1 ? 2 : 0)
    return {
      side,
      position: [side * 5, 0.2, 4 - i * SPACING - (side === 1 ? 6 : 0)],
      activity: ACTIVITIES[n % ACTIVITIES.length],
      color: SHIRTS[(n * 3) % SHIRTS.length],
      phase: n * 0.7,
    }
  })
)

export default function People() {
  const refs = useRef([])

  useFrame((_, delta) => {
    refs.current.forEach((person) => {
      person.position.z += SPEED * Math.min(delta, 0.05)
      if (person.position.z > 12) person.position.z -= SPACING * PER_SIDE
    })
  })

  return people.map((p, i) => (
    <group
      key={i}
      ref={(el) => {
        refs.current[i] = el
      }}
      position={p.position}
      rotation-y={p.side * 1.9}
    >
      <Person activity={p.activity} color={p.color} phase={p.phase} />
    </group>
  ))
}