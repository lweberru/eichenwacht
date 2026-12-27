import { bank, road, trails } from './land.js'
import { settlements, ports, wards, zones, venues } from './provinces.js'

// Metres east and south of each town centre. The first pair marks the
// council square, the second the clock tower. Streets meet the coach roads
// without adding shortcuts to the long-distance route graph.
const plans = [
  // Lichtfurt: a riverside lane, the mill green and a fork beyond the bridge.
  [
    [-7, 9, -14, 12],
    [
      [-16, -1, -9, 0, -7, 9, 0, 10, 10, 10, 13, 8, 13, 2],
      [-1, 0, -2, -9, -3, -17],
      [0, -9, 8, -9, 10, -4],
      [-51, 1, -48, 7, -39, 8, -31, 6, -26, 2],
      [-44, 8, -44, 16],
      [26, 2, 26, -9, 37, -9, 47, -5, 48, 2],
      [34, -9, 34, 3, 34, 12, 45, 13, 54, 8],
      [45, 13, 45, 21],
    ],
  ],
  // Frostwacht: two narrow stepped terraces along the pass.
  [
    [-12, 0, -19, 1],
    [
      [-19, -10, -17, -5, -12, 0, 0, 1, 0, 9, 9, 9, 17, 5, 17, 0],
      [0, 7, -12, 6, -16, 14],
      [-37, -10, -36, -20, -23, -22, -21, -10],
      [-40, -8, -34, -2, -24, -2, -19, -7],
      [21, 10, 31, 6, 40, 13, 32, 22, 23, 23, 19, 14, 21, 10],
      [31, 6, 30, 18],
    ],
  ],
  // Dornhafen: long quay parallel to the coast and two warehouse courts.
  [
    [10, 14, 17, 14],
    [
      [-16, 0, -15, 8, -14, 18, -4, 19, 10, 16, 10, 14, 10, 9, 16, 6, 16, 0],
      [0, 0, 0, 6, 10, 8],
      [10, 0, 11, -11, 6, -18, -7, -19, -17, -22],
      [-32, -24, -31, -34, -19, -36, -10, -29, -17, -22, -25, -15, -32, -24],
      [-22, -34, -22, -23],
      [-5, 24, 6, 28, 4, 41, -9, 45, -21, 41, -20, 31, -6, 33],
      [-9, 33, -9, 55],
    ],
  ],
  // Goldhain: a promenade and two side walks frame the palace gardens.
  [
    [0, 17, 0, 25],
    [
      [0, 0, -10, 0, -10, -9, -18, -9, -26, -9, -26, 12, -18, 12, -10, 12, -10, 0],
      [-18, -10, -18, -2, -21, 1, -21, 4, -18, 7, -18, 12, -12, 18, 0, 17, 14, 17, 22, 11, 21, 2],
      [-18, -2, -15, 1, -15, 4, -18, 7],
      [0, 0, 0, 17],
      [0, 17, -8, 24, -7, 32],
      [7, -6, 8, -19, 21, -19, 23, -7, 21, 2],
      [8, -6, 0, -6],
      [-26, 2, -42, 2, -56, -1, -55, -12, -39, -14, -26, -9],
      [-27, 12, -41, 15, -55, 10, -56, -1],
      [-41, 15, -42, 2, -39, -14],
      [-26, -9, -30, -24, -23, -30, -10, -30, -4, -22, -5, -14],
      [-30, -24, -31, -38, -20, -46, -9, -43, -10, -30],
      [18, 15, 29, 14, 30, 28, 44, 31, 54, 22, 51, 8, 41, 6, 40, 18, 30, 18],
      [40, 18, 44, 31],
      [14, 17, 16, 28, 30, 28],
    ],
  ],
  // Falkenfels: the council hall looks down between the two pass roads.
  [
    [0, -9, 0, -15],
    [
      [-14, 8, -14, -2, -4, -4, 0, -9, 6, -6, 9, -3, 10, 0],
      [0, -9, 0, 1],
      [-45, 5, -45, -4, -34, -6, -25, -2, -24, 8],
      [-44, 5, -48, 13, -39, 19, -28, 16, -24, 8],
      [13, 39, 23, 33, 35, 41, 28, 53, 14, 47, 13, 39],
      [23, 33, 23, 49],
    ],
  ],
  // Weidenbrück: the sawyers' lane follows a long, bent village green.
  [
    [-12, 5, -17, 12],
    [
      [0, 0, -1, -9, -9, -12, -20, -9, -20, 1],
      [-1, -9, 0, -20, 10, -16, 16, -8, 15, 0],
      [-12, 2, -12, 10, -8, 18, 5, 18, 15, 12, 15, 0],
      [0, 0, -4, 9, -3, 18],
      [-2, 8, 15, 8],
    ],
  ],
  // Hochquell: a horseshoe enclosing the spring.
  [
    [10, -6, 17, -6],
    [
      [0, 0, 7, -1, 10, -6, 7, -16, -5, -19, -14, -13],
      [-9, -7, -19, -3, -17, 9, -9, 12],
      [10, -6, 11, 7, 6, 14, -4, 14, -9, 12],
      [0, 0, 3, 8, 11, 7, 21, 6],
    ],
  ],
]

export const lanes = [],
  plazas = []
export const park = { x: -140, z: 214.5 }
const key = (x, z) => Math.floor(x / 10) * 256 + Math.floor(z / 10)
const grid = new Map()
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

function index(s) {
  const d = s.r + 0.9
  for (let i = Math.floor((Math.min(s.x, s.u) - d) / 10); i <= Math.floor((Math.max(s.x, s.u) + d) / 10); i++)
    for (let j = Math.floor((Math.min(s.z, s.v) - d) / 10); j <= Math.floor((Math.max(s.z, s.v) + d) / 10); j++) {
      const k = i * 256 + j
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(s)
    }
}
export function margin(s, x, z) {
  const a = x - s.x,
    b = z - s.z
  const t = Math.max(0, Math.min(s.length, a * s.dx + b * s.dz))
  return Math.hypot(a - t * s.dx, b - t * s.dz) - s.r
}
export function pavingAt(x, z, extra = 0) {
  const list = grid.get(key(x, z))
  if (!list) return
  let best,
    edge = extra
  for (const s of list) {
    const d = margin(s, x, z)
    if (d <= edge) {
      best = s
      edge = d
    }
  }
  return best
}
function line(city, x, z, u, v, r, kind) {
  const length = Math.hypot(u - x, v - z)
  const s = { city, x, z, u, v, r, kind, length, dx: (u - x) / (length || 1), dz: (v - z) / (length || 1) }
  if (length) lanes.push(s)
  else plazas.push(s)
  index(s)
}

function pave() {
  for (const [city, [[x, z], paths]] of plans.entries()) {
    const t = settlements[city]
    line(city, t.x, t.z, t.x, t.z, [8.6, 8.9, 9.1, 9.3, 8.8, 8, 8][city], 'market')
    line(city, t.x + x, t.z + z, t.x + x, t.z + z, city === 3 ? 6.4 : 5, 'council')
    for (const path of paths)
      for (let j = 2; j < path.length; j += 2)
        line(
          city,
          t.x + path[j - 2],
          t.z + path[j - 1],
          t.x + path[j],
          t.z + path[j + 1],
          city === 3 ? 1.48 : 1.32,
          'lane'
        )
  }
  for (const [i, t] of ports.entries()) {
    if (!i) continue
    const path =
      i === 3
        ? [-12, 0, -4, -3, 0, 0, 5, 4, -1, 7, -9, 5, -12, 0]
        : [-13, 0, -10, -9, 0, -10, 0, 0, -5, 6, -13, 4, -13, 0]
    for (let j = 2; j < path.length; j += 2)
      line(6 + i, t.x + path[j - 2], t.z + path[j - 1], t.x + path[j], t.z + path[j + 1], 1.4, 'lane')
  }
  // Draw only the dry sections of the existing roads inside the walls.
  const districts = [...settlements, ...wards, ...ports]
  for (const path of trails)
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [u, v] = path[j]
      const t = districts.find((t) => Math.hypot(t.x - (u + x) / 2, t.z - (v + z) / 2) < t.r)
      if (!t || bank(x, z) < 1.9 || bank(u, v) < 1.9 || (x === u && z === v)) continue
      const city = t.i ?? (t.dock ? 6 + t.dock : t.dock === 0 ? 2 : settlements.indexOf(t))
      line(city, x, z, u, v, 1.8, 'road')
    }
}

// Both the quest giver and the lamplighter use the same short patrol.
export function marketWalk(t, slot) {
  const [x, z] = [[2.25, 0], [-3, 5], [-4.3, 1.3]][slot]
  return { x: t.x + x, z: t.z + z, radius: 1.25 }
}

// Original market plots predate the paved post roads. Adjust them only after
// seeding, before laying out the neighbouring plots, entrances and lanterns.
// World metres: old x/z, new x/z, optionally the new direction of the door.
const frontages = [
  [-4.4, -3.3, -4.9, -4], [6.6, -4.9, 6.3, -4.7],
  [3.3, -14, 4.7, -14.2], [-15, 4, -14.6, 5],
  [-62, -276, -60.9, -278.5, -0.75], [-73, -252, -72.9, -251.5],
  [218, 79, 218.3, 77.9, -0.28], [222, 98, 220.8, 97.5], [232, 98, 232.8, 98],
  [-119, 200, -119.6, 196.1, -1.05], [-118, 215, -117.7, 216.3],
  // Falkenfels: the bakery and inn face the approach on opposite sides.
  [-248, -59, -247.3, -62.6, -1.32], [-260, -60, -259.6, -58.7, 2.45],
  [-248, -73, -242.1, -66], [-260, -69, -260.5, -69.9],
  [10, 6, 9.7, 6.7], [-83, -262, -83.7, -261.1], [-320, -505, -320.7, -505.6],
]

function townEntrances(fixed) {
  for (const [u, v, x, z, a] of frontages) {
    const plot = fixed.find(o => o.x === u && o.z === v)
    Object.assign(plot, { x, z, a: a ?? plot.a })
  }
  const piers = []
  for (const gate of fixed.filter(o => o.type === 'arch')) {
    // Select the southern approach, then centre and rotate on its actual tangent.
    const [city, x, z] = gate.title === 'Adlertor' ? [4, -250, -54.4] : [1, -64, -249]
    const roads = lanes.filter(l => l.city === city && l.kind === 'road')
    const s = roads.reduce((a, b) => margin(a, x, z) < margin(b, x, z) ? a : b)
    const d = Math.max(0, Math.min(s.length, (x - s.x) * s.dx + (z - s.z) * s.dz))
    const sign = Math.sign(s.dz)
    Object.assign(gate, {
      x: s.x + d * s.dx, z: s.z + d * s.dz, a: Math.atan2(sign * s.dx, sign * s.dz), r: 0,
    })
    for (const side of [-1, 1]) piers.push({
      x: gate.x + side * 3.4 * Math.cos(gate.a),
      z: gate.z - side * 3.4 * Math.sin(gate.a),
      r: 1.13,
    })
  }
  fixed.push(...piers)
  return piers
}

// Preserve all original object IDs, especially those used by room saves,
// story objectives, vendors and harvest timers. Do this after world seeding.
export function buildStreets(objects, add) {
  pave()
  const areas = [...settlements, ...wards, ...ports.slice(1)]
  const cityOf = (t) => t.i ?? (t.dock ? 6 + t.dock : settlements.indexOf(t))
  const inTown = (o) => zones.some((t) => distance(o, t) < t.r + 4)
  const local = objects.filter(inTown)
  // The original inn conversions have larger lots and already frame the
  // market. Only Goldhain's post stands inside the palace garden.
  const lamps = local.filter((o) => o.type === 'lamp')
  const movable = local.filter(
    (o) => o.type === 'district' || (o.kind === 'post' && o.station === 3) || (o.type === 'venue' && o.r < 3.7)
  )
  const resources = local.filter((o) => ['tree', 'rock', 'herb', 'cache', 'fence'].includes(o.type))
  const fixed = local.filter(
    (o) => o.r && o.type !== 'peak' && !movable.includes(o) && !lamps.includes(o) && !resources.includes(o)
  )
  function build(type, x, z, r, a = 0, style = 0) {
    const o = add(type, x, z, r, a)
    o.style = style
    fixed.push(o)
    return o
  }
  for (const [city, [[x, z, h, k]]] of plans.entries()) {
    const t = settlements[city]
    const hall = build('hall', t.x + h, t.z + k, 3.2, Math.atan2(x - h, z - k), city)
    venues.push(Object.assign(hall, { title: 'Rathaus von ' + t.name, kind: 'council', station: city }))
    if (city >= 5) {
      build('stall', t.x + (city === 5 ? -6 : -4), t.z + (city === 5 ? -4 : -5), 1.75, 0.35)
      build('well', t.x + (city === 5 ? 5 : -5), t.z + (city === 5 ? 4 : 3), 1.96)
    }
  }
  const piers = townEntrances(fixed)
  // Formal rose parterres flank the approach. Keep the centre of each walk
  // open, also at the split around the fountain.
  build('fountain', park.x, park.z, 1.63).title = 'Kronenbrunnen'
  for (const side of [-1, 1]) {
    for (const z of [-5, 5]) {
      build('parterre', park.x + 5.25 * side, park.z + z, 2.14, (-side * Math.PI) / 2, z > 0 ? 1 : 0)
    }
    build('seat', park.x + 5.55 * side, park.z, 1.08, (-side * Math.PI) / 2).title = 'Parkbank'
  }
  const inPark = (p) => Math.abs(p.x - park.x) < 9 && Math.abs(p.z - park.z) < 12
  const space = (p, r, gap) =>
    fixed.every((o) => Math.abs(p.x - o.x) > r + o.r + gap || distance(p, o) > r + o.r + gap)

  // Fit a frontage to a kerb, not just the nearest empty point. Buildings
  // keep their neighbourhood. Only tighten the setback on crowded blocks.
  const lots = areas.map((t) => {
    const city = cityOf(t)
    return { t, city, streets: lanes.filter((l) => l.city === city && margin(l, t.x, t.z) < t.r) }
  })
  for (const o of movable.sort((a, b) => b.r - a.r)) {
    const home = lots.reduce((a, b) => (distance(o, b.t) < distance(o, a.t) ? b : a))
    let best,
      score = Infinity
    for (const pass of [0, 1, 2]) {
      const r = pass === 2 && o.type === 'district' ? Math.min(2.1, o.r) : o.r
      for (const { t, city, streets } of lots) {
        if (city !== home.city || (!pass && t !== home.t)) continue
        for (const l of streets) {
          const setback = l.r + r + (pass ? 0.2 : 0.68)
          for (const side of [-1, 1])
            for (let d = Math.min(0.65, l.length / 2); d < l.length; d += 0.85) {
              const x = l.x + d * l.dx + side * l.dz * setback,
                z = l.z + d * l.dz - side * l.dx * setback
              const p = { x, z }
              const cost = distance(p, o) + (t === home.t ? 0 : 12) + (l.kind === 'road' ? 1.5 : 0)
              if (cost >= score || distance(p, t) > t.r - r * 0.52 || inPark(p) || !space(p, r, pass ? 0.3 : 0.9))
                continue
              if (road(x, z) < r - 0.2 || bank(x, z) < r + 0.75) continue
              if (
                streets.some((s) => margin(s, x, z) < r) ||
                plazas.some((s) => margin(s, x, z) < r - 0.65)
              )
                continue
              best = { x, z, r, a: Math.atan2(-side * l.dz, side * l.dx) }
              score = cost
            }
        }
      }
      if (best) break
    }
    if (!best) throw Error('Kein Gassenplatz für ' + o.id + ' in ' + home.t.name)
    Object.assign(o, best)
    fixed.push(o)
  }

  // Lay a short path from each threshold to its street, including the
  // pre-existing shops and the castle gate. Keep other doors out of it.
  const routes = [...lanes, ...plazas]
  for (const o of fixed) {
    if (!['venue', 'inn', 'palace', 'hall', 'district', 'tailor'].includes(o.type)) continue
    const gate = o.type === 'palace'
    const dx = Math.sin(o.a),
      dz = Math.cos(o.a)
    const x = o.x + dx * o.r,
      z = o.z + dz * o.r
    let choice,
      cost = Infinity
    for (const s of routes) {
      if (Math.abs(x - s.x) > 22 || Math.abs(z - s.z) > 22) continue
      const t = Math.max(0, Math.min(s.length, (x - s.x) * s.dx + (z - s.z) * s.dz))
      const u = s.x + t * s.dx,
        v = s.z + t * s.dz
      const d = Math.hypot(u - x, v - z)
      if (d < 0.01 || d - s.r > 5) continue
      const score = d - s.r + 2 * (1 - ((u - x) * dx + (v - z) * dz) / d)
      if (score >= cost) continue
      choice = { s, u, v, d }
      cost = score
    }
    if (!choice) continue
    const { s, u, v, d } = choice
    if (!gate && d < s.r - 0.42) continue
    const end = Math.min(1, 1 - (s.r - 0.38) / d)
    line(
      s.city,
      x - dx * 0.52,
      z - dz * 0.52,
      x + (u - x) * end,
      z + (v - z) * end,
      gate ? 2.45 : o.type === 'district' ? 0.77 : 1.04,
      'door'
    )
  }

  // A portal's return position is outside its collision disc. Keep that
  // landing, the respawn points and the short NPC walks free of street furniture.
  for (const o of objects)
    if (o.type === 'portal' && o.dest && inTown(o.dest)) fixed.push({ ...o.dest, r: 0.6 })
  for (const t of zones) fixed.push({ x: t.x, z: t.z, r: 0.5 })
  for (const t of settlements.slice(0, 5)) {
    for (const i of t === settlements[0] ? [0, 1, 2] : [0, 1]) {
      const { x, z, radius } = marketWalk(t, i)
      for (const dz of [-radius, 0, radius]) fixed.push({ x, z: z + dz, r: 0.5 })
    }
  }

  // A lantern stands on the verge, its bracket hanging over the street.
  // Preserve the 124 generated lantern slots before the dungeon chests.
  const placed = []
  const lanternSlots = lamps.length + 124
  function lantern(p, a, spacing) {
    if (
      placed.length >= lanternSlots ||
      piers.some(q => distance(q, p) < 2.4) ||
      placed.some((q) => distance(q, p) < spacing) ||
      !space(p, 0.26, 0.55) ||
      road(p.x, p.z) < 0.02 ||
      bank(p.x, p.z) < 1 ||
      lanes.some((s) => margin(s, p.x, p.z) < -0.16)
    )
      return
    const o = lamps.pop() || add('lamp', p.x, p.z, 0.26)
    Object.assign(o, p, { a })
    fixed.push(o)
    placed.push(o)
  }
  for (const s of plazas)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      lantern({ x: s.x + Math.sin(a) * s.r, z: s.z + Math.cos(a) * s.r }, a + Math.PI / 2, 6)
    }
  for (const l of lanes) {
    if (l.kind === 'door') continue
    for (let d = Math.min(0.8, l.length / 2); d < l.length; d += 8.7) {
      for (const side of [1, -1]) {
        const x = l.x + d * l.dx + side * l.dz * (l.r + 0.32),
          z = l.z + d * l.dz - side * l.dx * (l.r + 0.32)
        lantern({ x, z }, Math.atan2(-side * l.dx, -side * l.dz), 8.5)
      }
    }
  }

  // Trees, ore and old garden fences may now sit on a footpath. Replant
  // only the affected objects, keeping all harvest IDs and respawn timers.
  for (const o of resources) {
    const r = o.type === 'fence' ? 1.65 : o.r || 0.45
    function free(p) {
      return !inPark(p) && space(p, r, 0.38) && !pavingAt(p.x, p.z, Math.min(r, 0.9)) && road(p.x, p.z) > r
    }
    if (!free(o)) {
      for (let j = 1; j <= 900; j++) {
        const d = Math.sqrt(j) * 0.82
        const p = { x: o.x + d * Math.cos(2.4 * j), z: o.z + d * Math.sin(2.4 * j) }
        if (!free(p) || bank(p.x, p.z) < r + 0.6 || !zones.some((t) => distance(p, t) < t.r)) continue
        Object.assign(o, p)
        break
      }
    }
    fixed.push(o)
  }
  return piers
}

// Replace the preliminary lanes only after all seeded objects have their IDs.
export function layOutStreets(extra) {
  grid.clear()
  const keep = lanes.filter(s=>s.kind==='road'||(s.city!==0&&s.kind!=='door'))
  lanes.length=0
  lanes.push(...keep)
  const council=plazas.find(s=>s.city===0 && s.kind==='council')
  Object.assign(council,{x:-10,u:-10,z:12,v:12,r:3.3})
  for (const s of [...lanes,...plazas]) index(s)
  for(const [city,x,z,u,v,r,kind] of extra) if(Math.hypot(u-x,v-z)>.001) line(city,x,z,u,v,r,kind)
}
