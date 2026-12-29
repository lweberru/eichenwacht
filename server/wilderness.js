import { biome, bank } from '../client/land.js'
import { depthAt, species } from '../client/depths.js'
import { zones } from '../client/provinces.js'
import { districtAt, inYard } from '../client/townPlans.js'
import { clear, nearby, dist, portals, random, safe } from '../client/world.js'
import { offRoad } from './habitats.js'

const packs = {
  frost: [
    ['wyrm', 2],
    ['bat', 3],
    ['troll', 2],
  ],
  bog: [
    ['toad', 3],
    ['treant', 2],
    ['croc', 2],
  ],
  steppe: [
    ['harpy', 2],
    ['scorpion', 3],
    ['orc', 3],
  ],
  beach: [
    ['crab', 3],
    ['cobra', 2],
  ],
  orchard: [
    ['boar', 3],
    ['boar', 2],
  ],
  wood: [
    ['wolf', 3],
    ['bear', 2],
    ['spider', 3],
  ],
}

export function landEnemy(p) {
  return !!species[p.type]?.dmg && !species[p.type].aquatic && !depthAt(p)
}

function distance2(a, b) {
  return (a.x - b.x) ** 2 + (a.z - b.z) ** 2
}

// One pass per world. Pick widely separated clearings, leaving admin edits and deleted points alone.
export function fillWilderness(db) {
  if (db.wildernessVersion) return
  db.wildernessVersion = 1
  if (db.spawns.some((p) => p.id.startsWith('glade-'))) return
  const enemies = db.spawns.filter(landEnemy)
  if (!enemies.some((p) => /^(swarm-|pack-|wild-)/.test(p.id))) return
  const total = (list) => list.reduce((sum, p) => sum + p.count, 0)
  let remaining = Math.min(Math.round(total(enemies) * 0.2), 1200 - total(db.spawns))
  if (remaining <= 0) return
  const roll = random(921641)
  const candidates = []
  for (let x = -635; x < 340; x += 22)
    for (let z = -635; z < 340; z += 22) {
      const p = { x: x + roll() * 14, z: z + roll() * 14 }
      const region = biome(p.x, p.z)
      if (
        !packs[region] ||
        Math.hypot(p.x, p.z) < 80 ||
        bank(p.x, p.z) < 4 ||
        safe(p) ||
        districtAt(p) ||
        inYard(p.x, p.z, 6)
      )
        continue
      if (zones.some((q) => dist(q, p) < q.r + 24) || portals.some((q) => dist(q, p) < 18) || !offRoad(p, 18))
        continue
      if (db.spawns.some((q) => distance2(q, p) < 18 ** 2) || !clear(p, nearby(p, db.homes), 3)) continue
      let gap = Infinity
      for (const q of enemies) gap = Math.min(gap, distance2(q, p))
      if (gap >= 24 ** 2) candidates.push({ p, region, gap })
    }
  const used = {}
  const ids = new Set(db.spawns.map((p) => p.id))
  while (remaining > 0) {
    let best,
      score = 0
    for (const c of candidates) {
      // Start with four clearings per habitat, then favour larger gaps with diminishing returns.
      const visits = used[c.region] || 0
      const value = (visits < 4 ? 1e6 * (4 - visits) : 0) + Math.min(c.gap, 100 ** 2) / (1 + visits)
      if (c.gap >= 24 ** 2 && value > score) {
        best = c
        score = value
      }
    }
    if (!best) break
    const { p, region } = best
    const n = used[region] || 0
    const [type, size] = packs[region][n % packs[region].length]
    used[region] = n + 1
    const count = Math.min(size, remaining)
    const id = 'glade-' + region + '-' + n
    if (ids.has(id)) continue
    db.spawns.push({ ...p, id, type, count, seconds: 195 + Math.floor(roll() * 61), rangeId: id })
    remaining -= count
    for (const c of candidates) c.gap = Math.min(c.gap, distance2(c.p, p))
  }
}
