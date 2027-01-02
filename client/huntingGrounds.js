import { bank, biome, outside, road } from './land.js'
import { ground } from './relief.js'

// Surveyed in the shared terrain, including the 32 m quake and space beyond it.
// Six broad gaps in each irregular rim, rotated differently in each clearing.
export const huntingGrounds = [
  [-338, 296, 10], [-266, 266, 35],          // Irrlichtermoor
  [-580, -298, 20],                          // Nachtforst
  [266, -120, 45],                          // Kupfersteppe
  [-270, -376, 30], [-110, -588, 5],        // Silberwiese, Glasland
  [254, -564, 0], [246, -422, 25],          // Firnküste
  [-536, -450, 15], [-438, -424, 50],       // Schneewüste
].map(([x, z, degrees]) => ({ x, z, angle: degrees * Math.PI / 180 }))

export const fightingRadius = 24
export const retreatRadius = 38

function obstructs(p, center) {
  const x = p.x - center.x, z = p.z - center.z
  const d = Math.hypot(x,z)
  if (d < fightingRadius + p.r) return true
  if (d > retreatRadius + 2.5 + p.r) return false
  const sector = Math.PI / 3
  const angle = Math.atan2(z,x) - center.angle
  return d * Math.abs(Math.sin(angle - Math.round(angle / sector) * sector)) < 2.5 + p.r
}

// Run once, before the collision, cover and gathering indices are built.
// Preserve the nodes and their stable harvest IDs. Never clear a live scene.
export function openGrounds(objects, creatures, random) {
  const roll = random(73169)
  for (const center of huntingGrounds) {
    const local = objects.filter(o => Math.abs(o.x-center.x) < 53 && Math.abs(o.z-center.z) < 53)
    for (const o of local) {
      if ((o.type !== 'tree' && o.type !== 'rock') || !obstructs(o,center)) continue
      const habitat = biome(o.x,o.z)
      for (let i = 0; i < 160; i++) {
        const a = roll() * Math.PI * 2
        const d = 27 + roll() * 14
        const x = center.x + d * Math.cos(a), z = center.z + d * Math.sin(a)
        const p = { x, z, r:o.r }
        if (huntingGrounds.some(site => obstructs(p, site)) || outside(p,4) || biome(x,z) !== habitat ||
            bank(x,z) < 3 || road(x,z) < 2.8 ||
            Math.hypot(ground(x+1,z)-ground(x,z), ground(x,z+1)-ground(x,z)) > .28 ||
            local.some(q => (x-q.x)**2 + (z-q.z)**2 < (q.r + o.r + 1.65)**2) ||
            creatures.some(q => (x-q.x)**2 + (z-q.z)**2 < 16)) continue
        Object.assign(o, {x,z})
        break
      }
    }
  }
}
