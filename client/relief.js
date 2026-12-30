import { brookDepth, pitHeight, rooms } from './arenaRooms.js'
import { parcels, links } from './townParcels.js'
import { raiseHighlands } from './springs.js'
import { undergroundHeight } from './deepWings.js'
import { bank, road, ORIGIN, SIZE, westWall, northWall, east, south } from './land.js'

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
  // Raise a steep, impassable alpine mountain range along the western and northern borders
  // that plunges naturally into coastal cliffs where it meets the southern and eastern seas.
  for (let z = edge; z < edge + stride; z++) {
    const ww = westWall(z),
      ez = east(z)
    for (let x = edge; x < edge + stride; x++) {
      const nw = northWall(x),
        sx = south(x)
      const dw = ww + 18 - x
      const dn = nw + 18 - z
      if (dw <= 0 && dn <= 0) continue
      const seaW = smooth((sx - z - 4) / 24)
      const seaN = smooth((ez - x - 4) / 24)
      const uw = dw > 0 ? smooth(dw / 48) * seaW : 0
      const un = dn > 0 ? smooth(dn / 48) * seaN : 0
      const u = Math.max(uw, un)
      if (u <= 0) continue
      const crag =
        0.78 +
        0.16 * Math.sin(x * 0.085 + z * 0.062) +
        0.11 * Math.cos(z * 0.145 - x * 0.095) +
        0.06 * Math.sin(x * 0.27 + z * 0.23)
      const wall = (u ** 1.45 * 48 + Math.min(uw, un) * 14) * crag
      const idx = (z - edge) * stride + (x - edge)
      if (wall > data[idx]) data[idx] = wall
    }
  }
}
export function finishRelief(objects) {
  // The newer outskirts extend beyond the original town radii. Clear local
  // hills under the surveyed lots and paving before adding regional height.
  // This preserves the plateau, streams and the original resource placement.
  for (const [, , , x, z] of parcels) gradeSite(x, z, 6, 6, 0, 9)
  for (const [, x, z, u, v, r] of links) {
    gradeSite((x + u) / 2, (z + v) / 2, Math.abs(u - x) / 2 + r + 2, Math.abs(v - z) / 2 + r + 2, 0, 9)
  }
  raiseHighlands(data, edge, stride, bank, stamp, ground, objects)
}
// Grade the parcel once, before the terrain buffers are built. Keep the
// resulting pad and its transition identical on the server and in the browser.
export function gradeSite(x, z, hx, hz, y, blend = 3) {
  const x0 = Math.max(edge, Math.ceil(x - hx - blend))
  const x1 = Math.min(edge + stride - 1, Math.floor(x + hx + blend))
  const z0 = Math.max(edge, Math.ceil(z - hz - blend))
  const z1 = Math.min(edge + stride - 1, Math.floor(z + hz + blend))
  for (let v = z0; v <= z1; v++) {
    const dz = Math.abs(z - v) - hz
    for (let u = x0, i = (v - edge) * stride + x0 - edge; u <= x1; u++, i++) {
      if (data[i] === y) continue
      const gap = Math.max(Math.abs(x - u) - hx, dz)
      data[i] += (y - data[i]) * smooth(1 - gap / blend)
    }
  }
}
export function ground(x, z) {
  if (x > 3900 && Math.abs(x - rooms[1].x) <= 5) return -Math.min(0.28, brookDepth(x, z)) || 0
  if (x > 3900) return pitHeight(x-rooms[2].x, z-rooms[2].z)
  if (x >= 460 && Math.abs(z) < 80) return undergroundHeight(x, z)
  if (x > ORIGIN + SIZE + 48 || x < ORIGIN - SIZE - 48 || z > ORIGIN + SIZE + 48 || z < ORIGIN - SIZE - 48)
    return 0
  const u = Math.max(0, Math.min(stride - 1.0001, x - edge)),
    v = Math.max(0, Math.min(stride - 1.0001, z - edge))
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
export const mountAirTime = 960
export const mountLeapCooldown = 1250
export function leapPhase(p, now) {
  const dur = p?.mount ? mountAirTime : airTime
  const cd = p?.mount ? mountLeapCooldown : 1000
  const left = (p?.cooldowns?.leap || 0) - now - (cd - dur)
  return left > 0 && left <= dur ? 1 - left / dur : 0
}
export function leap(p, now) {
  const dur = p?.mount ? mountAirTime : airTime
  const cd = p?.mount ? mountLeapCooldown : 1000
  const left = (p?.cooldowns?.leap || 0) - now - (cd - dur)
  const arc = left > 0 && left <= dur ? 4.8 * (left / dur) * (1 - left / dur) : 0
  return p?.mount ? arc * 1.55 : arc
}
export function slope(p, dx, dz) {
  if (p.leagueFighter) return 0 // Arena ramps are walkways, never climbing terrain.
  const len = Math.hypot(dx, dz)
  return len > 0 ? (ground(p.x + (0.6 * dx) / len, p.z + (0.6 * dz) / len) - altitude(p)) / 0.6 : 0
}
export function highGround(p, target) {
  return Math.max(0, Math.min(5, Math.floor((altitude(p) - altitude(target)) * 2)))
}
