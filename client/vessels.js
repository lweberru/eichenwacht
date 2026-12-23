import * as T from './vendor/three.module.min.js'
import { boatPlans, boatWearStage, sailColors, sailPatterns, seatOffset } from './boats.js'

const { PI, sin, cos, abs } = Math
const sheets = new Map(), canvas = new Map()
const sides = [-1, 1]
function surface(n, rows, point) {
  const geo = new T.PlaneGeometry(1, 1, n, rows)
  const { position, uv } = geo.attributes
  const tone = []
  for (let i = 0; i < uv.count; i++) {
    const [x, y, z, value = 1] = point(uv.getX(i), uv.getY(i))
    position.setXYZ(i, x, y, z)
    tone.push(value)
  }
  geo.setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
  geo.computeVertexNormals()
  return geo
}

function motif(pattern, x, y) {
  if (pattern === 1) return y % 2 === 1
  if (pattern === 2) return x % 2 === 1
  if (pattern === 3) return x === 3 || y === 3
  if (pattern === 4) return y === abs(x - 3) + 2
  if (pattern === 5) return abs(x - 3) + abs(y - 3) <= 2
  return false
}

// A continuous, bellied sheet with stitched panels. Index the two dyes
// separately so changing the colour never duplicates a whole vessel.
function sail(kind, pattern, stage, base, accent) {
  const key = [kind, pattern, stage].join('/')
  if (!sheets.has(key)) {
    const geometry = surface(28, 21, (u, v) => {
      const t = 1 - v, luff = sin(PI * v)
      const width = kind === 'lateen' ? 0.03 + 0.97 * t : 0.83 + 0.17 * v - 0.071 * luff
      const x = (u - 0.5) * width + (kind === 'lateen' ? v * 0.456 : 0)
      const notch = stage > 1 ? Math.max(0, sin(u * 36 + stage) - 0.44) * 0.17 * stage * t ** 9 : 0
      const y = -t + 0.065 * sin(u * PI) * t + notch
      const z = luff * (0.057 + 0.19 * sin(PI * u) + 0.009 * sin(14 * PI * u)) + 0.044 * t
      const seam = Math.round(u * 28) % 4 === 0 || !v || !t
      return [x, y, z, (seam ? 0.69 : 1) * (1 - 0.14 * stage) * (0.87 + 0.13 * v)]
    })
    const { uv, tone } = geometry.attributes
    const colors = [], indices = [[], []]
    for (let j = 0; j < uv.count; j++) colors.push(...Array(3).fill(tone.getX(j)))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    for (let i = 0; i < geometry.index.count; i += 3) {
      const triangle = geometry.index.array.slice(i, i + 3)
      const tile = axis => Math.floor(triangle.reduce((s, j) => s + uv[axis](j), 0) * 7 / 3)
      const dye = motif(pattern, tile('getX'), 6 - tile('getY'))
      indices[Number(dye)].push(...triangle)
    }
    geometry.setIndex([...indices[0], ...indices[1]])
    geometry.addGroup(0, indices[0].length, 0)
    if (indices[1].length) geometry.addGroup(indices[0].length, indices[1].length, 1)
    sheets.set(key, geometry)
  }
  const mats = [base, accent].map(color => {
    if (!canvas.has(color)) canvas.set(color, new T.MeshStandardMaterial({
      color, vertexColors: true, roughness: 0.92, side: T.DoubleSide,
    }))
    return canvas.get(color)
  })
  const cloth = new T.Mesh(sheets.get(key), mats)
  cloth.castShadow = cloth.receiveShadow = true
  return cloth
}

export function vessel(o, { cached, shape, box, cyl, beam, lamp, barrel, crate }, ferry = false) {
  const size = ferry ? 3 : boatPlans[o.size] ? o.size : 0
  const plan = boatPlans[size], stage = ferry ? 0 : boatWearStage(o)
  const length = ferry ? 6.36 : plan.length, width = ferry ? 1.16 : 0.64
  const hull = [0x92502a, 0x674029, 0x604836, 0x453731, 0x3d3431][stage]
  const trim = stage >= 3 ? 0x726450 : size >= 2 ? 0xe7ad53 : 0xd18840
  const rail = stage > 1 ? 0x49372b : 0x553320
  const paint = stage > 2 ? rail : [0x435f46, 0x7d2721, 0x1c4450, 0x1e3657][size]
  const rope = 0x9c794f
  const half = u => width * (1 - 0.37 * u ** 2 - 0.22 * u ** 3 - 0.4 * u ** 4)
  const edge = u => 0.67 + 0.23 * u ** 2 + 0.16 * u ** 3 + (ferry ? 0.09 : 0)
  const z = u => length * 0.5 * u
  const mast = length * (ferry ? 0.14 : size ? 0.333 : 0.231)
  const height = [3.27, 4.12, 5.19, 5.62][size] - (stage === 4 ? 1.88 : 0)
  const rig = stage === 4 ? [] : [
    { w: 1.79 + size * 0.44, h: height * (size === 2 ? 0.42 : 0.55), y: height - 0.33, angle: -0.44 },
  ]
  if (size === 2 && stage < 4) rig.push({ w: 1.93, h: 1.02, y: 2.45, angle: -0.44 })
  const ship = cached('vessel/' + size + '/' + stage, () => {
    // Swept clinker planks meet the keel. The gunwale rises towards both ends.
    for (const s of sides) {
      shape('hull/' + size + '/' + s, () => surface(28, 32, (a, v) => {
        const u = a * 2 - 1
        const flare = 0.082 + 0.918 * sin(v * 1.51) ** 0.66
        const groove = Math.round(v * 32) % 4 === 0
        return [s * half(u) * flare, -0.34 + (edge(u) + 0.34) * v, z(u), groove ? 0.48 : 0.76 + 0.39 * v]
      }), hull, 0, 0, 0, 1, 1, 1)
      for (let i = 0; i < 20; i++) {
        const u = i * 0.1 - 1, b = u + 0.1
        const line = (dy, w, c) => beam(c, s * half(u), edge(u) + dy, z(u), s * half(b), edge(b) + dy, z(b), w)
        line(-0.109, 0.15, paint)
        line(-0.205, 0.039, trim)
        line(0, 0.074, rail)
        line(0.038, 0.029, trim)
        if (i % 2 === 0 && i < 18) {
          const x = s * half(u)
          beam(rail, x, edge(u) + 0.06, z(u), x * 0.74, 0.19, z(u), 0.07)
          cyl(trim, x, edge(u) + 0.079, z(u), 0.041, 0.038, 0.94, 8)
        }
      }
      if (stage < 4) {
        for (const u of [-0.84, 0.88])
          beam(rope, half(u) * s, edge(u), z(u), 0, height - 0.17, mast, 0.017)
      }
    }
    for (let i = 0; i < 32; i++) {
      const u = (i + 0.5) / 16 - 1
      box(i % 3 ? hull : rail, 0, 0.27, z(u), half(u) * 1.84, 0.088, length / 32 - 0.006)
    }
    box(hull, 0, 0.24, z(-1), half(-1) * 1.84, 0.86, 0.109)
    box(paint, 0, 0.604, z(-1), half(-1) * 2, 0.21, 0.115)
    box(rail, 0, 0.15, z(-1) - 0.09, 0.12, 1.15, 0.32, 0.21)
    beam(trim, 0, 0.79, z(-1), 0, 0.89, z(-0.68), 0.091)
    beam(rail, 0, -0.27, z(0.98), 0, 1.29, z(1.02), 0.14)
    cyl(trim, 0, 1.3, z(1.02), 0.11, 0.12, 0.34, 10)
    if (size >= 2) {
      beam(rail, 0, 0.88, z(0.76), 0, 1.48, z(1.24), 0.095)
      if (stage < 4) beam(rope, 0, 1.48, z(1.24), 0, height - 0.1, mast, 0.022)
    }
    for (let i = 0; i < (ferry ? 1 : plan.seats); i++) {
      const seat = ferry ? -1.4 : seatOffset({ size, x: 0, z: 0 }, i).z
      const w = half(2 * seat / length)
      box(rail, 0, 0.49, seat, 1.81 * w, 0.36, 0.16)
      box(0xa95e31, 0, 0.673, seat, 1.99 * w, 0.116, 0.378)
      box(paint, 0, 0.744, seat, 1.53 * w, 0.043, 0.357)
    }
    cyl(rail, 0, height / 2 + 0.15, mast, 0.087, height - 0.3, 0.59, 14)
    for (const y of [0.46, 0.58, height - 0.11]) cyl(trim, 0, y, mast, 0.111, 0.071, 0.93, 12)
    for (const { w, y, angle } of rig) {
      cyl(hull, 0, y, mast + 0.082, 0.057, w + 0.21, 1, 10, 0, angle, PI / 2)
      for (const s of sides)
        beam(rope, 0, height, mast, s * cos(angle) * w * 0.48, y, mast - s * sin(angle) * w * 0.48 + 0.082, 0.018)
    }
    if (size >= 1) {
      cyl(rail, -half(-0.89), 1.07, z(-0.89), 0.042, 0.93)
      lamp(-half(-0.89), 1.42, z(-0.89))
    }
    if (ferry) {
      barrel(-0.43, -2.29, 0.32)
      crate(0.47, 0.32, -2.29, 0.59)
      for (const s of sides) {
        beam(trim, 0.86 * s, 0.83, -1.75, 0.96 * s, 0.88, 1.1, 0.067)
        box(hull, 0.72 * s, 0.59, -0.11, 0.32, 0.125, 1.7)
      }
    }
  })
  const base = sailColors[o.sailColor]?.color ?? sailColors[0].color
  const accent = sailColors[o.sailAccent]?.color ?? sailColors[1].color
  const pattern = sailPatterns[o.sailPattern] ? o.sailPattern : 0
  for (const { w, h, y, angle } of rig) {
    const sheet = sail(size ? 'square' : 'lateen', pattern, stage, base, accent)
    sheet.scale.set(w, h, w)
    sheet.position.set(0, y - 0.026, mast + 0.102)
    sheet.rotation.y = angle
    ship.add(sheet)
  }
  if (stage < 4 && size >= 2) {
    const jib = sail('lateen', 0, stage, base, accent)
    jib.scale.set(length * 0.247, height * 0.51, 0.52)
    jib.position.set(0, height - 0.61, mast + 0.143 + length * 0.123)
    jib.rotation.y = PI / 2
    ship.add(jib)
  }
  return ship
}

// Yaw first, so pitch and heel stay relative to the keel in every heading.
export function wavePose(ship, b, stage, t) {
  const bob = 0.045 * Math.sin(t * 1.65 + b.x * 0.4 + b.z * 0.3)
  const list = [0, 0, 0.06, 0.13, 0.24][stage]
  ship.position.set(b.x, 0.03 + bob - (stage === 4 ? 0.16 : 0), b.z)
  ship.rotation.set(0.022 * Math.sin(t * 1.8 + b.x * 0.2), b.a || 0,
    list + 0.048 * Math.sin(t * 1.4 + b.z * 0.2), 'YXZ')
}

const onDeck = new T.Vector3(), bearing = new T.Quaternion(), up = new T.Vector3(0, 1, 0)
export function rideDeck(actor, ship) {
  // The server supplies horizontal seat coordinates. Only apply the tilt
  // in the renderer, leaving collision and the next interpolation intact.
  const heading = ship.rotation.y
  bearing.setFromAxisAngle(up, -heading)
  onDeck.set(actor.position.x - ship.position.x, 0.33, actor.position.z - ship.position.z)
    .applyQuaternion(bearing).applyQuaternion(ship.quaternion)
  actor.position.y = ship.position.y + onDeck.y
  bearing.setFromAxisAngle(up, actor.rotation.y - heading)
  actor.rotation.order = 'YXZ'
  actor.quaternion.multiplyQuaternions(ship.quaternion, bearing)
}
