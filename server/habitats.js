import { bank, biome, road, trails } from '../client/land.js'
import { zones } from '../client/provinces.js'
import { fauna } from '../client/bestiary.js'
import { clear, nearby, dist, portals, random, safe } from '../client/world.js'

// Sampled road vertices are at most a few metres apart. The extra margin
// protects the bends in between as well as both shoulders of the road.
const vertices = trails.flat().map(([x, z]) => ({ x, z }))
export const offRoad = (p, r = 14) =>
  road(p.x, p.z) > 2 && !vertices.some((q) => Math.abs(p.x - q.x) < r + 1 && dist(p, q) < r + 1)
const territories = {
  wolf: [
    [-43, -44],
    [-88, 9],
    [-202, -107],
    [-581, -99],
    [-534, -289],
    [-397, -315],
  ],
  wyrm: [
    [-147, -334],
    [57, -246],
    [-89, -437],
    [216, -535],
    [-564, -404],
  ],
  fox: [
    [-29, 45],
    [-87, 19],
    [-394, -176],
  ],
  bear: [
    [-63, 36],
    [-143, -43],
    [-560, -265],
    [-448, -284],
  ],
  stag: [
    [-113, -5],
    [59, 64],
    [-577, -103],
    [-499, -308],
  ],
  owl: [
    [-235, -325],
    [85, -412],
    [-334, -604],
    [-499, -430],
  ],
  hare: [
    [-24, 152],
    [71, 260],
    [182, 257],
  ],
  boar: [
    [-91, 289],
    [80, 166],
    [159, 224],
    [10, 230],
  ],
  crab: [
    [296, 112],
    [82, 303],
    [-151, 332],
    [-416, 326],
  ],
  scorpion: [
    [174, -101],
    [258, 5],
    [198, 130],
  ],
  toad: [
    [-277, 12],
    [-298, 207],
    [-571, 173],
    [-420, 9],
    [-459, 272],
  ],
  treant: [
    [-317, 37],
    [-258, 251],
    [-564, 50],
    [-366, 253],
    [-623, 174],
  ],
  harpy: [
    [258, -96],
    [192, 34],
    [140, -55],
  ],
  cobra: [
    [285, -36],
    [-69, 307],
    [-343, 325],
    [260, 314],
  ],
  troll: [
    [-187, -187],
    [151, -316],
    [-421, -586],
    [56, -560],
    [-604, -524],
  ],
}
export function organize(db) {
  if (db.habitats) return
  db.habitats = 1
  const stock = (p) =>
    !p.version &&
    !p.rangeId &&
    /^(a\d+|wild-.*)$/.test(p.id) &&
    p.id !== 'a0' &&
    p.id !== 'a1' &&
    Object.hasOwn(territories, p.type)
  const roster = db.spawns.filter((p) => !stock(p))
  const taken = [...roster]
  for (const p of roster) if (!p.version && p.id.startsWith('orc-')) p.seconds = Math.max(p.seconds, 210)
  const roll = random(9172)
  const keep = new Set(roster)
  for (const [type, centres] of Object.entries(territories)) {
    const pool = db.spawns.filter((p) => stock(p) && p.type === type)
    const region = fauna[type]?.habitat || (type === 'wyrm' ? 'frost' : 'wood')
    for (const [index, [cx, cz]] of centres.entries()) {
      const limit = Math.min(type === 'wolf' ? 6 : 4, Math.ceil(pool.length / (centres.length - index)))
      let centre
      for (let j = 0, n = 0; j < 800 && n < limit; j++) {
        const r = centre ? 5 + roll() * 14 : Math.sqrt(j) * 3.3,
          a = roll() * Math.PI * 2
        const x = (centre?.x ?? cx) + Math.sin(a) * r,
          z = (centre?.z ?? cz) + Math.cos(a) * r
        const pos = { x, z }
        if (
          biome(x, z) !== region ||
          bank(x, z) < 1.5 ||
          safe(pos) || !clear(pos, nearby(pos, db.homes), 0.66) ||
          zones.some((q) => dist(q, pos) < q.r + 14) ||
          portals.some((q) => dist(q, pos) < 9) ||
          !offRoad(pos) ||
          taken.some((q) => Math.abs(q.x - x) < 5 && dist(q, pos) < 5)
        )
          continue
        const p = pool.shift()
        Object.assign(p, pos, { rangeId: type + '-' + index, seconds: 180 + Math.floor(roll() * 181) })
        keep.add(p)
        taken.push(p)
        centre ??= pos
        n++
      }
    }
  }
  db.spawns = db.spawns.filter((p) => keep.has(p))
}
