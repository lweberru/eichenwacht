import { depthAt, depths } from './depths.js'

// Places are also used by the server, so the warning in the HUD matches the encounters.
export const camps = [
  { id: 'thorn', name: 'Dornenwacht', x: 24, z: 116, level: 2, color: 0xb33823 },
  { id: 'ash', name: 'Aschenzähne', x: 214, z: -156, level: 3, color: 0xa94709 },
  { id: 'winter', name: 'Frostbrecher', x: -164, z: -284, level: 4, color: 0x345693 },
]
export const bastions = [
  {
    id: 'nebelfeste',
    name: 'Nebelfeste',
    kind: 'Geisterschloss',
    x: -400,
    z: -160,
    level: 3,
    color: 0x56c8e0,
    roster: [
      ['dreadKnight', 0, -2.2],
      ['wraith', -4.2, 2.2],
      ['wraith', 4.2, 2.2],
      ['skeleton', -2.6, 5.8],
      ['skeleton', 2.6, 5.8],
    ],
  },
  {
    id: 'nachtschatten',
    name: 'Nachtschatten',
    kind: 'Dunkelelfen-Dorf',
    x: -430,
    z: 220,
    level: 3,
    color: 0x9b5be8,
    roster: [
      ['drowMage', 0, -1.5],
      ['drowBlade', -4.2, 1.8],
      ['drowBlade', 4.2, 1.8],
      ['drowScout', -3.0, -5.0],
      ['drowScout', 3.0, -5.0],
    ],
  },
  {
    id: 'aschenzirkel',
    name: 'Aschenzirkel',
    kind: 'Kultistenfeste',
    x: -240,
    z: 160,
    level: 2,
    color: 0xd94f2b,
    roster: [
      ['cultist', 0, -2.4],
      ['cultist', -3.8, 1.8],
      ['cultist', 3.8, 1.8],
      ['wraith', -2.8, -4.4],
      ['toad', 3.4, 5.2],
    ],
  },
]
export const campAt = (p) => camps.find((c) => Math.hypot(c.x - p.x, c.z - p.z) < 15)
export const bastionAt = (p) => bastions.find((b) => Math.hypot(b.x - p.x, b.z - p.z) < 18)
export const startingRadius = 85
export const frontier = ['', 'Leicht', 'Mittel', 'Schwer', 'Extrem']
export function danger(p) {
  const d = depthAt(p)
  if (d) return d === depths[0] ? 2 : d.theme === 'cavern' ? 3 : 4
  const r = Math.hypot(p.x, p.z)
  return (
    campAt(p)?.level ??
    bastionAt(p)?.level ??
    (r < startingRadius ? 1 : r < 210 ? 2 : r < 300 ? 3 : 4)
  )
}
export function buildBastions(add) {
  for (const b of bastions) {
    const put = (type, x, z, r, a = 0, s = 1) =>
      Object.assign(add(type, b.x + x, b.z + z, r, a, s), { bastion: b.id, style: b.id === 'nachtschatten' ? 1 : b.id === 'aschenzirkel' ? 2 : 0 })
    if (b.id === 'nebelfeste') {
      put('keep', 0, -6.5, 3.1)
      put('wall', -6.8, -3.5, 1.6, 0.35)
      put('wall', 6.8, -3.5, 1.6, -0.35)
      put('wall', -6.5, 3.2, 1.5, 1.2)
      put('wall', 6.5, 3.2, 1.5, -1.2)
      put('brazier', -2.8, 1.2, 0.8)
      put('brazier', 2.8, 1.2, 0.8)
      put('cache', 0, -2.5, 0)
    } else if (b.id === 'nachtschatten') {
      // Unprotected dark elf settlement with non-functional houses & moon altar
      put('drowHouse', -6.8, -4.8, 2.35, 0.4)
      put('drowHouse', 6.8, -4.8, 2.35, -0.4)
      put('drowHouse', 0, -8.5, 2.55, 0)
      put('drowHouse', -7.2, 3.4, 2.1, 1.15)
      put('drowAltar', 0, 0.5, 1.25)
      put('cache', 4.6, 3.8, 0, -0.5)
    } else if (b.id === 'aschenzirkel') {
      put('drowAltar', 0, 0, 1.15)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3
        // The western stone used to intersect the lodge's entrance.
        const radius = i === 3 ? 4.1 : 7.6
        put('monolith', Math.sin(a) * radius, Math.cos(a) * radius, 0.95, a)
      }
      put('lodge', -6.2, -5.8, 2.1, 0.5)
      put('lodge', 6.2, -5.8, 2.1, -0.5)
      put('cache', 0, -4.2, 0)
    }
  }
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
