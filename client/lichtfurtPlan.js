// Shared survey in world metres. Both the walk-through and the simulation use these parcels.
import { river, riverWidth } from './land.js'

export const plots = []
export const paths = []
export const walls = []
export const gateways = []
export const fences = []
export const gardens = []
export const blocks = []
export const sizes = {
  'house-small': [6.5, 5.7],
  'house-tall': [7.5, 7.13],
  bakery: [8.5, 8.92],
  smithy: [8.8, 7.53],
  tavern: [11.5, 8.76],
  woodshop: [9, 8.83],
  herbalist: [8, 8],
  tailor: [9, 9.02],
  post: [9.5, 8.16],
  hall: [11, 10.46],
  windmill: [6, 6],
  well: [3.8, 3.8],
  stall: [3.4, 3.4],
}
function solid(x, z, width, depth, height, id) {
  blocks.push({ x, z, width, depth, height, id })
}
function path(x, z, u, v, width) {
  paths.push({ x, z, u, v, width })
}
function plot(id, key, x, z, south = true, row = false) {
  const [width, depth] = row ? [6.4, 7.13] : sizes[key]
  const lot = { id: 'o' + id, key, x, z, width, depth, south, row }
  plots.push(lot)
  const small = key === 'well' || key === 'stall'
  solid(x, z, row ? width : width * 0.88, depth * 0.84, small ? 3 : key === 'hall' ? 16 : 12, lot.id)
  return lot
}

function barrier(list, x, z, u, v) {
  const wall = list === walls
  const width = Math.abs(u - x) || (wall ? 0.84 : 0.15)
  const depth = Math.abs(v - z) || (wall ? 0.84 : 0.15)
  list.push({ x, z, u, v })
  solid((x + u) / 2, (z + v) / 2, width, depth, wall ? 4.1 : 1, wall ? 'wall' : 'fence')
}

// Each opening interrupts the collision shape as well as the visible masonry.
function curtain(horizontal, fixed, start, end, openings) {
  let from = start
  for (const [at, width] of [...openings, [end, 0]]) {
    const to = at - width / 2
    if (horizontal) barrier(walls, from, fixed, to, fixed)
    else barrier(walls, fixed, from, fixed, to)
    if (width) {
      const pier = width >= 5 ? 1.65 : 0.68
      gateways.push({ horizontal, x: horizontal ? at : fixed, z: horizontal ? fixed : at, width, pier })
      for (const sign of [-1, 1]) {
        const centre = at + (sign * (width + pier)) / 2
        if (horizontal) solid(centre, fixed, pier + 0.26, pier + 1.04, 5, 'pier')
        else solid(fixed, centre, pier + 1.04, pier + 0.26, 5, 'pier')
      }
    }
    from = at + width / 2
  }
}
function garden(id, x, z, south, key = 'house-small') {
  const lot = plot(id, key, x, z, south)
  const sign = south ? 1 : -1
  const front = z + sign * (lot.depth / 2 + 4)
  const back = z - sign * (lot.depth / 2 + 1.65)
  const half = lot.width / 2 + 1.95
  const gate = key === 'house-tall' ? x - sign * 2.25 : x
  for (const dx of [-half, half]) {
    barrier(fences, x + dx, back, x + dx, front)
    barrier(fences, x + dx, front, gate + Math.sign(dx) * 1.24, front)
  }
  barrier(fences, x - half, back, x + half, back)
  for (const side of [-1, 1]) solid(gate + side * 1.24, front - sign * 0.62, 0.13, 1.16, 1.05, 'leaf')
  gardens.push({ x, z, gate, front, back, half, sign })
  path(gate, front + sign * 1.1, gate, front - sign * 1.35, 1.55)
  path(gate, front - sign * 1.35, x + (key === 'house-tall' ? sign : 0), z + sign * lot.depth * 0.42, 1.55)
}

// Lichtfurt's market and the long-distance routes retain their coordinates.
plot(0, 'well', -5, -4.7)
plot(1, 'stall', 5.6, -4.5)
plot(2, 'post', -10, -11.2)
plot(3, 'bakery', 4.9, -11.9)
plot(4, 'tavern', -13.1, 6.6, false)
plot(5, 'tavern', 9.7, 20.5, false)
plot(6, 'tavern', -24.4, 9.5, false)
plot(123, 'windmill', -22, 20)
plot(8272, 'tailor', 7.8, 10.5, false)
plot(18450, 'hall', -10, 19, false)
plot(8314, 'smithy', 29, -23.5)
plot(8315, 'woodshop', -50.35, 12, false)
plot(8316, 'herbalist', 41, -23.5)
plot(8317, 'woodshop', -22.25, -5.15, true)
plot(8318, 'post', 56, 23, false)

// Only the north-west row backs onto the curtain. Opposite entrances
// face one another across a 3.4 m lane. The next cross street is always open.
for (const [start, north, south] of [
  [-47, [8333, 8338, 8335], [8336, 8332, 8334]],
  [27.65, [8322, 8320, 8326], [8327, 8323, 8325]],
]) {
  for (let i = 0; i < 3; i++) {
    const left = i > 0,
      right = i < 2
    const upper = plot(north[i], 'house-tall', start + 6.4 * i, -14.2, true, true)
    const lower = plot(south[i], 'house-tall', start + 6.4 * i, start > 0 ? -4.12 : -3.7, false, true)
    Object.assign(upper, { joinLeft: left, joinRight: right, index: i })
    Object.assign(lower, { joinLeft: right, joinRight: left, index: i + 1 })
  }
  path(start - 5.9, -8.95, start + 18.9, -8.95, 3.15)
}
garden(8337, -38, 15.6, false, 'house-tall')
garden(8319, 30.7, 15.3, false)
garden(8321, 42.8, 17.9, false, 'house-tall')
garden(8324, 59, -4, true)

curtain(true, -17.48, -56, 9, [
  [-28, 3.6],
  [-0.8, 7.2],
])
curtain(false, -56, -17.48, 26, [
  [-9, 3.2],
  [-0.65, 8.6],
  [19, 3.6],
])
curtain(true, 26, -56, 13, [
  [-30, 3.6],
  [-2.95, 9.5],
])
// Include the eastern workshops and gardens inside the outer defences.
// The bridge itself is an open link between the two banks.
curtain(false, 65.5, -18, 29, [
  [-12, 3.6],
  [6.9, 3.8],
  [16.5, 9.5],
])
curtain(true, -28.35, 23, 51, [[46.7, 3.6]])

// Paving through the market, past the gates and over the bridge at Z 3.
path(-0.9, -31, 0, 0, 5.8)
path(0, 0, 0, 22, 5.4)
path(0, 22, -6, 31, 4.6)
path(0, 22, 0, 27.5, 2.4)
path(-65, -4.25, -49, 1.6, 5.6)
path(-49, 1, -28, 3, 5.6)
path(-28, 3, -15, 0, 5.6)
path(-15, 0, 0, 0, 5.6)
path(0, 0, 8, 3, 5.6)
path(8, 3, 42, 3, 5.6)
path(42, 3, 66, 17, 5.6)
path(42, 3, 64, -25, 4.4)
path(-54, -9, -61, -9, 2.6)
path(-52, -9, -52, 1, 2.6)
path(-27, -23, -28, -17.48, 2.4)
path(-28, -17.48, -29.1, 3, 2.9)
path(-29.1, -9, -28, -9, 2.8)
path(-61, 19, -45, 19, 2.8)
path(-45, 19, -45, 4, 2.8)
path(-30, 31, -30, 15, 2.8)
path(-30, 15, -30.8, 5, 2.8)
path(-49, 5, -28, 5, 2.8)
path(-18, 12.3, 0, 12.3, 2.6)
path(19, -9, 24, -9, 2.8)
path(21.3, 19, 24.93, 19, 2.6)
path(24.93, 19, 24.93, 6, 2.1)
path(24.93, 6, 48, 9, 2.8)
path(46.7, -9, 46.7, 1, 3)
path(59, 3, 58, 12, 3)
path(46.7, -31, 46.7, -9, 2.8)
path(53.8, -12, 67, -12, 2.45)
path(58.6, 6.9, 67, 6.9, 2.45)

for (const z of [0.12, 5.88]) solid(river(3), z, 10.2, 0.19, 1.3, 'rail')

// Lanterns flank the square, the two lanes and the west gate.
export const lamps = [
  [-54.1, -3.1],
  [-53, 5],
  [-29.9, -11.2],
  [-29.9, -6.7],
  [-7.4, -5.7],
  [8, -2.8],
  [12.8, 7.4],
  [45, -11.6],
  [45, -6.6],
]
for (const [x, z] of lamps) solid(x, z, 0.24, 0.24, 3, 'lamp')

export const stops = [
  { x: -31.0, z: -8.95, yaw: -Math.PI / 2 },
  { x: -40, z: 4.7, yaw: 0.46 },
  { x: -62, z: -3, yaw: 1.2 },
  { x: -2, z: 3, yaw: -2.45 },
  { x: 13, z: 3, yaw: Math.PI / 2 },
  { x: -36.4, z: 31.35, yaw: 2.55, pitch: 0.115 },
]

export function free(x, z, r = 0.34) {
  if (x < -66 || x > 67 || z < -31 || z > 32) return false
  if (Math.abs(x - river(z)) < riverWidth(z) + r && Math.abs(z - 3) > 2.8 - r) return false
  for (const b of blocks) {
    const dx = Math.abs(x - b.x) - b.width / 2
    const dz = Math.abs(z - b.z) - b.depth / 2
    if (dx < r && dz < r && Math.max(dx, 0) ** 2 + Math.max(dz, 0) ** 2 < r * r) return false
  }
  return true
}
