import { trails, piers, east } from './land.js'
import { settlements, ports } from './provinces.js'
import { dist, nearby, clear, town } from './world.js'

// Each shared waypoint is a junction. Compute the shortest way to each station
// once, for both the coach's trajectory and the directions on the signposts.
const vertices = new Map()
function vertex(x, z) {
  const key = x.toFixed(3) + ',' + z.toFixed(3)
  if (!vertices.has(key)) vertices.set(key, { x, z, links: new Set() })
  return vertices.get(key)
}
for (const line of trails) {
  let last
  for (const [x, z] of line) {
    const point = vertex(x, z)
    if (last && point !== last) {
      last.links.add(point)
      point.links.add(last)
    }
    last = point
  }
}
function toward(stop) {
  const root = [...vertices.values()].reduce((a, b) => (dist(a, stop) < dist(b, stop) ? a : b))
  const ways = new Map([[root, { distance: 0 }]]),
    pending = new Set([root])
  while (pending.size) {
    let p
    for (const q of pending) if (!p || ways.get(q).distance < ways.get(p).distance) p = q
    pending.delete(p)
    for (const q of p.links) {
      const distance = ways.get(p).distance + dist(p, q)
      if (!ways.has(q) || ways.get(q).distance > distance) {
        ways.set(q, { distance, next: p })
        pending.add(q)
      }
    }
  }
  return (start) => {
    const way = []
    let point = vertex(start.x, start.z)
    if (!ways.has(point)) return []
    while (point) {
      way.push({ x: point.x, z: point.z })
      point = ways.get(point).next
    }
    return way
  }
}
const guide = [...settlements, ...ports].map((t) => ({
  site: t.name,
  name: t.name + (t.role === 'Hafen' ? ' · Hafen' : ''),
  way: toward(t),
}))
function measure(points) {
  let length = 0
  for (const [i, p] of points.entries()) {
    if (i) length += dist(points[i - 1], p)
    p.m = length
  }
  return length
}
export function direction(a, b) {
  const compass = ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest']
  return compass[(8 + Math.round((Math.atan2(b.x - a.x, a.z - b.z) * 4) / Math.PI)) % 8]
}
export function directions(sign) {
  const local = (town(sign) || town(sign.junction))?.name
  return guide
    .map(({ name, site, way }) => {
      const points = way(sign.junction)
      if (!points.length) return
      const distance = Math.round(measure(points))
      const p = points.find((p) => p.m >= 7) || points.at(-1),
        q = points[0]
      const dir = direction(q, p)
      return { name: site === local ? 'Zentrum' : name, dir, distance, points }
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance)
}
function sea(from, to) {
  const start = piers[from],
    end = piers[to]
  const points = [{ x: start.x + 10, z: start.z }]
  const steps = Math.ceil(Math.abs(start.z - end.z) / 12)
  for (let i = 0; i <= steps; i++) {
    const z = start.z + ((end.z - start.z) * i) / steps
    // Leave enough room for both the hull and the bends of the coast.
    let x = east(z) + 20
    for (let j = -14; j <= 14; j++) x = Math.max(x, east(z + j) + 14)
    points.push({ x, z })
  }
  points.push({ x: end.x + 10, z: end.z })
  return points
}
// A coach is wider than a walker. Ease away from tight shop fronts
// without cutting corners off the road or leaving a bridge.
function coach(points) {
  const path = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      n = Math.ceil(dist(a, b) / 0.45)
    for (let j = 1; j <= n; j++) {
      const p = { x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n }
      const objects = nearby(p)
      const q = { ...p }
      for (const o of objects) {
        if (o.hx) {
          const ax=Math.max(o.x-o.hx, Math.min(q.x,o.x+o.hx))
          const az=Math.max(o.z-o.hz, Math.min(q.z,o.z+o.hz))
          const d=Math.hypot(q.x-ax,q.z-az)
          if(d && d<1.23){q.x=ax+(q.x-ax)*1.23/d;q.z=az+(q.z-az)*1.23/d}
          continue
        }
        const r = dist(o, q)
        if (r >= o.r + 1.23 || !r) continue
        q.x += ((q.x - o.x) * (o.r + 1.23 - r)) / r
        q.z += ((q.z - o.z) * (o.r + 1.23 - r)) / r
      }
      path.push(clear(q, objects, 1.12) ? q : p)
    }
  }
  return path
}
export const lines = []
for (const [kind, pairs] of [
  [
    'post',
    [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [2, 3],
      [4, 3],
      [4, 5],
      [5, 6],
      [1, 6],
    ],
  ],
  [
    'port',
    [
      [3, 1],
      [1, 0],
      [0, 2],
    ],
  ],
]) {
  const boat = kind === 'port',
    stops = boat ? ports : settlements
  for (const [u, v] of pairs)
    for (const [from, to] of [
      [u, v],
      [v, u],
    ]) {
      const path = boat ? sea(from, to) : coach(guide[to].way(stops[from]))
      const length = measure(path)
      const arrival = boat ? { x: piers[to].x + 4, z: piers[to].z } : path.at(-1)
      const id = kind + '-' + from + '-' + to
      lines.push({
        id,
        kind,
        from,
        to,
        path,
        arrival,
        length,
        name: stops[to].name,
        fare: Math.ceil(length / (boat ? 68 : 74)),
        duration: Math.ceil(length / (boat ? 13 : 10)) * 1000,
      })
    }
}
export const departures = (o) => lines.filter((l) => l.kind === o.kind && l.from === o.station)
export function schedule(line, now) {
  const cycle = line.kind === 'port' ? 96000 : 72000
  const offset = (line.from * 13000 + line.to * 17000) % cycle
  const departure = offset + Math.ceil((now - offset) / cycle) * cycle
  const opens = departure - cycle / 3
  return { departure, opens, open: now >= opens }
}
export function journey(line, departure, now) {
  if (now >= departure + line.duration) return
  const m = (line.length * Math.max(0, now - departure)) / line.duration
  let lo = 1,
    i = line.path.length - 1
  while (lo < i) {
    const mid = (lo + i) >> 1
    if (line.path[mid].m < m) lo = mid + 1
    else i = mid
  }
  const a = line.path[i - 1],
    b = line.path[i],
    f = (m - a.m) / (b.m - a.m)
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, a: Math.atan2(b.x - a.x, b.z - a.z) }
}

export function priceForTrip(p, line) {
  return line.id === 'post-0-3' && !p.royalRide && !p.crown?.stage ? 0 : line.fare
}
