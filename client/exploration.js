import { dungeonSize } from './deepWings.js'
import { depthAt } from './depths.js'
import { ORIGIN, SIZE } from './land.js'
import { rank } from './progression.js'

// One minute of real time is one hour in the world. The server clock is shared.
export const hour = (now) => (now / 60000) % 24
export function darkness(now) {
  const t = hour(now)
  // Full daylight 03:00–21:00, one hour of twilight at either end.
  return Math.max(0, Math.min(1, Math.abs(t - 12) - 9))
}
export const burning = (p, now) => p.litUntil > now
// True when a player fights in pitch darkness (night outdoors or inside a dungeon)
// without an active torch, Laternenlicht spell, or nearby campfire.
export function inDarkness(p, now, fires = []) {
  if (!p || p.room) return false
  if (burning(p, now)) return false
  const dark = depthAt(p) ? 1 : darkness(now)
  if (dark < 0.5) return false
  if (fires?.length) {
    for (const f of fires) {
      if (f && (!f.until || f.until > now) && Math.hypot(p.x - f.x, p.z - f.z) <= 10) return false
    }
  }
  return true
}
// Fighting in darkness without light lowers offensive output, accuracy and defence.
export function darknessCombat(p, now, fires = []) {
  if (!inDarkness(p, now, fires)) {
    return { dark: false, attackMult: 1, accuracyPenalty: 0, defenseMult: 1 }
  }
  return { dark: true, attackMult: 0.82, accuracyPenalty: -10, defenseMult: 1.18 }
}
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
    size = dungeon ? dungeonSize : (SIZE * 2) / cell
  const half = (cell * size) / 2
  return {
    zone: String(dungeon?.x || 0),
    size,
    cell,
    left: (dungeon?.x ?? ORIGIN) - half,
    top: (dungeon ? 0 : ORIGIN) - half,
    dungeon,
  }
}
export const indexAt = (chart, x, z) => {
  const i = Math.floor((x - chart.left) / chart.cell),
    j = Math.floor((z - chart.top) / chart.cell)
  return i < 0 || j < 0 || i >= chart.size || j >= chart.size ? -1 : j * chart.size + i
}
export const seen = (bits, index) => index >= 0 && !!(bits[index >> 3] & (1 << (index & 7)))

// Age blocks independently of the permanent discovery bitmap.
export const dayMs = 86400000
export const blockSize = 10
export const blocksAcross = (chart) => Math.ceil(chart.size / blockSize)
export const blockIndex = (chart, x, z) =>
  Math.floor(x / blockSize) + Math.floor(z / blockSize) * blocksAcross(chart)
export function mistOpacity(days, rank) {
  const fresh = 14 + Math.floor(0.42 * rank)
  return Math.min(0.65, Math.max(0, (days - fresh) / (fresh * 2)) * 0.65)
}

export function expandMap(data) {
  if (data.length === 800) {
    const result = new Uint8Array(dungeonSize * dungeonSize / 8)
    const offset = (dungeonSize - 80) / 2
    for (let z = 0; z < 80; z++)
      result.set(data.subarray(z * 10, z * 10 + 10), ((z + offset) * dungeonSize + offset) / 8)
    return result
  }
  if (data.length !== 4050) return data
  const chart = chartFor({ x: 0, z: 0 })
  const result = new Uint8Array(Math.ceil(chart.size ** 2 / 8))
  for (let i = 0; i < 180 * 180; i++)
    if (seen(data, i)) {
      const index = indexAt(chart, -358 + (i % 180) * 4, -358 + Math.floor(i / 180) * 4)
      result[index >> 3] |= 1 << (index & 7)
    }
  return result
}
