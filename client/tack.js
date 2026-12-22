import * as T from './vendor/three.module.min.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'

const { PI, sin, cos } = Math
const point = (x, y, z) => new T.Vector3(x, y, z)
const leather = 0x482519, hide = 0x693822, edge = 0xad714b, brass = 0xd5984a
const cloth = { pinto: 0x245d62, dun: 0x923c26, frostmare: 0x2a466d }
const materials = [0.07, 0.62].map((metalness, i) => new T.MeshStandardMaterial({
  vertexColors: true, metalness, roughness: i ? 0.31 : 0.76, side: T.DoubleSide,
}))
const cache = new Map()
const curve = (points, width) => new T.TubeGeometry(
  new T.CatmullRomCurve3(points), points.length * 3, width, 6,
)
const ring = (radius, size, x, y, z) => new T.TorusGeometry(radius, size, 6, 14)
  .rotateY(PI / 2).translate(x, y, z)
const stud = (radius, x, y, z) => new T.SphereGeometry(radius, 8, 5).translate(x, y, z)

function panel(width, length, sample) {
  const shape = new T.BufferGeometry(), vertices = [], faces = []
  for (let i = 0; i <= length; i++) {
    for (let j = 0; j <= width; j++) {
      vertices.push(...sample(j / width, i / length))
      if (i && j) {
        const a = i * (width + 1) + j
        faces.push(a, a - 1, a - width - 1, a - 1, a - width - 2, a - width - 1)
      }
    }
  }
  shape.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  shape.setIndex(faces)
  shape.computeVertexNormals()
  return shape
}

// Group fixed fittings by surface finish. Each horse has independent bones
// and moving straps but shares the leather, blanket and brass geometry.
function fitting(name, key, build) {
  if (!cache.has(key)) {
    const surfaces = [[], []]
    build((source, color) => {
      const g = source.index ? source.toNonIndexed() : source
      g.deleteAttribute('uv')
      const dye = new T.Color(color)
      const attr = g.attributes.position
      const tint = new Float32Array(attr.count * 3)
      for (let i = 0; i < attr.count; i++) {
        const shade = 0.94 + 0.06 * sin(178 * attr.getY(i) + 71 * attr.getZ(i))
        tint[3 * i] = dye.r * shade
        tint[3 * i + 1] = dye.g * shade
        tint[3 * i + 2] = dye.b * shade
      }
      g.setAttribute('color', new T.BufferAttribute(tint, 3))
      surfaces[color === brass ? 1 : 0].push(g)
    })
    cache.set(key, surfaces.map((set) => set.length ? mergeGeometries(set) : null))
  }
  const group = new T.Group()
  group.name = name
  cache.get(key).forEach((shape, i) => {
    if (!shape) return
    const mesh = new T.Mesh(shape, materials[i])
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  })
  return group
}

// Socket centre in the skull's bind frame, radius, outward angle and iris.
const eyes = {
  pinto: [0.142, 0.021, 0.226, 0.036, 1.14, 0x7d4421],
  dun: [0.15, 0.015, 0.219, 0.036, 1.18, 0x703e20],
  frostmare: [0.152, 0.037, 0.236, 0.036, 1.14, 0x667987],
  wolf: [0.113, 0.026, 0.237, 0.027, 0.69, 0xb47027],
  fox: [0.089, 0.03, 0.165, 0.023, 0.66, 0x9f5e1e],
  boar: [0.125, 0.09, 0.202, 0.03, 0.87, 0x9b622f],
  bear: [0.116, 0.003, 0.39, 0.037, 0.61, 0x945c30],
  stag: [0.112, 0.062, 0.185, 0.034, 0.94, 0x9b622f],
  hare: [0.062, 0.049, 0.086, 0.014, 1.26, 0x995329],
  cow: [0.143, 0.046, 0.157, 0.037, 1.22, 0x753f20],
  pig: [0.121, 0.035, 0.114, 0.024, 0.79, 0x78442c],
}
const glass = materials[0].clone()
glass.roughness = 0.26

export function fitEyes(head, type) {
  const [x, y, z, r, angle, iris] = eyes[type]
  const pair = fitting('eyes', 'eyes-' + type, (add) => {
    for (const s of [-1, 1]) {
      const layer = (w, h, d, offset, color, dx = 0, dy = 0) => {
        add(new T.SphereGeometry(r, 12, 8).scale(w, h, d)
          .translate(dx * r, dy * r, (offset - 0.17) * r).rotateY(angle * s).translate(s * x, 0, z), color)
      }
      layer(1.09, type === 'hare' ? 0.94 : 0.72, 0.65, -0.15, 0x241914)
      layer(0.73, 0.64, 0.47, 0.12, iris)
      layer(type === 'fox' ? 0.21 : 0.48, 0.47, 0.27, 0.38, 0x110e0d)
      layer(0.127, 0.127, 0.112, 0.59, 0xfff6d8, -0.13, 0.23)
    }
  })
  pair.position.y = y
  pair.children[0].material = glass
  head.add(pair)
  return pair
}

function saddle(add, type, coach) {
  // The cantle and pommel rise above the seat, the blanket follows the ribs.
  const blanket = (u, v, pad = 0) => {
    const a = 1.66 * (2 * u - 1)
    const z = (v - 0.5) * (0.947 - 0.119 * sin(a) ** 16) - 0.035
    const hem = 0.04 * (2 * v - 1) ** 4
    return [(0.461 + pad) * sin(a), 1.223 + (0.446 + pad) * cos(a) + hem, z]
  }
  const belt = (z, w, pad) => panel(36, 2, (u, v) =>
    [(0.441 + pad) * sin(u * PI * 2), 1.278 + (z < 0 ? 0.365 + pad : 0.392 + pad) * cos(u * PI * 2),
      z + w * (v - 0.5)])
  add(belt(0.19, 0.1, 0.01), leather)
  if (coach) {
    add(belt(-0.15, 0.12, 0.008), leather)
    add(belt(-0.15, 0.026, 0.015), edge)
    add(new T.TorusGeometry(0.406, 0.066, 10, 32).scale(1, 1.23, 1).rotateX(-0.4).translate(0, 1.38, 0.71), hide)
    add(new T.TorusGeometry(0.408, 0.026, 8, 32).scale(1, 1.23, 1).rotateX(-0.4).translate(0, 1.406, 0.758), leather)
    for (const sign of [-1, 1]) {
      add(curve([point(sign * 0.407, 1.29, 0.727), point(sign * 0.59, 1.11, 0.51),
        point(sign * 0.48, 1.27, -0.15), point(sign * 0.43, 1.12, -0.79),
        point(sign * 0.33, 1.17, -1.03)], 0.026), leather)
      add(stud(0.041, sign * 0.457, 1.304, 0.75), brass)
      add(ring(0.078, 0.013, sign * 0.6, 1.115, 0.48), brass)
      add(ring(0.058, 0.012, sign * 0.49, 1.255, -0.15), brass)
    }
    return
  }
  add(panel(32, 12, blanket), cloth[type])
  for (const end of [0, 1]) {
    add(panel(32, 1, (u, v) => blanket(u, end ? 0.953 + 0.03 * v : 0.017 + 0.03 * v, 0.009)), brass)
    add(panel(1, 12, (u, v) => blanket(end ? 0.97 + 0.018 * u : 0.012 + 0.018 * u, v, 0.009)), brass)
  }
  const seat = (u, v) => {
    const a = (2 * u - 1) * 1.05
    const z = 2 * v - 1
    const lip = (z < 0 ? 0.081 : 0.041) * z ** 4
    return [0.478 * sin(a), 1.209 + (0.548 + lip) * cos(a), z * (0.316 + 0.024 * sin(a) ** 2) - 0.036]
  }
  add(panel(24, 12, seat), hide)
  for (const end of [0, 1]) {
    add(panel(24, 2, (u, v) => {
      const [x, y, z] = seat(u, end)
      return [x * (1 - 0.12 * v), y - 0.188 * v, z]
    }), leather)
    add(curve(Array.from({ length: 11 }, (_, i) => point(...seat(i / 10, end))), 0.024), leather)
  }
  for (const side of [-1, 1]) {
    add(new T.SphereGeometry(1, 14, 9).scale(0.064, 0.215, 0.22)
      .rotateZ(0.33 * side).translate(side * 0.442, 1.417, 0.015), leather)
    add(ring(0.043, 0.009, side * 0.491, 1.46, 0.078), brass)
    for (const z of [-0.159, 0.177]) add(stud(0.017, side * 0.474, 1.396, z), brass)
  }
}

function bridle(add, bit) {
  const angle = 0.58
  const strap = (rx, ry, center, width) => {
    add(panel(24, 1, (u, v) => [rx * cos(u * PI * 2), ry * sin(u * PI * 2), width * (v - 0.5)])
      .rotateX(angle).translate(...center.toArray()), leather)
  }
  strap(bit.x, 0.143, point(0, bit.y, bit.z), 0.052)
  strap(0.171, 0.279, point(0, 0.052, 0.042), 0.048)
  for (const s of [-1, 1]) {
    add(curve([point(s * 0.123, 0.209, 0.143), point(s * 0.173, 0.065, 0.019),
      point(s * 0.151, bit.y * 0.64, bit.z * 0.59), point(s * bit.x, bit.y, bit.z)], 0.017), leather)
    add(ring(0.043, 0.009, s * bit.x, bit.y, bit.z), brass)
    add(stud(0.027, s * 0.173, 0.065, 0.019), brass)
  }
}

function stirrup(add) {
  add(curve([point(-0.115, 0, 0), point(-0.107, 0.143, 0), point(0, 0.242, 0),
    point(0.107, 0.143, 0), point(0.115, 0, 0)], 0.016), brass)
  add(new T.BoxGeometry(0.251, 0.033, 0.14), brass)
  add(new T.BoxGeometry(0.204, 0.011, 0.112).translate(0, 0.018, 0), leather)
  add(ring(0.03, 0.009, 0, 0.242, 0), brass)
}

const reinMaterial = new T.MeshStandardMaterial({ color: leather, roughness: 0.74, side: T.DoubleSide })
// Deform a small ribbon in place. The bit stays with the head, independently
// of the rider's lean and the bob of the saddle.
function strap(root, name, width) {
  const strip = panel(1, 10, () => [0, 0, 0])
  const mesh = new T.Mesh(strip, reinMaterial)
  mesh.frustumCulled = false
  mesh.name = name
  root.add(mesh)
  const p = strip.attributes.position
  const update = (a, b, sag, side) => {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10, bulge = 4 * t * (1 - t)
      const x = a.x + t * (b.x - a.x) + side * bulge
      const y = a.y + t * (b.y - a.y) - sag * bulge
      const z = a.z + t * (b.z - a.z)
      const dy = sag ? width : 0, dz = sag ? 0 : width
      p.setXYZ(i * 2, x, y - dy, z - dz)
      p.setXYZ(i * 2 + 1, x, y + dy, z + dz)
    }
    p.needsUpdate = true
    strip.computeVertexNormals()
  }
  update.dispose = () => strip.dispose()
  return update
}

export function fitTack(root, { spine, head }, type, coach, rest) {
  const center = rest(spine)
  const bit = point(0.119, -0.202, 0.354)
  const name = coach ? 'harness' : 'saddle'
  const seat = fitting(name, name + type, (add) => saddle(add, type, coach))
  seat.position.copy(center).negate()
  spine.add(seat)
  const halter = fitting('bridle', 'bridle', (add) => bridle(add, bit))
  head.add(halter)
  const lines = [1, -1].map((s) => {
    const iron = coach ? null : fitting(s > 0 ? 'stirrupL' : 'stirrupR', 'stirrup', stirrup)
    if (iron) root.add(iron)
    return {
      s, iron,
      start: point(s * bit.x, bit.y, bit.z), end: point(s * 0.114, 1.784, 0.287).sub(center),
      buckle: point(s * 0.485, 1.46, 0.078).sub(center),
      step: point(s * 0.59, 0.94, 0.25).sub(center),
      rein: strap(root, 'rein', 0.014), strap: coach ? null : strap(root, 'stirrupLeather', 0.026),
    }
  })
  const a = point(), b = point(), toRoot = new T.Matrix4(), toSeat = new T.Matrix4(), toHead = new T.Matrix4()
  root.disposeTack = () => {
    for (const { rein, strap } of lines) {
      rein.dispose()
      strap?.dispose()
    }
  }
  root.updateTack = (left, right, leftFoot, rightFoot, hold = 1, stepL = 1, stepR = 1) => {
    head.updateWorldMatrix(true, false)
    toRoot.copy(root.matrixWorld).invert()
    toSeat.multiplyMatrices(toRoot, spine.matrixWorld)
    toHead.multiplyMatrices(toRoot, head.matrixWorld)
    for (const { s, iron, start, end, buckle, step, rein, strap } of lines) {
      const hand = (s > 0 ? left : right) || left || right
      a.copy(start).applyMatrix4(toHead)
      if (coach) b.set(s * 0.38, 1.88, 0.68)
      else {
        b.copy(end).applyMatrix4(toSeat)
        if (hand) b.lerp(hand, hold)
      }
      rein(a, b, 0.106, s * 0.177)
      if (!iron) continue
      const foot = s > 0 ? leftFoot : rightFoot
      iron.position.copy(step).applyMatrix4(toSeat)
      if (foot) iron.position.lerp(foot, s > 0 ? stepL : stepR)
      a.copy(buckle).applyMatrix4(toSeat)
      b.copy(iron.position)
      b.y += 0.247
      strap(a, b, 0, s * 0.022)
    }
  }
  root.updateTack()
  return root.updateTack
}
