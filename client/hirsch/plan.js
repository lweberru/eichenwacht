// Local metres, seen from the southern door. Keep seat and story IDs intact.
import { hall, seats, company } from '../tavern.js'
export const bar = { x: -5.25, z: -4.6, radius: 3.58 }
export const tables = [
  [-8.6, 2.1],
  [-3.72, 4.2],
  [3.9, 3.8],
  [9.9, 1.9],
  [-8.75, 7.36],
]
export const pillars = [
  [-10.15, -1.92],
  [-1.03, -1.92],
  [1.42, -2.35],
  [9.85, -2.35],
  [-11.9, 4.1],
  [-6.36, 4.1],
  [6.55, 4.1],
  [11.9, 4.1],
]
export const places = seats.map(({ a, place }, i) => {
  if (i < 7) {
    const t = (i - 3) * 0.417
    return { place, x: bar.x + 4.22 * Math.sin(t), z: bar.z + 4.22 * Math.cos(t), a: t + Math.PI }
  }
  const [x, z] = tables[Math.floor((i - 7) / 4)]
  return { place, x: x - 1.51 * Math.sin(a), z: z - 1.51 * Math.cos(a), a }
})
const stage = [
  [2.65, -4.06, 0.12],
  [5.66, -5.24, 0],
  [7.98, -4.38, -0.38],
  [6.96, -4.08, -0.32],
  [4.34, -3.48, -0.18],
]
export const troupe = company.map((p, i) => {
  if (p.seat != null) return { ...p, ...places[p.seat] }
  const [x, z, a] = stage[i - 12]
  return { ...p, x, z, a }
})
// x, z, heading from north, elevation angle
export const views = {
  Eingang: [0, 9.08, 0, 0.093],
  Tresen: [-1.68, 1.86, 0.648, 0.216],
  Bühne: [4.8, 1.18, -0.067, 0.06],
  Kamin: [-7.5, -0.35, 1.86, 0],
  'Tisch 5': [-6.64, 8.38, 1.087, -0.152],
}
export const friends = [
  [-0.84, -5.72],
  [-0.32, -6.78],
]
const circles = [
  ...friends.map(([x, z]) => [x, z, 0.39]),
  [bar.x, bar.z, bar.radius],
  ...tables.map(([x, z]) => [x, z, 1.06]),
  ...pillars.map(([x, z]) => [x, z, 0.48]),
  ...places.map((s) => [s.x, s.z, 0.38]),
  [8.36, 5.63, 0.93],
]
const boxes = [
  [-9.1, -1.34, -10, bar.z],
  [1.32, 10, -10, -1.65],
  [-13.1, -11.46, -1.2, 2.4],
  [-11.97, -6, 9, 10],
  [10.8, 13.1, -9.6, -4.3],
  [10.8, 13.1, 6.3, 9.85],
]
export function clear(x, z) {
  const edge = 0.27
  if (Math.abs(x) > hall.w - 0.56 || Math.abs(z) > hall.d - 0.62) return false
  for (const [u, v, r] of circles) if ((x - u) ** 2 + (z - v) ** 2 < (r + edge) ** 2) return false
  for (const [l, r, n, s] of boxes) if (x > l - edge && x < r + edge && z > n - edge && z < s + edge) return false
  return true
}
export function move(p, dx, dz) {
  // Subdivide long frames, then slide along furniture.
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.075)
  for (let i = 0; i < steps; i++) {
    if (clear(p.x + dx / steps, p.z)) p.x += dx / steps
    if (clear(p.x, p.z + dz / steps)) p.z += dz / steps
  }
}
