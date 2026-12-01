import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Road from './components/Road.jsx'
import City from './components/City.jsx'
import Player from './components/Player.jsx'
import Obstacles from './components/Obstacles.jsx'
import Coins from './components/Coins.jsx'
import People from './components/People.jsx'
import Dog from './components/Dog.jsx'
import Boosters from './components/Boosters.jsx'
import { setSpeed } from './components/config.js'
import { game, power, resetGame } from './components/gameState.js'

// ye hissa score badalne par dobara render nahi hota
const world = (
  <>
    <color attach="background" args={['#9fd3ff']} />
    <fog attach="fog" args={['#9fd3ff', 25, 75]} />
    <ambientLight intensity={0.8} />
    <directionalLight position={[8, 15, 6]} intensity={1.8} castShadow />

    {/* zameen */}
    <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#6a994e" />
    </mesh>

    <Road />
    <City />
    <People />
    <Player />
    <Dog />
  </>
)

function loadBest() {
  try {
    return Number(localStorage.getItem('metroRushBest')) || 0
  } catch {
    return 0
  }
}

export default function App() {
  const [gameOver, setGameOver] = useState(false)
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(loadBest)
  const [boost, setBoost] = useState('')
  const level = Math.floor(score / 50) + 1

  // score barhe to level aur raftaar barhe
  useEffect(() => {
    game.level = level
    setSpeed(Math.min(28, 14 + (level - 1) * 1.5))
  }, [level, round])

  const crash = () => {
    setGameOver(true)
    if (score > best) {
      setBest(score)
      try {
        localStorage.setItem('metroRushBest', score)
      } catch {
        // storage band ho to game phir bhi chale
      }
    }
  }

  const restart = () => {
    resetGame()
    setSpeed(14)
    setBoost('')
    setScore(0)
    setGameOver(false)
    setRound(round + 1)
  }

  return (
    <>
      <div className="help">Metro Rush | Swipe: ← → lane, ↑ jump</div>
      <div className="score">
        Score: {score}
        <br />
        Best: {best}
        <br />
        Level: {level}
      </div>
      {boost && <div className="power">{boost}</div>}

      {gameOver && (
        <div className="overlay" onClick={restart}>
          <h1>Kutte ne pakar liya! 🐕</h1>
          <p>Aapka score: {score}</p>
          <p>Best score: {best}</p>
          <h3>Dobara khelne ke liye tap karein</h3>
        </div>
      )}

      <Canvas
        key={round}
        frameloop={gameOver ? 'demand' : 'always'}
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: [0, 4.5, 8],
          // mobile (khari screen) par zyada chora view
          fov: window.innerHeight > window.innerWidth ? 75 : 60,
        }}
        onCreated={({ camera }) => camera.lookAt(0, 1, -6)}
      >
        {world}
        <Obstacles onCrash={crash} />
        <Coins
          onCoin={() => setScore((s) => s + (power.double > 0 ? 20 : 10))}
        />
        <Boosters onChange={setBoost} />
      </Canvas>
    </>
  )
}