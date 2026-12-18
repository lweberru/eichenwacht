import { bank, road, ORIGIN, SIZE } from './land.js'

// Heights at metre vertices. Both simulation and rendering use the same diagonal
// in every cell. Static relief is rebuilt from the world seed, never transmitted.
const edge = ORIGIN - SIZE,
  stride = SIZE * 2 + 1
const data = new Float32Array(stride * stride)
const smooth = (n) => (n <= 0 ? 0 : n >= 1 ? 1 : n * n * (3 - 2 * n))
function stamp(cx, cz, r, apply) {
  for (let z = Math.max(edge, Math.ceil(cz - r)); z <= Math.min(edge + stride - 1, cz + r); z++)
    for (let x = Math.max(edge, Math.ceil(cx - r)); x <= Math.min(edge + stride - 1, cx + r); x++) {
      const d = Math.hypot(x - cx, z - cz)
      if (d < r) apply((z - edge) * stride + x - edge, d, x, z)
    }
}
export function shapeLand(objects, zones, random) {
  data.fill(0)
  const rise = (cx, cz, width, h, crag) => {
    stamp(cx, cz, width, (i, d, x, z) => {
      const ripple = Math.sin(x * 0.71 + z * 0.32) * Math.cos(0.53 * z - x * 0.21)
      const u = d / width
      const profile = crag ? (1 - u) ** 1.7 * (1 + 0.14 * ripple) : smooth(1 - u)
      data[i] = Math.max(data[i], h * profile)
    })
  }
  // Low rolling hills between broad plains. Leave the post roads, towns,
  // buildings and shores flat, even where a chain would cross them.
  for (let i = 0; i < 165; i++) {
    const x = edge + random() * SIZE * 2,
      z = edge + random() * SIZE * 2
    rise(x, z, 16 + random() * 22, 2 + random() * 4, false)
  }
  for (const o of objects)
    if (o.type === 'peak') {
      rise(o.x, o.z, o.r * 4.4, 2 + o.r * 0.53, false)
      rise(o.x, o.z, o.r * 2.7, o.r * 2.34, true)
    }
  for (let i = 0; i < data.length; i++)
    if (data[i]) {
      const x = edge + (i % stride),
        z = edge + Math.floor(i / stride)
      data[i] *= smooth((bank(x, z) - 2) / 8) * smooth((road(x, z) - 1) / 3.45)
    }
  // Keep the original building meadow below the Hirschrücken.
  stamp(-70, -52, 11, (i, d) => {
    data[i] *= smooth((d - 6) / 5)
  })
  for (const o of [...objects, ...zones]) {
    if (['peak', 'tree', 'rock', 'herb', 'cache'].includes(o.type) || o.x > 400) continue
    const radius = (o.r || 1) + 2
    stamp(o.x, o.z, radius + 8, (i, d) => {
      data[i] *= smooth((d - radius) / 8)
    })
  }
}
export function ground(x, z) {
  const u = x - edge,
    v = z - edge
  if (!(u >= 0 && v >= 0 && u < stride - 1 && v < stride - 1)) return 0
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    n = j * stride + i
  const nw = data[n],
    ne = data[n + 1],
    sw = data[n + stride],
    se = data[n + stride + 1]
  return a + b <= 1 ? nw + (ne - nw) * a + (sw - nw) * b : se + (sw - se) * (1 - a) + (ne - se) * (1 - b)
}
export const altitude = (o) => ground(o.x, o.z)
export function levelPlot(h) {
  const y = altitude(h)
  for (let z = Math.floor(h.z - h.r); z <= Math.ceil(h.z + h.r); z++)
    for (let x = Math.floor(h.x - h.r); x <= Math.ceil(h.x + h.r); x++)
      if (Math.abs(ground(x, z) - y) > 0.28) return false
  return true
}
// A short airborne phase within a one-second recovery. Height advantage
// deliberately ignores jumping and mounts.
export const airTime = 720
export function leap(p, now) {
  const left = (p.cooldowns?.leap || 0) - now - (1000 - airTime)
  return left > 0 && left <= airTime ? 4.8 * (left / airTime) * (1 - left / airTime) : 0
}
export function slope(p, dx, dz) {
  const len = Math.hypot(dx, dz)
  return len > 0 ? (ground(p.x + (0.6 * dx) / len, p.z + (0.6 * dz) / len) - altitude(p)) / 0.6 : 0
}
export function highGround(p, target) {
  return Math.max(0, Math.min(5, Math.floor((altitude(p) - altitude(target)) * 2)))
}
