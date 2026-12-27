import { ranges } from './martialGrounds.js'
import { bank, road } from './land.js'
import { settlements, ports, zones } from './provinces.js'
import { layOutStreets, lanes, plazas, pavingAt, margin } from './streets.js'
import { plots, blocks, paths, gardens, fences, walls, gateways, sizes } from './lichtfurtPlan.js'
import { parcels, links } from './townParcels.js'
import { ground, gradeSite } from './relief.js'

export const districts = [{ plots, gardens, fences, walls, gateways, blocks }]
const sites = [...settlements, ...ports.slice(1)]
const areas = new Map()
export const yards = [
  { x: -13, z: -26, hx: 7.75, hz: 5.2 },
  { x: -14.5, z: -50, hx: 5.5, hz: 18 },
  { x: 8, z: -21, hx: 3.3, hz: 3.25 },
  { x: -144, z: 205, hx: 2, hz: 3, city: 3 },
]
export function inYard(x, z, pad = 0) {
  return yards.find((b) => Math.abs(x - b.x) < b.hx + pad && Math.abs(z - b.z) < b.hz + pad)
}
const cell = (x, z) => Math.floor(x / 16) * 256 + Math.floor(z / 16)
export function districtAt(p) {
  const list = areas.get(cell(p.x, p.z))
  const yard = inYard(p.x, p.z)
  if (yard) return sites[yard.city || 0]
  return list?.find((o) => Math.abs(p.x - o.x) < o.hx + 2 && Math.abs(p.z - o.z) < o.hz + 2)?.site
}
export function overlaps(o, x, z, r) {
  if (!o.hx) return (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2
  const dx = Math.abs(o.x - x) - o.hx
  if (dx >= r) return false
  const dz = Math.abs(o.z - z) - o.hz
  return dz < r && Math.max(dx, 0) ** 2 + Math.max(dz, 0) ** 2 < r * r
}

export function installTownPlans(objects, add) {
  for (const b of yards.slice(0, 3)) gradeSite(b.x, b.z, b.hx + 1, b.hz + 1, 0, 3)
  const extras = paths
    .filter((p) => p.width < 4)
    .map(({ x, z, u, v, width }) => [0, x, z, u, v, width / 2, width < 2 ? 'door' : 'lane'])
  // Keep the real road curves, bridges and coach schedule. Connect the approaches
  // outside the old paving limit without crossing open river or dungeon mouths.
  extras.push(
    [0, -65, -4.25, -48, 1.6, 2.4, 'lane'],
    [0, 0, 18, 0, 23, 2, 'lane'],
    [0, 0, 23, -6, 31, 2, 'lane'],
    [0, 0, 23, 0, 27.5, 1.3, 'lane'],
    [0, 0, -20, 0, -31, 2, 'lane'],
    [0, 46, -19, 27, -19, 1, 'door'],
    [0, 24, 3, 47, 3, 1.85, 'lane'],
    [0, 52, 10, 60, 10, 1, 'lane'],
    [0, 59, 3, 59, 0, 1, 'lane'],
    [0, 0, -23, -7, -23, 1.3, 'lane'],
    [0, -7, -23, -7, -34, 1.25, 'lane'],
    [0, -7, -34, -14.5, -34, 1.25, 'lane'],
    [0, 0, -23, 8, -21, 1.15, 'lane'],
    [0, 0, 12, 3, 15.5, 1.4, 'lane'],
    [0, 3, 15.5, 10, 15.5, 1.4, 'lane'],
    [0, -45, 5, -45, 1, 1, 'lane'],
    [0, -30.8, 5, -28, 3, 1.1, 'lane'],
  )
  const lots = objects.filter((o) => ['district', 'venue', 'inn', 'tailor', 'hall', 'mill'].includes(o.type))
  const fixed = objects.filter(
    (o) => o.r && o.type !== 'peak' && !['lamp', 'tree', 'rock', 'herb', 'cache', 'fence'].includes(o.type),
  )
  for (const { x, z, alongZ } of ranges) {
    const hx = alongZ ? 2.28 : 0.42,
      hz = alongZ ? 0.42 : 2.28
    const bale = add('abutment', x - (alongZ ? 0 : 1.6), z - (alongZ ? 1.6 : 0), 2.28)
    Object.assign(bale, { hx, hz, cover: 1.95, barrier: 'straw' })
    fixed.push(bale)
  }
  // Keep the open bridgehead and the workshops' back lane in Lichtfurt clear.
  for (let z = -15; z < 24; z += 6) fixed.push({x: 23, z, hx: 0.42, hz: 3, clearance: true})
  for (const x of [26.5, 33.5, 40.5, 47.5]) fixed.push({x, z: -17.48, hx: 3.5, hz: 0.42, clearance: true})
  const cityLots = []
  for (const [city, id, key, x, z, turn, join, garden, wall] of parcels) {
    const group = (districts[city] ??= {
      plots: [],
      walls: [],
      gateways: [],
      fences: [],
      gardens: [],
      blocks: [],
    })
    const [width, depth] = sizes[key]
    const lot = {
      id: 'o' + id,
      key,
      x,
      z,
      width: join ? 6.4 : width,
      depth,
      turn,
      row: !!join,
      joinLeft: !!(join & 1),
      joinRight: !!(join & 2),
      index: id % 3,
      south: turn === 0,
    }
    group.plots.push(lot)
    if (garden) {
      const half = width / 2 + 1.6,
        sign = lot.south ? 1 : -1
      const front = z + sign * (depth / 2 + 3.9),
        back = z - sign * (depth / 2 + 1.2)
      group.gardens.push({ x, z, sign, front, back, gate: x, half })
      const fence = (x, z, u, v) => {
        group.fences.push({ x, z, u, v })
        group.blocks.push({
          x: (x + u) / 2,
          z: (z + v) / 2,
          width: Math.abs(u - x) || 0.15,
          depth: Math.abs(v - z) || 0.15,
          height: 1,
          id: 'fence',
        })
      }
      fence(x - half, back, x + half, back)
      for (const side of [-1, 1]) {
        fence(x + side * half, front, x + side * half, back)
        fence(x + side * half, front, x + side * 1.24, front)
        group.blocks.push({
          x: x + side * 1.24,
          z: front - sign * 0.62,
          width: 0.13,
          depth: 1.16,
          height: 1,
          id: 'leaf',
        })
      }
    }
    // Keep a narrow service passage behind inner terraces free of
    // resources. A placement exclusion never enters the collision grid.
    if (join && !wall) fixed.push({ x, z: z - (lot.south ? 1 : -1) * 3.29, hx: 3.2, hz: 0.425, clearance: true })
    if (wall) {
      const at = z - (lot.south ? 1 : -1) * 3.29
      group.walls.push({ x: x - 3.2, z: at, u: x + 3.2, v: at })
      group.blocks.push({ x, z: at, width: 6.4, depth: 0.85, height: 4.1, id: 'wall' })
    }
  }
  for (const [city, group] of districts.entries()) {
    if (!group) continue
    // Cycle designs along each street. Keep the sequence independent of
    // asset loading order, world RNG, and the number of nearby workshops.
    const next = new Map()
    for (const lot of group.plots) {
      lot.city = city
      if (lot.key.startsWith('house-')) {
        lot.variant = next.get(lot.key) ?? (city * 5) % 6
        next.set(lot.key, (lot.variant + 1) % 6)
      }
      const o = objects[Number(lot.id.slice(1))]
      const a = lot.turn === undefined ? (lot.south ? 0 : Math.PI) : (lot.turn * Math.PI) / 2
      const side = lot.row ? 3.2 : lot.width * 0.44
      const radius = lot.depth * 0.42
      const cross = !!(lot.turn % 2)
      Object.assign(o, {
        x: lot.x,
        z: lot.z,
        a,
        r: radius,
        hx: cross ? radius : side,
        hz: cross ? side : radius,
        cover: lot.key === 'stall' || lot.key === 'well' ? 0 : lot.key === 'house-small' ? 7 : 11,
        parcel: lot,
      })
      cityLots.push(o)
      const area = { x: o.x, z: o.z, hx: o.hx, hz: o.hz, site: sites[city] }
      for (let x = Math.floor((o.x - o.hx - 2) / 16); x <= Math.floor((o.x + o.hx + 2) / 16); x++)
        for (let z = Math.floor((o.z - o.hz - 2) / 16); z <= Math.floor((o.z + o.hz + 2) / 16); z++) {
          const key = x * 256 + z
          if (!areas.has(key)) areas.set(key, [])
          areas.get(key).push(area)
        }
    }
    for (const b of group.blocks) {
      if (b.id.startsWith('o') || b.id === 'rail' || b.id === 'lamp') continue
      const count = Math.ceil(Math.max(b.width, b.depth) / 7)
      const horizontal = b.width > b.depth
      const hx = b.width / (horizontal ? count : 1) / 2,
        hz = b.depth / (horizontal ? 1 : count) / 2
      for (let j = 0; j < count; j++) {
        const off = j * 2 - count + 1
        const part = add(
          'abutment',
          b.x + (horizontal ? off * hx : 0),
          b.z + (horizontal ? 0 : off * hz),
          Math.max(hx, hz),
        )
        Object.assign(part, { hx, hz, cover: b.height > 2 ? b.height : 0, barrier: b.id })
        fixed.push(part)
      }
    }
  }
  for (const [city, x, z, u, v, r] of links) extras.push([city, x, z, u, v, r, 'door'])
  for (const o of lots) {
    if (o.parcel && !plots.includes(o.parcel)) continue
    const a = o.a,
      s = Math.sin(a),
      c = Math.cos(a)
    const x = o.x + s * (o.r + 0.71),
      z = o.z + c * (o.r + 0.71)
    const city = o.station ?? 0
    const routes = [...lanes.filter((l) => l.kind === 'road' || (l.city && l.kind !== 'door')), ...plazas]
    if (plots.includes(o.parcel))
      for (const [, x, z, u, v] of extras.filter((l) => !l[0])) {
        const length = Math.hypot(u - x, v - z)
        routes.push({ x, z, length, dx: (u - x) / length, dz: (v - z) / length })
      }
    let best,
      cost = Infinity
    for (const l of routes) {
      const t = Math.max(0, Math.min(l.length, (x - l.x) * l.dx + (z - l.z) * l.dz))
      const u = l.x + t * l.dx,
        v = l.z + t * l.dz,
        d = Math.hypot(x - u, z - v)
      if (d < cost) {
        best = [u, v]
        cost = d
      }
    }
    if (cost < 10)
      extras.push([city, x - 0.75 * s, z - 0.75 * c, x, z, 0.88, 'door'], [city, x, z, ...best, 0.9, 'door'])
  }
  const prepared = cityLots.map((o) => {
    const t = zones.find((p) => Math.hypot(o.x - p.x, o.z - p.z) < p.r + 11)
    const y = t ? ground(t.x, t.z) : ground(o.x, o.z)
    return [o.x, o.z, o.hx + 1, o.hz + 1, y]
  })
  for (const [i, o] of cityLots.entries())
    if (o.parcel.row) {
      const left = cityLots.findIndex((p) => p.z === o.z && p.parcel.row && Math.abs(o.x - p.x - 6.4) < 0.001)
      if (left >= 0) prepared[i][4] = prepared[left][4]
    }
  for (const args of prepared) gradeSite(...args)
  for (const [x, z, hx, hz, y] of prepared) gradeSite(x, z, hx, hz, y, 0.12)
  for (const p of cityLots.filter((o) => o.type === 'hall' && o.style !== 0)) {
    const square = plazas.find((l) => l.kind === 'council' && l.city === p.style)
    const x = p.x + Math.sin(p.a) * (p.r + 2.6),
      z = p.z + Math.cos(p.a) * (p.r + 2.6)
    // Keep the old forecourt paved as part of the street network.
    extras.push([p.style, square.x - 0.01, square.z, square.x + 0.01, square.z, square.r, 'door'])
    Object.assign(square, { x, u: x, z, v: z, r: 2.85 })
  }
  layOutStreets(extras)
  // Place kerb lamps and displaced resources deterministically, preserving every ID.
  const siege = objects.find((o) => o.type === 'farm')
  const movers = objects.filter(
    (o) =>
      ['tree', 'rock', 'herb', 'cache', 'fence', 'lamp'].includes(o.type) &&
      sites.some((t) => Math.abs(t.x - o.x) < 86 && Math.abs(t.z - o.z) < 86),
  )
  for (const o of movers) {
    const lamp = o.type === 'lamp'
    const r = lamp ? 0.46 : o.type === 'fence' ? 1.5 : Math.max(o.r, 0.5)
    const fits = (x, z) =>
      !inYard(x, z, r + 0.1) &&
      !fixed.some(
        (b) => Math.abs(b.x - x) < r + 7 && Math.abs(b.z - z) < r + 7 && overlaps(b, x, z, r + 0.27),
      ) &&
      (lamp
        ? !!pavingAt(x, z, 0.49) && !lanes.some((l) => Math.abs(l.x - x) < 30 && margin(l, x, z) < -0.12)
        : !pavingAt(x, z, Math.min(0.85, r)) && road(x, z) > r)
    const displaced =
      inYard(o.x, o.z, r + 0.1) ||
      fixed.some((b) => (b.parcel || b.barrier || b.clearance) && overlaps(b, o.x, o.z, r + 0.27))
    if (displaced || (lamp ? !fits(o.x, o.z) : pavingAt(o.x, o.z, Math.min(0.85, r)))) {
      for (let i = 1; i <= 3600; i++) {
        const d = Math.sqrt(i) * (lamp ? 0.43 : 0.82)
        const x = o.x + d * Math.cos(2.4 * i),
          z = o.z + d * Math.sin(2.4 * i)
        if (
          (o.type !== 'rock' || !inYard(x, z, 1.3)) &&
          Math.hypot(x - siege.x, z - siege.z) > 36 &&
          fits(x, z) &&
          bank(x, z) > r + 0.4 &&
          (!lamp || road(x, z) > 0.05)
        ) {
          Object.assign(o, { x, z })
          break
        }
      }
    }
    if (o.r) fixed.push(o)
  }
}
