import { depthAt } from './depths.js'
import { rank } from './progression.js'

// One minute of real time is one hour in the world. The server clock is shared.
export const hour = (now) => (now / 60000) % 24
export function darkness(now) {
  const t = hour(now)
  return Math.max(0, Math.min(1, Math.abs(t - 12) - 7))
}
export const burning = (p, now) => p.litUntil > now
export function visibility(p, now) {
  const dark = darkness(now),
    lit = burning(p, now)
  return depthAt(p)
    ? (lit ? 15 : 6) + rank(p, 'map') * 0.03
    : 19 - dark * 10 + (lit ? 10 : 0) + rank(p, 'map') * 0.1
}
export function chartFor(p) {
  const dungeon = depthAt(p)
  const cell = dungeon ? 1 : 4,
    size = dungeon ? 80 : 180
  const half = (cell * size) / 2
  return {
    zone: String(dungeon?.x || 0),
    size,
    cell,
    left: (dungeon?.x || 0) - half,
    top: -half,
    dungeon,
  }
}
export const indexAt = (chart, x, z) => {
  const i = Math.floor((x - chart.left) / chart.cell),
    j = Math.floor((z - chart.top) / chart.cell)
  return i < 0 || j < 0 || i >= chart.size || j >= chart.size ? -1 : j * chart.size + i
}
export const seen = (bits, index) => index >= 0 && !!(bits[index >> 3] & (1 << (index & 7)))
