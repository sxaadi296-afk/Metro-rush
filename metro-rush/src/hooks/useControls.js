import { useEffect, useRef } from 'react'

const SWIPE = 30 // kitne pixel ungli chale to swipe maana jaye

export default function useControls() {
  const controls = useRef({ lane: 0, jump: false }) // lane: -1, 0, 1

  useEffect(() => {
    const left = () => {
      controls.current.lane = Math.max(-1, controls.current.lane - 1)
    }
    const right = () => {
      controls.current.lane = Math.min(1, controls.current.lane + 1)
    }
    const jump = () => {
      controls.current.jump = true
    }

    // laptop ke liye keyboard
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') left()
      if (e.key === 'ArrowRight') right()
      if (e.key === 'ArrowUp' || e.key === ' ') jump()
    }

    // mobile touch swipe: ungli uthane ka intezar nahi karta
    let start = null
    const onDown = (e) => {
      start = { x: e.clientX, y: e.clientY }
    }
    const onMove = (e) => {
      if (!start) return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) right()
        else left()
      } else if (dy < 0) {
        jump()
      }
      start = null // aik swipe, aik hi harkat
    }
    const onEnd = () => {
      start = null
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)

    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
    }
  }, [])

  return controls
}