import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SPEED, LANE_WIDTH } from './config.js'
import { player, power } from './gameState.js'

const COUNT = 6
const GAP = 20

const randomX = () => (Math.floor(Math.random() * 3) - 1) * LANE_WIDTH

export default function Coins({ onCoin }) {
  const refs = useRef([])
  // har coin do rukawaton ke darmiyan se shuru hota hai
  const start = useRef(
    Array.from({ length: COUNT }, (_, i) => [randomX(), 1, -40 - i * GAP])
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    refs.current.forEach((coin) => {
      coin.position.z += SPEED * dt
      coin.rotation.y += 4 * dt

      if (coin.position.z > 10) {
        coin.position.z -= GAP * COUNT
        coin.position.x = randomX()
        coin.position.y = 1
        coin.visible = true
      }

      // magnet coin ko apni taraf khenchta hai
      if (power.magnet > 0 && coin.position.z > -14 && coin.position.z < 2) {
        const pull = Math.min(1, dt * 12)
        coin.position.x += (player.x - coin.position.x) * pull
        coin.position.y += (player.y + 1 - coin.position.y) * pull
      }

      const hitZ = Math.abs(coin.position.z) < 0.8
      const hitX = Math.abs(coin.position.x - player.x) < 1
      const hitY = Math.abs(player.y + 1 - coin.position.y) < 1.5

      if (coin.visible && hitZ && hitX && hitY) {
        coin.visible = false
        onCoin()
      }
    })
  })

  return start.current.map((position, i) => (
    <group
      key={i}
      ref={(el) => {
        refs.current[i] = el
      }}
      position={position}
    >
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.12, 24]} />
        <meshStandardMaterial color="#ffd60a" emissive="#7a5c00" />
      </mesh>
    </group>
  ))
}