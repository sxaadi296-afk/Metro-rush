export const player = { x: 0, y: 0 }
export const power = { shield: false, magnet: 0, double: 0 }
export const game = { level: 1 }

export function resetGame() {
  player.x = 0
  player.y = 0
  power.shield = false
  power.magnet = 0
  power.double = 0
  game.level = 1
}