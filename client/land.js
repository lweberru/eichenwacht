import { river } from './world.js'
export function road(x, z) {
  const a = Math.abs(x - 1.6 * Math.sin(0.28 * z) - 0.04 * z) - 1.75
  const b = Math.abs(z - 1.6 - Math.sin(x * 0.29) * 1.7) - 1.65
  return Math.min(
    a,
    b,
    Math.hypot((x + 0.45) * 0.82, z + 2) - 5.25,
    Math.hypot(x - 6, z + 3) - 3.4,
    Math.hypot(x + 8, z + 4) - 3,
    Math.hypot(x + 2, z + 48) - 6,
  )
}
export function bank(x, z) {
  return Math.abs(x - river(z)) - 2.3
}
