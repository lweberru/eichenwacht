import { depthAt, depths } from './depths.js'

// Places are also used by the server, so the warning in the HUD matches the encounters.
export const camps = [
  { id: 'thorn', name: 'Dornenwacht', x: 24, z: 116, level: 2, color: 0xb33823 },
  { id: 'ash', name: 'Aschenzähne', x: 214, z: -156, level: 3, color: 0xa94709 },
  { id: 'winter', name: 'Frostbrecher', x: -164, z: -284, level: 4, color: 0x345693 },
]
export const campAt = (p) => camps.find((c) => Math.hypot(c.x - p.x, c.z - p.z) < 15)
export const startingRadius = 85
export const frontier = ['', 'Leicht', 'Mittel', 'Schwer', 'Extrem']
export function danger(p) {
  const d = depthAt(p)
  if (d) return d === depths[0] ? 2 : 4
  const r = Math.hypot(p.x, p.z)
  return campAt(p)?.level ?? (r < startingRadius ? 1 : r < 210 ? 2 : r < 300 ? 3 : 4)
}
export function outposts(add) {
  for (const [i, c] of camps.entries()) {
    function build(type, x, z, r, a = 0) {
      const o = add(type, c.x + x, c.z + z, r, a)
      o.style = i
      return o
    }
    build('lodge', 0, -4.9, 2.38)
    build('lodge', -5.22, -0.86, 1.92, 1.18).s = 0.8
    build('watch', 5, -1.7, 1.59, -0.34)
    build('brazier', 0, 0.4, 0.87)
    build('cache', 2.52, -3.65, 0, -0.7)
    for (const side of [-1, 1]) {
      build('standard', side * 2.35, 6, 0.35)
      // Individual stakes keep the centre gate open.
      for (let j = 0; j < 7; j++) build('stake', side * (2.94 + j * 0.48), 5.87 - j * 0.25, 0.24)
    }
  }
}
