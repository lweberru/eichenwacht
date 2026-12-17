import { detailMaterial } from './surfaces.js'
import { woodland, crown } from './woodland.js'
import { camps } from './frontier.js'
import { herbs } from './arcana.js'
import { outfits, skins, hairs } from './appearance.js'
import { blueprints, layout } from './estate.js'
import { horse } from './horse.js'
import { qualities } from './equipment.js'
import { creature } from './creatures.js'
import { floorAt, species } from './depths.js'
import * as T from './vendor/three.module.min.js'
import { random, river, colors as paletteColors, towns } from './world.js'
import { road, bank, biome, pier, coast, riverWidth, bridge } from './land.js'
const PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos
const timber = 0x663925,
  dark = 0x38212a,
  oak = 0xa95e31,
  cut = 0xda934e,
  iron = 0x374151,
  stone = 0x858796,
  pale = 0xd6c6ab,
  gold = 0xf6b33e,
  cloth = 0x04888a,
  linen = 0xffe6af,
  skin = 0xd88950
const mat = detailMaterial()
const wood = new Set([timber, oak, cut, 0x92502a, 0x674029, 0x553320])
const windows = new Set([0xffcc54, 0xffbf5c, 0xffb343, 0xffbf6a, 0xffc859])
const primitive = new Map(),
  templates = new Map()
const v = new T.Vector3(),
  normal = new T.Vector3(),
  rot = new T.Euler(),
  mx = new T.Matrix4(),
  color = new T.Color()
let positions = [],
  normals = [],
  surfaces = [],
  colors = [],
  rnd = random(512)
const pick = (a) => a[Math.floor(rnd() * a.length)]
function shape(key, create, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  if (!primitive.has(key)) {
    const g = create()
    primitive.set(key, (g.index ? g.toNonIndexed() : g).attributes)
  }
  const { position, normal: source, uv } = primitive.get(key)
  const sphere = key.startsWith('orb'),
    box = key === 'b'
  const finish = windows.has(c)
    ? 3
    : wood.has(c)
      ? 1
      : (c === stone || c === pale || c === 0x938071 || c === 0xbba998) &&
          !sphere &&
          Math.max(w, h, d) > 1.35
        ? 2
        : 0
  color.set(c)
  mx.makeRotationFromEuler(rot.set(rx, ry, rz, 'YXZ'))
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    if (sphere) normal.copy(v)
    else normal.fromBufferAttribute(source, i)
    // Keep baked smooth normals under non-uniform scale. Each face of timber
    // follows the grain of the longest axis, including tilted beams.
    v.set(v.x * w, v.y * h, v.z * d)
    if (box) {
      const u = normal.x ? v.z : v.x,
        t = normal.y ? v.z : v.y
      const swap = finish === 1 && (normal.x ? d : w) > (normal.y ? d : h)
      surfaces.push((x + (swap ? t : u)) * 0.32, (y + z + (swap ? u : t)) * 0.32, finish)
    } else {
      surfaces.push(
        uv.getX(i) * (key === 'roof' ? 0.21 : key.startsWith('profile') ? 0.59 : Math.max(0.32, w * 2)),
        uv.getY(i) * (key === 'roof' ? 0.17 : h * 0.34),
        finish,
      )
    }
    normal.set(normal.x / w, normal.y / h, normal.z / d).transformDirection(mx)
    normals.push(normal.x, normal.y, normal.z)
    v.applyMatrix4(mx)
    positions.push(x + v.x, y + v.y, z + v.z)
    const f =
      key === 'roof'
        ? 0.95
        : key === 'blade'
          ? 0.53 + position.getY(i) * 0.78
          : Math.max(0.56, Math.min(1.13, 0.91 + (0.27 * v.y) / h))
    colors.push(color.r * f, color.g * f, color.b * f)
  }
}
function box(c, x, y, z, w, h, d, rx, ry, rz) {
  shape('b', () => new T.BoxGeometry(), c, x, y, z, w, h, d, rx, ry, rz)
}
function lump(c, x, y, z, w, h = w, d = w, a = 0, detail = 0) {
  shape('orb' + detail, () => new T.IcosahedronGeometry(1, detail), c, x, y, z, w, h, d, 0, a, 0.13)
}
function cyl(c, x, y, z, r, h, ratio = 1, n = 10, rx = 0, ry = 0, rz = 0) {
  shape(
    'c' + n + '/' + ratio,
    () => new T.CylinderGeometry(ratio, 1, 1, n),
    c,
    x,
    y,
    z,
    r,
    h,
    r,
    rx,
    ry,
    rz,
  )
}
// Elliptical sections for fitted garments, turned stone and rounded leather.
function profile(name, c, x, y, z, sections, depth = 1, rx = 0, rz = 0) {
  shape(
    'profile-' + name,
    () =>
      new T.LatheGeometry(
        sections.map(([height, radius]) => new T.Vector2(radius, height)),
        16,
      ),
    c,
    x,
    y,
    z,
    1,
    1,
    depth,
    rx,
    0,
    rz,
  )
}
function oval(c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  shape('orb2', () => new T.IcosahedronGeometry(1, 2), c, x, y, z, w, h, d, rx, ry, rz)
}
// A tapered sweep for hair, the bow limbs and smaller curved ornaments.
function sweep(key, c, points, start, end, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  shape(
    'sweep-' + key,
    () => {
      const line = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
      const g = new T.TubeGeometry(line, 10, 1, 7)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const t = Math.floor(i / 8) / 10
        const center = line.getPointAt(t)
        const radius = start * (1 - t * t) + end * t * t
        p.setXYZ(
          i,
          center.x + (p.getX(i) - center.x) * radius,
          center.y + (p.getY(i) - center.y) * radius,
          center.z + (p.getZ(i) - center.z) * radius,
        )
      }
      return g
    },
    c,
    x,
    y,
    z,
    1,
    1,
    1,
    rx,
    ry,
    rz,
  )
}
function drape(tint, top, bottom) {
  const key = 'mantle' + top
  shape(
    key,
    () => {
      const g = new T.PlaneGeometry(1, 1, 24, 5)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const s = p.getX(i) * 2,
          t = top + (0.5 - p.getY(i)) * (bottom - top)
        const wave = sin(s * PI * 3.5 + t * 0.38)
        p.setXYZ(
          i,
          s * (0.32 + 0.24 * t),
          0.63 - t * (1.29 - 0.14 * s * s + 0.022 * wave),
          -0.22 - 0.37 * t * t + 0.115 * s * s + wave * (0.032 + 0.046 * t),
        )
      }
      g.computeVertexNormals()
      return g
    },
    tint,
    0,
    -0.63,
    0,
    1,
    1,
    1,
  )
}
function beam(c, x, y, z, X, Y, Z, r) {
  const dx = X - x,
    dy = Y - y,
    dz = Z - z
  box(
    c,
    (x + X) / 2,
    (y + Y) / 2,
    (z + Z) / 2,
    r,
    Math.hypot(dx, dy, dz),
    r,
    Math.atan2(Math.hypot(dx, dz), dy),
    Math.atan2(dx, dz),
  )
}
function mesh() {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('surface', new T.Float32BufferAttribute(surfaces, 3))
  normals = []
  surfaces = []
  positions = []
  colors = []
  const m = new T.Mesh(g, mat)
  m.castShadow = m.receiveShadow = true
  return m
}
function cached(key, draw) {
  if (!templates.has(key)) {
    draw()
    templates.set(key, mesh())
  }
  return templates.get(key).clone()
}
function barrel(x, z, y = 0) {
  cyl(oak, x, y + 0.49, z, 0.45, 0.95, 1, 12)
  for (let i = 0; i < 12; i++) {
    let a = (i * TAU) / 12
    box(
      i % 2 ? 0xa86637 : 0x8e482b,
      x + 0.43 * sin(a),
      y + 0.49,
      z + 0.43 * cos(a),
      0.22,
      0.91,
      0.05,
      0,
      a,
    )
  }
  for (let h of [0.12, 0.78, 0.96]) cyl(iron, x, y + h, z, 0.475, 0.071, 1, 12)
  cyl(cut, x, y + 0.98, z, 0.41, 0.035)
}
function crate(x, y, z, s = 0.84) {
  box(oak, x, y + s / 2, z, s, s, s)
  for (let a of [-1, 1]) {
    for (let b of [-1, 1]) {
      box(cut, x + s * 0.47 * a, y + s * 0.5, z + s * 0.47 * b, 0.09, s, 0.09)
      box(cut, x, y + s * (0.5 + a * 0.46), z + b * 0.5 * s, s, 0.085, 0.07)
    }
    box(cut, x + a * 0.48 * s, y + s, z, 0.08, 0.08, s)
  }
  box(cut, x, y + s / 2, z + s * 0.51, s * 1.22, 0.088, 0.05, 0, 0, 0.78)
}
function lamp(x, y, z) {
  box(iron, x, y + 0.31, z, 0.41, 0.1, 0.41)
  box(iron, x, y - 0.31, z, 0.41, 0.1, 0.41)
  cyl(0xffcc54, x, y, z, 0.221, 0.58, 1, 6)
  cyl(iron, x, y + 0.43, z, 0.36, 0.25, 0, 4)
  for (let d of [-1, 1]) box(dark, x + d * 0.154, y, z + 0.155, 0.037, 0.58, 0.04)
}
// Convex clay tile with a scalloped lip. The same geometry is reused across roofs.
function tile() {
  const g = new T.BufferGeometry(),
    pts = [],
    uv = [],
    indices = []
  for (let i = 0; i < 5; i++) {
    const z = i * 0.25 - 0.5,
      curve = 1 - 4 * z * z,
      tip = 0.26 + 0.23 * curve
    pts.push(-0.5, curve * 0.26, z, tip, 0.23 + curve * 0.26, z, tip, -0.4, z)
    uv.push(0, z + 0.5, 1, z + 0.5, 1, z + 0.5)
    const k = 3 * i
    if (i > 0) for (let q = k; q < k + 2; q++) indices.push(q - 3, q, q + 1, q - 3, q + 1, q - 2)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function building(style) {
  const roof = [
    [0x923d2d, 0xb35338, 0xb7613d, 0xaa4931],
    [0x2a4357, 0x376073, 0x466e75, 0x35586a],
    [0x454059, 0x514967, 0x635c78, 0x50516a],
  ][style]
  box(stone, 0, 0.42, 0, 6.12, 0.84, 5.25)
  box(0xe4be85, 0, 2.46, 0, 5.91, 3.54, 5.05)
  box(0xecc88d, 0, 4.14, 0, 4.16, 4.16, 5.04, 0, 0, PI / 4)
  for (let j of [-1, 1]) {
    const z = j * 2.56
    for (let x of [-2.9, -1.13, 0, 1.13, 2.9]) {
      let h = 6.9 - Math.abs(x)
      if (x === 0) box(timber, x, 5.45, z, 0.18, 2.76, 0.18)
      else box(timber, x, h / 2, z, 0.2, h, 0.21)
    }
    for (let y of [0.93, 3.45, 4.22]) box(timber, 0, y, z, 6.1, 0.19, 0.22)
    for (let x of [-2, 2]) {
      box(dark, x, 2.27, z, 1.27, 1.57, 0.29)
      box(0xffb343, x, 2.27, z + j * 0.16, 0.99, 1.26, 0.08)
      for (let h of [2.26, 2.65]) box(timber, x, h, z + j * 0.21, 1.14, 0.095, 0.07)
      box(timber, x, 2.27, z + j * 0.21, 0.086, 1.45, 0.07)
      box(oak, x, 1.55, z + j * 0.23, 1.4, 0.15, 0.39)
      beam(timber, x - Math.sign(x), 4.24, z, x, 5.1, z, 0.14)
      box(timber, x, 1.43, z + j * 0.36, 1.43, 0.34, 0.41)
      box(oak, x, 1.56, z + j * 0.37, 1.52, 0.066, 0.45)
      for (let i = -5; i <= 5; i++) {
        const X = x + i * 0.119,
          Y = 1.64 + 0.071 * cos(i * 4.12),
          Z = z + j * (0.45 + 0.078 * sin(i))
        lump(i % 2 ? 0x527c36 : 0x346342, X, Y, Z, 0.162, 0.126, 0.159)
        lump(i % 3 ? 0xff654b : 0xffe6cd, X, Y + 0.083, Z + j * 0.074, 0.077)
      }
      for (const d of [-1, 1])
        beam(timber, x + 0.41 * d, 1.47, z + j * 0.43, x + 0.41 * d, 1.026, z, 0.096)
    }
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.221
      box(timber, 1.13 * sin(a), 2.21 + 1.17 * cos(a), z + j * 0.219, 0.24, 0.214, 0.27, 0, 0, -a)
    }
    box(dark, 0, 1.49, z, 2.07, 2.97, 0.23)
    for (let i = -3; i <= 3; i++)
      box(i % 2 ? oak : 0x92502a, i * 0.25, 1.38, z + j * 0.14, 0.235, 2.76, 0.14)
    for (let y of [0.56, 2.12]) box(iron, 0, y, z + j * 0.23, 1.77, 0.14, 0.08)
    for (const level of [0.56, 2.12])
      for (const x of [-0.748, -0.616, 0.616, 0.748]) lump(gold, x, level, z + j * 0.282, 0.042)
    cyl(iron, 0.52, 1.28, z + j * 0.275, 0.176, 0.066, 1, 16, PI / 2)
    lump(gold, 0.52, 1.28, z + j * 0.33, 0.117, 0.11, 0.127, 0, 1)
    cyl(timber, 0, 5.31, z + j * 0.07, 0.608, 0.301, 1, 20, PI / 2)
    cyl(0xffbf5c, 0, 5.31, z + j * 0.239, 0.453, 0.067, 1, 20, PI / 2)
    for (let i = 0; i < 4; i++)
      box(timber, 0, 5.31, z + j * 0.289, 0.044, 0.917, 0.076, 0, 0, (i * PI) / 4)
    lump(gold, 0, 5.31, z + j * 0.331, 0.121)

    for (let i = 0; i < 3; i++)
      box(0xb7a998, 0, 0.09 + i * 0.15, z + j * (0.8 - i * 0.3), 2.65 - i * 0.2, 0.2, 0.65)
    for (let y of [0.68, 2.4, 4]) box(timber, j * 2.989, y, 0, 0.23, 0.23, 5.27)
    for (let i = -1; i <= 1; i++) box(timber, j * 2.96, 2.32, 1.43 * i, 0.18, 3.4, 0.22)
    for (const side of [-1, 1]) {
      const x = j * 3.054
      box(dark, x, 2.52, side * 0.764, 0.22, 1.39, 0.86)
      box(0xffbf5c, x + j * 0.122, 2.5, side * 0.764, 0.045, 1.141, 0.665)
      for (const h of [2.4, 2.85]) box(timber, x + j * 0.152, h, side * 0.764, 0.06, 0.071, 0.73)
      box(timber, x + j * 0.153, 2.49, side * 0.764, 0.065, 1.19, 0.074)
      box(timber, x + j * 0.146, 1.84, side * 0.764, 0.39, 0.143, 1.08)
    }
    // deep eaves and individual overlapping clay shingles
    box(roof[0], j * 1.74, 5.34, 0, 5.09, 0.22, 6.5, 0, 0, (-j * PI) / 4)
    for (let i = 0; i < 14; i++)
      for (let q = 0; q < 16; q++) {
        const x = 0.11 + i * 0.249
        shape(
          'roof',
          tile,
          pick(roof),
          j * (x + 0.088),
          7.25 - x,
          q * 0.391 - 3.024 + (i % 2) * 0.173,
          0.57,
          0.125,
          0.391,
          0,
          j > 0 ? 0 : PI,
          -0.635,
        )
      }
    for (let t of [-1, 1]) beam(dark, 0, 7.36, t * 3.23, j * 3.68, 3.66, t * 3.23, 0.25)
    box(dark, j * 3.47, 3.65, 0, 0.21, 0.23, 6.59)
  }
  for (let i = -8; i <= 8; i++) cyl(roof[(i + 8) % 4], 0, 7.36, i * 0.39, 0.191, 0.422, 1.14, 12, PI / 2)
  box(0x938071, 1.9, 6.65, -0.9, 0.85, 2.91, 0.84)
  box(0xbba998, 1.9, 7.95, -0.9, 0.97, 0.13, 0.98)
  for (const s of [-1, 1]) {
    cyl(0x91452f, 1.9, 8.52, -0.9 + s * 0.211, 0.173, 0.59, 1.12)
    cyl(0x462e2a, 1.9, 8.822, -0.9 + s * 0.211, 0.201, 0.094)
  }
  box(iron, 1.9, 8.17, -0.9, 1.02, 0.22, 1.02)
  barrel(-2.72, 3.18)
  crate(3, 0, 3.07)
  lamp(1.08, 2.59, 3.1)
}
function mountain(kind) {
  const palette = [
    [0x514f55, 0x68676e, 0x959097, 0xc0bdb3],
    [0x3e5366, 0x64798b, 0xaec8db, 0xf4fcff],
    [0x733e34, 0x964f35, 0xc27448, 0xe5a05c],
  ][kind]
  const seed = random(30 + kind)
  for (let i = 0; i < 8; i++) {
    const a = 2.4 * i,
      r = i === 0 ? 0 : 0.51 + seed() * 0.23
    const x = r * sin(a),
      z = r * cos(a),
      h = (i === 0 ? 1.83 : 1.55 - r * 0.81) * (0.8 + seed() * 0.38)
    const w = i === 0 ? 0.97 : 0.34 + seed() * 0.23
    cyl(palette[0], x, h * 0.26, z, w, h * 0.66, 0.74, 7, 0.035, a)
    cyl(palette[1], x, h * 0.66, z, w * 0.76, h * 0.48, 0.6, 7, 0.13, a)
    cyl(palette[2], x, h * 0.85, z, w * 0.61, h * 0.32, 0.7, 7, 0.085, a)
    if (kind === 1 || i % 3 === 0) cyl(palette[3], x, h, z, w * 0.48, h * 0.29, 0.46, 7, 0.12, a)
    if (i > 0) lump(palette[i % 3], x * 1.35, 0.04, z * 1.35, 0.24, 0.31, 0.25, a)
  }
}
function tower(beacon) {
  cyl(0x655e60, 0, 0.26, 0, 2.13, 0.53, 0.96, 12)
  for (let i = 0; i < 7; i++) {
    const r = 1.99 - i * 0.114
    cyl(
      beacon && i % 3 === 2 ? 0xa23425 : i % 2 ? 0xd4c19b : 0xecdfba,
      0,
      0.92 + i * 0.81,
      0,
      r,
      0.825,
      (r - 0.115) / r,
      12,
    )
    if (i === 2 || i === 5)
      for (let j = 0; j < 4; j++)
        box(
          0x263846,
          Math.sin((j * PI) / 2) * r,
          0.87 + i * 0.81,
          Math.cos((j * PI) / 2) * r,
          0.37,
          0.67,
          0.085,
          0,
          (j * PI) / 2,
        )
  }
  box(oak, 0, 1.17, 1.9, 1, 1.7, 0.28)
  for (const i of [-1, 1]) box(timber, i * 0.54, 1.17, 1.95, 0.15, 1.96, 0.29)
  box(timber, 0, 2.08, 1.95, 1.38, 0.22, 0.35)
  cyl(timber, 0, 6.22, 0, 1.56, 0.23, 1, 12)
  if (beacon) {
    cyl(gold, 0, 6.99, 0, 0.91, 1.37, 1, 12)
    for (let j = 0; j < 8; j++) {
      const a = (PI * j) / 4
      cyl(iron, sin(a) * 1.1, 7, cos(a) * 1.1, 0.07, 1.45)
      cyl(iron, sin(a) * 1.48, 6.65, cos(a) * 1.48, 0.055, 0.72)
    }
    cyl(iron, 0, 7.77, 0, 1.31, 0.2, 1, 12)
  }
  const y = beacon ? 8.47 : 7.23
  cyl(beacon ? 0x305164 : 0x9b4424, 0, y, 0, 1.92, 1.94, 0.04, 12)
  cyl(gold, 0, y + 1.06, 0, 0.115, 0.56)
  box(beacon ? 0xedb52e : 0xb53f33, 0.54, y + 1.11, 0, 1, 0.48, 0.06)
  lamp(-1.27, 0, 1.2)
}
function sails() {
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2
    beam(timber, 0, 0, 0, sin(a) * 3.94, cos(a) * 3.94, 0, 0.14)
    for (let k = 0; k < 8; k++) {
      let r = 1.23 + k * 0.34
      box(linen, sin(a) * r + 0.42 * cos(a), cos(a) * r - 0.42 * sin(a), 0, 0.76, 0.325, 0.061, 0, 0, -a)
    }
    beam(
      oak,
      sin(a) * 1.05 + cos(a) * 0.8,
      cos(a) * 1.05 - sin(a) * 0.8,
      0,
      sin(a) * 3.83 + cos(a) * 0.8,
      cos(a) * 3.83 - sin(a) * 0.8,
      0,
      0.081,
    )
  }
  cyl(timber, 0, 0, -0.35, 0.3, 1.34, 1, 10, PI / 2)
  lump(gold, 0, 0, 0.41, 0.23)
}
function stoneArch() {
  for (const j of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      box(i % 2 ? stone : 0x6a6774, 1.54 * j, i * 0.59 + 0.29, 0, 1.18, 0.568, 1.38, 0, 0, -j * 0.07)
    box(0x087887, 1.5 * j, 2.41, 0.77, 0.71, 2.26, 0.08)
    box(gold, 1.5 * j, 2.56, 0.82, 0.39, 0.39, 0.09, 0, 0, 0.79)
  }
  for (let i = -5; i <= 5; i++) {
    let a = i * 0.29
    box(i === 0 ? pale : stone, 1.6 * sin(a), 3.84 + 1.6 * cos(a), 0, 0.54, 0.91, 1.53, 0, 0, -a)
  }
}

function well() {
  for (const [r, h, y, c] of [
    [2.24, 0.19, 0.1, stone],
    [2, 0.45, 0.37, 0x596071],
    [1.84, 0.12, 0.58, 0x239395],
    [0.77, 0.29, 0.72, stone],
    [0.375, 1.11, 1.23, 0x465573],
    [0.79, 0.16, 1.79, gold],
  ])
    cyl(c, 0, y, 0, r, h, 1, 32)
  profile('font', pale, 0, 1.69, 0, [
    [-0.55, 0.62],
    [-0.44, 0.591],
    [-0.36, 0.452],
    [-0.19, 0.417],
    [-0.04, 0.637],
    [0.065, 0.824],
    [0.127, 0.955],
    [0.258, 0.973],
    [0.32, 0.877],
    [0.228, 0.754],
    [0.202, 0],
  ])
  cyl(0x28b2b4, 0, 2.018, 0, 0.839, 0.039, 1, 32)
  cyl(gold, 0, 1.877, 0, 0.986, 0.056, 1, 32)
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16,
      x = sin(a),
      z = cos(a)
    box(i % 2 ? 0xb5b7ba : 0xd9cdb7, x * 1.91, 0.65, z * 1.91, 0.728, 0.31, 0.43, 0, a)
    box(i % 2 ? stone : 0x777d86, x * 1.88, 0.355, z * 1.88, 0.708, 0.32, 0.38, 0, a)
    if (i % 4 === 0) {
      cyl(stone, x * 1.9, 0.94, z * 1.9, 0.23, 0.39, 1, 6)
      cyl(gold, x * 1.9, 1.17, z * 1.9, 0.28, 0.13, 1, 6)
      lump(0x42ebed, x * 1.9, 1.37, z * 1.9, 0.17, 0.27, 0.17)
    }
    if (i % 2 === 0) {
      box(gold, x * 0.55, 1.32, z * 0.55, 0.107, 0.82, 0.1, 0, a)
      const curve = () =>
        new T.TubeGeometry(
          new T.QuadraticBezierCurve3(
            new T.Vector3(0, 0, 0.796),
            new T.Vector3(0, 0.27, 1.43),
            new T.Vector3(0, -1.34, 1.479),
          ),
          14,
          0.049,
          5,
          false,
        )
      shape('stream', curve, 0x93ebec, 0, 1.977, 0, 1, 1, 1, 0, a)
      for (let j = 0; j < 7; j++) {
        const radius = 1.496 + 0.12 * cos(j * 2.7)
        lump(
          0xb7ecf4,
          x * radius + 0.071 * sin(j),
          0.661 + 0.043 * sin(j * 2.4),
          z * radius + 0.091 * cos(j),
          0.07,
          0.064,
          0.082,
        )
      }
    }
  }
}
function stall() {
  box(timber, 0, 0.56, 0, 4.3, 1.1, 2.11)
  for (let i = -5; i <= 5; i++) box(i % 2 ? oak : cut, i * 0.39, 0.56, 1.06, 0.37, 0.98, 0.12)
  box(cut, 0, 1.13, 0, 4.5, 0.15, 2.36)
  for (let i of [-1, 1]) for (let j of [-1, 1]) box(timber, i * 2, 1.54, j, 0.16, 3.07, 0.16)
  for (let i = -5; i <= 5; i++) {
    let x = i * 0.435,
      c = i % 2 ? 0x00898c : linen
    for (let j of [-1, 1]) box(c, x, 3.11, j * 0.79, 0.435, 0.115, 1.89, j * 0.55)
    box(c, x, 2.44, 1.61, 0.43, 0.42, 0.09)
    cyl(c, x, 2.17, 1.61, 0.223, 0.25, 0, 4, PI, 0)
  }
  box(timber, 0, 3.68, 0, 5.09, 0.16, 0.17)
  for (let i = -1; i <= 1; i++) {
    box(timber, i * 1.19, 1.31, 0.64, 1.16, 0.19, 0.94)
    for (let j = 0; j < 15; j++)
      lump(
        [0xdf3420, 0x8fb729, 0xffa912][i + 1],
        i * 1.19 + (rnd() - 0.5) * 0.81,
        1.53 + rnd() * 0.16,
        0.66 + (rnd() - 0.5) * 0.64,
        0.18,
      )
  }
  barrel(2.56, 0.57)
  crate(-2.62, 0, 0.6)
  crate(-2.69, 0.84, 0.59, 0.65)
  barrel(2.53, -0.42)
}
function flowers(x, z, c, n, y = 0) {
  for (let i = 0; i < n; i++) {
    let a = rnd() * TAU,
      r = rnd() * 0.49
    const h = 0.22 + rnd() * 0.4,
      X = x + sin(a) * r,
      Z = z + cos(a) * r
    beam(0x366625, X, y, Z, X + 0.06, y + h, Z, 0.035)
    lump(c, X + 0.06, y + h, Z, 0.108, 0.103, 0.106)
  }
}
export function model(o) {
  let t = o.type,
    kind = o.style || 0
  if (t === 'herb') kind = o.plant || 'herb'
  if (t === 'tree') {
    const id = Number(o.id.slice(1)) || 0
    kind =
      { bog: 8, orchard: 2 + (id % 2), steppe: 3, frost: 7 }[biome(o.x, o.z)] ??
      (o.z < -22 || o.x < -24 ? 6 : id % 6)
  }
  const previous = rnd
  rnd = random(5213 + (Number(kind) || 0) * 61)
  let m = cached(t + kind + '-' + (o.decor || 0) + '-' + (o.wear || 0), () => {
    switch (t) {
      case 'peak':
        mountain(kind)
        break
      case 'beacon':
      case 'mill':
        tower(t === 'beacon')
        break
      case 'arch':
        stoneArch()
        break
      case 'farm': {
        // Red timber barn, double doors, a hay loft and grain silos.
        const red = 0x9b3729,
          straw = 0xedb34b
        box(stone, 0, 0.26, 0, 5.4, 0.52, 4.42)
        box(red, 0, 1.98, 0, 5.32, 3.14, 4.31)
        box(0xc55137, 0, 3.42, 0, 3.67, 3.67, 4.29, 0, 0, PI / 4)
        for (const j of [-1, 1]) {
          const z = j * 2.22
          for (let x = -2.5; x <= 2.5; x += 0.5)
            box(x % 1 ? 0xab4231 : red, x, 1.98, z, 0.418, 3.16, 0.11)
          for (const d of [-1, 1]) {
            box(oak, d * 0.65, 1.41, z + j * 0.12, 1.28, 2.77, 0.17)
            for (let i = 0; i < 5; i++)
              box(timber, d * (0.13 + i * 0.24), 1.41, z + j * 0.21, 0.04, 2.74, 0.07)
            box(linen, d * 1.35, 1.5, z + j * 0.28, 0.14, 3, 0.13)
            for (const a of [-1, 1])
              box(cut, d * 0.65, 1.38, z + j * 0.27, 0.11, 2.88, 0.12, 0, 0, a * 0.41)
            box(linen, d * 2.6, 1.82, z + 0.01, 0.16, 3.65, 0.21)
          }
          box(linen, 0, 3.44, z, 5.45, 0.21, 0.23)
          box(dark, 0, 4.21, z, 0.94, 1.03, 0.12)
          box(straw, 0, 3.89, z + j * 0.09, 0.8, 0.36, 0.25)
          box(0x394251, j * 1.43, 4.34, 0, 3.68, 0.22, 5.18, 0, 0, -j * 0.6)
          for (let i = -2; i <= 2; i++)
            box(0x555969, j * 1.43, 4.47, i, 3.71, 0.095, 0.1, 0, 0, -j * 0.6)
          box(linen, j * 1.43, 4.34, j * 2.6, 3.76, 0.2, 0.17, 0, 0, -j * 0.6)
          for (let i = -2; i <= 2; i++) box(timber, 2.67 * j, 1.9, i, 0.13, 3.25, 0.12)
        }
        box(timber, 0, 5.42, 0, 0.31, 0.25, 5.32)
        lamp(1.81, 2.48, 2.54)
        for (let i = 0; i < 3; i++) {
          const x = -2.13 + (i === 2 ? 0.37 : i * 0.76),
            y = i === 2 ? 1.09 : 0.42
          cyl(straw, x, y, 2.78, 0.41, 0.83, 1, 10)
          for (const d of [-1, 1]) cyl(oak, x, y + 0.23 * d, 2.78, 0.424, 0.052)
        }
        cyl(0xada091, 2.97, 1.91, -1.7, 0.98, 3.82, 1, 14)
        for (let i = 1; i < 6; i++) cyl(iron, 2.97, 0.64 * i, -1.7, 1, 0.065, 1, 14)
        cyl(0x4c5862, 2.97, 4.27, -1.7, 1.13, 0.97, 0.05, 14)
        break
      }
      case 'stump':
        cyl(oak, 0, 0.33, 0, 0.52, 0.65, 0.85, 10)
        cyl(cut, 0, 0.665, 0, 0.416, 0.03, 1, 10)
        cyl(timber, 0, 0.687, 0, 0.24, 0.02, 1, 10)
        for (let i = 0; i < 6; i++)
          beam(oak, 0, 0.45, 0, 0.72 * sin(i * 1.047), 0.03, 0.72 * cos(i * 1.047), 0.19)
        break
      case 'tree':
        woodland(kind, cyl)
        break
      case 'piazza':
        square(kind)
        break
      case 'palace':
        palaceFront()
        break
      case 'district':
        townBuilding(kind)
        break
      case 'tailor': {
        const silk = [0x903d7f, 0x245593, 0xae481a][kind]
        box(timber, 0, 0.43, 0, 3.3, 0.86, 1.58)
        for (let i = -6; i <= 6; i++) {
          const shade = i % 2 ? silk : linen
          box(shade, i * 0.272, 2.64, 0, 0.28, 0.14, 2.7, 0.19)
          box(shade, i * 0.272, 2.28, 1.3, 0.28, 0.34, 0.11)
          lump(shade, i * 0.272, 2.1, 1.3, 0.14, 0.12, 0.065)
        }
        for (const j of [-1, 1]) {
          cyl(oak, 1.51 * j, 1.36, -0.57, 0.087, 2.79)
          lump(gold, 1.51 * j, 2.96, -0.57, 0.129)
          box(gold, 0, 0.83 * j + 0.87, 0.82, 3.3, 0.08, 0.07)
        }
        box(silk, 0, 0.48, 0.84, 3.34, 0.88, 0.1)
        for (let i = 0; i < 5; i++) {
          const tint = [0x0a8c94, 0xeba635, 0xcc5258, 0x564987, 0x328068][i]
          cyl(tint, -1.26 + i * 0.29, 1.39, 0.09, 0.18, 1.02 + i * 0.08, 1, 9, 0.22)
          box(tint, 0.73, 0.92 + i * 0.125, 0.56, 1.19, 0.13, 0.69)
        }
        for (const j of [-1, 1]) box(linen, 0, 0.41, 0.92, 0.07, 0.69, 0.08, 0, 0, j * 0.57)
        break
      }
      case 'inn':
      case 'house':
        if (o.wear)
          for (let i = 0; i < o.wear; i++)
            box(0x453123, 0, 0.59 + i * 0.48, 3.15, 2.4, 0.24, 0.14, 0, 0, i % 2 ? -0.3 : 0.3)

        building(kind)
        if (o.decor === 1) {
          for (let j of [-1, 1]) {
            box(oak, j * 2.02, 0.58, 3.39, 1.12, 0.75, 0.48)
            flowers(j * 2.02, 3.39, 0xff8822, 18)
          }
        }
        if (o.decor === 2) {
          for (let j of [-1, 1]) {
            box(timber, j * 1.72, 0.71, 3.18, 0.16, 1.39, 0.16)
            lamp(j * 1.72, 1.77, 3.18)
          }
          box(oak, 2.1, 0.42, 3.91, 1.95, 0.16, 0.51)
          for (let x of [1.32, 2.87]) box(timber, x, 0.2, 3.91, 0.16, 0.38, 0.42)
        }
        break
      case 'well':
        well()
        break
      case 'stall':
        stall()
        break
      case 'lamp':
        cyl(timber, 0, 1.78, 0, 0.111, 3.6, 0.89, 8)
        cyl(iron, 0, 0.41, 0, 0.21, 0.82, 0.7, 8)
        for (let y of [0.78, 2.72, 3.44]) cyl(gold, 0, y, 0, 0.145, 0.09)
        box(timber, 0, 3.25, 0, 1.85, 0.13, 0.14)
        beam(timber, 0, 2.6, 0, 0.7, 3.25, 0, 0.088)
        lamp(0.72, 2.69, 0)
        cyl(gold, 0, 3.83, 0, 0.18, 0.5, 0, 5)
        box(0x087482, -0.48, 2.42, 0, 0.77, 1.51, 0.045)
        box(gold, -0.48, 2.48, 0.04, 0.41, 0.41, 0.045, 0, 0, PI / 4)
        box(0x076677, -0.48, 2.48, 0.08, 0.23, 0.23, 0.035, 0, 0, PI / 4)
        for (let h of [1.73, 3.11]) box(gold, -0.48, h, 0.02, 0.78, 0.065, 0.067)
        break
      case 'fence':
        for (let i of [-1, 0, 1]) {
          box(timber, i * 1.11, 0.58, 0, 0.17, 1.16, 0.18)
          box(cut, i * 1.11, 1.18, 0, 0.22, 0.11, 0.21)
        }
        for (let h of [0.41, 0.86]) box(oak, 0, h, 0.055, 2.67, 0.135, 0.13, 0, 0, 0.04)
        flowers(-0.8, 0.29, 0xffbd2d, 11)
        flowers(0.33, 0.18, 0xfff3cf, 9)
        break
      case 'rock':
        for (let i = 0; i < 8; i++)
          lump(
            pick([stone, 0x576473, 0x394252]),
            rnd() * 1.27 - 0.65,
            rnd() * 0.31,
            rnd() * 1.02 - 0.51,
            0.49 + rnd() * 0.49,
            0.41 + rnd() * 0.79,
            0.54,
            rnd() * 6,
          )
        for (let i = -1; i <= 1; i++)
          cyl(0xa6c0d0, i * 0.32, 0.98, 0.39, 0.2, 0.73, 0, 5, 0.3, 0.2, -i * 0.45)
        break
      case 'herb':
        for (let i = 0; i < 9; i++)
          cyl(0x488139, 0.2 * sin(i * 2), 0.23, 0.2 * cos(i * 2), 0.13, 0.65, 0, 5, 0.71, i * 2)
        flowers(0, 0, herbs[kind][1], 14)
        if (kind !== 'herb')
          for (const s of [-1, 1])
            lump(herbs[kind][1], s * 0.18, 0.55 + s * 0.075, 0.06, 0.134, 0.158, 0.134)
        break
      case 'lodge': {
        const red = camps[kind].color
        cyl(0x51362c, 0, 0.98, 0, 2.25, 2, 0.92, 9)
        for (let i = 0; i < 18; i++) {
          const a = (i * TAU) / 18
          const x = sin(a),
            z = cos(a)
          cyl(i % 2 ? timber : oak, 2.1 * x, 1, 2.1 * z, 0.145, 2.24, 1, 6)
          if (i % 2) beam(dark, 2.57 * x, 1.8, 2.57 * z, 0.15 * x, 4.4, 0.15 * z, 0.146)
        }
        cyl(dark, 0, 1.94, 0, 2.68, 0.22, 0.93, 9)
        cyl(red, 0, 2.76, 0, 2.58, 1.61, 0.39, 9)
        cyl(0x4d3025, 0, 3.8, 0, 1.16, 0.83, 0.14, 9)
        box(0x251a20, 0, 0.88, 2.19, 1.39, 1.79, 0.21)
        box(dark, 0, 1.86, 2.37, 2.4, 0.32, 0.44)
        for (const j of [-1, 1]) {
          cyl(iron, j * 0.82, 1, 2.25, 0.17, 2, 1, 6)
          cyl(linen, j * 1.41, 2.5, 2.07, 0.26, 1.98, 0, 7, -0.12, 0, -j * 0.39)
          box(gold, j * 1.86, 1.29, 1.24, 0.42, 0.49, 0.39, 0, j * 0.63)
        }
        lump(linen, 0, 2.31, 2.23, 0.56, 0.52, 0.33)
        box(linen, 0, 2, 2.47, 0.5, 0.4, 0.27)
        for (const j of [-1, 1]) lump(dark, j * 0.21, 2.34, 2.49, 0.157)
        break
      }
      case 'watch': {
        for (const sign of [-1, 1]) {
          for (const z of [-1, 1]) {
            cyl(timber, sign * 0.91, 2.11, z * 0.91, 0.184, 4.33, 1, 6)
            cyl(dark, sign * 0.91, 4.65, z * 0.91, 0.22, 1.12, 0, 6)
            beam(oak, sign * 0.9, 0.38, z * 0.93, -sign * 0.9, 2.93, z * 0.93, 0.159)
          }
          box(oak, 0, 3.69, sign * 1.16, 2.5, 0.15, 0.15)
          box(oak, sign * 1.16, 3.69, 0, 0.15, 0.15, 2.5)
          cyl(timber, sign * 0.39, 1.42, 1.16, 0.067, 3.19)
        }
        for (let j = 0; j < 8; j++) box(cut, 0, 0.25 + j * 0.36, 1.19, 0.93, 0.092, 0.1)
        box(oak, 0, 2.99, 0, 2.72, 0.24, 2.72)
        box(camps[kind].color, 0, 3.04, 1.32, 0.82, 1.42, 0.09)
        box(linen, 0, 3.02, 1.39, 0.38, 0.38, 0.05, 0, 0, 0.78)
        cyl(dark, 0, 4.87, 0, 2.15, 1.17, 0.09, 4, 0, 0.785)
        break
      }
      case 'stake':
        cyl(oak, 0, 0.84, 0, 0.238, 1.68, 1, 6)
        cyl(cut, 0, 1.95, 0, 0.24, 0.55, 0, 6)
        for (const y of [0.5, 1.28]) box(timber, 0, y, 0, 0.62, 0.18, 0.52)
        break
      case 'standard':
        cyl(timber, 0, 1.93, 0, 0.133, 3.86, 1, 6)
        cyl(linen, 0, 4.03, 0, 0.16, 0.53, 0, 5)
        box(iron, 0, 3.49, 0, 1.64, 0.15, 0.15)
        box(camps[kind].color, 0, 2.44, 0.14, 1.26, 1.96, 0.07)
        for (const j of [-1, 1]) box(linen, j * 0.23, 2.48, 0.21, 0.17, 1.04, 0.05, 0, 0, -j * 0.41)
        box(gold, 0, 2.95, 0.22, 0.32, 0.32, 0.06, 0, 0, 0.785)
        break
      case 'brazier':
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628
          lump(0x564744, 0.83 * sin(a), 0.16, 0.83 * cos(a), 0.27, 0.23, 0.27)
          cyl(
            i % 2 ? 0xff6623 : 0xffbd19,
            0.3 * sin(a),
            0.62,
            0.3 * cos(a),
            0.36,
            1 + sin(a * 4) * 0.43,
            0,
            5,
            0.31,
            a,
          )
        }
        cyl(0xffed96, 0, 0.7, 0, 0.41, 1.53, 0, 6)
        break
      case 'seal': {
        const tint = kind === 2 ? 0x60ffb9 : kind ? 0x66ebff : 0xff9f36
        cyl(0x342c44, 0, 0.21, 0, 0.79, 0.42, 0.8, 8)
        cyl(tint, 0, 0.45, 0, 0.63, 0.1, 1, 8)
        cyl(0x5d5061, 0, 0.78, 0, 0.57, 0.6, 0.7, 8)
        cyl(gold, 0, 1.11, 0, 0.53, 0.1, 1, 8)
        for (let j = 0; j < 4; j++) {
          const a = (j * PI) / 2
          cyl(iron, sin(a) * 0.47, 1.42, cos(a) * 0.47, 0.14, 0.77, 0, 5)
        }
        for (const s of [-1, 1]) cyl(tint, 0, 1.99 + s * 0.39, 0, 0.5, 0.78, 0, 5, s === 1 ? 0 : PI)
        box(linen, 0, 1.98, 0.424, 0.254, 0.254, 0.118, 0, 0, 0.785)
        break
      }
      case 'portal': {
        const tint = kind ? 0x58f4fa : 0xffa031
        box(0x211c36, 0, 1.2, 0, 2.4, 2.5, 0.65)
        for (let i = 0; i < 5; i++) box(0x615268, 0, 0.08 + i * 0.13, 1.3 - i * 0.26, 2.4, 0.15, 0.38)
        for (const j of [-1, 1]) {
          for (let i = 0; i < 5; i++)
            box(i % 2 ? 0x736578 : 0x5c5364, j * 1.2, i * 0.47 + 0.23, 0, 0.62, 0.45, 1)
          box(tint, j * 0.87, 1.36, 0.41, 0.078, 2, 0.1)
          lump(tint, j * 1.19, 1.66, 0.61, 0.14, 0.35, 0.14)
        }
        for (let i = -5; i <= 5; i++) {
          const a = i * 0.305
          box(0x847285, sin(a) * 1.2, 2.16 + cos(a) * 1.2, 0, 0.4, 0.6, 1, 0, 0, -a)
        }
        box(tint, 0, 2.27, 0.46, 0.39, 0.39, 0.17, 0, 0, 0.785)
        break
      }
      case 'ruin':
        for (let i = -1; i <= 1; i++) {
          box(0x48435a, i * 1.21, 1.7, 0, 1.1, 4.1 - Math.abs(i), 1.4, 0, 0, -i * 0.13)
          box(0xf1662a, i * 1.25, 2, 0.75, 0.49, 0.49, 0.12, 0, 0, 0.78)
        }
        break
      case 'cache':
      case 'loot':
        crate(-0.05, 0, 0, 0.87)
        box(gold, 0, 0.55, 0.49, 0.32, 0.29, 0.15)
        break
    }
  })
  rnd = previous
  if (t === 'tree') {
    m.leaves = crown(kind)
    m.add(m.leaves)
  }
  if (t === 'mill') m.rotor = part(m, 0, 5.35, 2.04, 'sails', sails)
  m.position.set(o.x, 0, o.z)
  m.rotation.y = o.a || 0
  m.scale.setScalar(o.s || 1)
  if (t === 'house') m.scale.y *= 1 + (o.size || 0) * 0.14
  return m
}
export function crystal() {
  return cached('crystal', () => {
    cyl(0x15ddff, 0, -0.55, 0, 0.001, 1.1, 600, 6)
    cyl(0x8cffff, 0, 0.44, 0, 0.6, 0.88, 0, 6)
    for (let i = 0; i < 6; i++)
      beam(0xffffca, 0, -1.1, 0, sin((i * PI) / 3) * 0.6, 0, cos((i * PI) / 3) * 0.6, 0.035)
  })
}
export function jetty() {
  const m = cached('jetty', () => {
    for (let j = -14; j <= 14; j++) {
      box(j % 4 === 0 ? cut : oak, j * 0.45, 0.09, 0, 0.436, 0.165, 3.24)
      if ((j + 14) % 4 === 0)
        for (let k of [-1, 1]) {
          cyl(timber, j * 0.45, 0.27, k * 1.62, 0.137, 1.31)
          cyl(cut, j * 0.45, 0.96, k * 1.62, 0.15, 0.13)
          if (j < 14 && j !== 10)
            beam(0xb7924d, j * 0.45, 0.82, k * 1.62, (j + 4) * 0.45, 0.82, k * 1.62, 0.065)
        }
    }
    barrel(-3.2, -1.12, 0.16)
    crate(-2.44, 0.16, -1.17, 0.71)
  })
  m.position.set(pier.x, 0, pier.z)
  return m
}
export function fishingBoat() {
  const m = cached('boat', () => {
    for (let i = -5; i <= 5; i++) {
      const width = 1.1 - 0.028 * i * i
      box(oak, 0, 0.13, i * 0.48, width * 2, 0.4, 0.5)
      for (const j of [-1, 1]) {
        box(timber, width * j, 0.44, i * 0.48, 0.18, 0.57, 0.53, 0, -0.105 * i * j)
        box(cut, width * j, 0.77, i * 0.48, 0.21, 0.13, 0.5, 0, -0.105 * i * j)
      }
      if (i === -3 || i === 3) box(cut, 0, 0.6, i * 0.48, width * 2, 0.22, 0.47)
    }
    cyl(timber, 0, 2.52, 0, 0.085, 4.7)
    const yaw = -0.99
    box(oak, 0, 4.36, 0, 3.38, 0.12, 0.12, 0, yaw)
    for (let i = 0; i < 11; i++) {
      const t = i / 10,
        curve = sin(t * PI) * 0.37
      box(
        i > 4 && i < 7 ? 0xc14625 : linen,
        curve * sin(yaw),
        4.26 - t * 2.94,
        curve * cos(yaw),
        2.95 - t * 0.36,
        0.337,
        0.075,
        -0.37 * cos(t * PI),
        yaw,
      )
    }
    box(gold, 0.46 * cos(yaw), 4.83, -0.46 * sin(yaw), 0.96, 0.43, 0.07, 0, yaw)
  })
  m.position.set(pier.x + 5.33, 0.012, pier.z - 3.1)
  m.rotation.y = 1.39
  return m
}

export function bridgeModel(z) {
  const x = river(z)
  for (let i = -11; i <= 11; i++) {
    const y = 0.038 + 0.13 * cos(i * 0.138)
    box(i % 2 ? oak : 0xbc7740, i * 0.455, y, 0, 0.435, 0.115, 3.54, 0, 0, -i * 0.005)
    for (let j of [-1, 1]) {
      if ((i + 10) % 4 === 0) {
        cyl(timber, i * 0.455, 0.38, j * 1.73, 0.14, 1.42, 1, 7)
        cyl(cut, i * 0.455, 1.12, j * 1.73, 0.17, 0.1)
      }
      box(timber, 0, 0.9, j * 1.73, 10, 0.143, 0.16)
    }
  }
  let m = mesh()
  m.position.set(x, 0, z)
  return m
}
function leafBlade() {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 0, 0, -0.5, 0.53, 0, 0, 0.58, 0.13, 0.5, 0.53, 0, 0, 1, 0.29], 3),
  )
  g.setAttribute('uv', new T.Float32BufferAttribute([0.5, 0, 0, 0.5, 0.5, 0.6, 1, 0.5, 0.5, 1], 2))
  g.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3])
  g.computeVertexNormals()
  return g
}
export function meadow(X, Z, lite = false) {
  rnd = random(2702 + X * 911 + Z * 247)
  for (let i = 0; i < (lite ? 185 : 570); i++) {
    let x = X + rnd() * 12,
      z = Z + rnd() * 12,
      d = road(x, z),
      b = bank(x, z)
    if (bridge({ x, z }) || (Math.abs(x - pier.x) < 7 && Math.abs(z - pier.z) < 2.1)) continue
    if (Math.abs(x + 140) < 5 && z >= 190 && z < 209) continue
    if (towns.slice(1).some((t) => Math.hypot(x - t.x, z - t.z) < 8)) continue
    if (camps.some((c) => Math.hypot(c.x - x, c.z - z) < 9)) continue
    if (b < -0.46) {
      // Floating clusters of water lilies are restricted to sheltered shallows.
      if (b > -3.4 && i % 18 === 0 && coast(x, z) > 15 && Math.abs(x - river(z)) > riverWidth(z) + 4) {
        for (let l = 0; l < 4; l++) {
          const a = l * 2.4
          cyl(
            l % 2 ? 0x67a545 : 0x398052,
            x + sin(a) * 0.26,
            0.051,
            z + cos(a) * 0.26,
            0.15 + rnd() * 0.14,
            0.028,
            1,
            7,
          )
        }
        for (let l = 0; l < 7; l++)
          lump(
            l % 2 ? 0xf8bdde : 0xfff0f3,
            x + sin(l) * 0.091,
            0.11,
            z + cos(l) * 0.091,
            0.062,
            0.1,
            0.082,
          )
        lump(0xffc836, x, 0.16, z, 0.062)
      }
      continue
    }
    if (d < -0.5 && rnd() < 0.91) continue
    const region = biome(x, z)
    if (region === 'frost' && b > 0.4) {
      if (i % 18 === 0)
        lump(
          i % 3 ? 0xa2b9cb : 0xf9ffff,
          x,
          0.012,
          z,
          0.16 + rnd() * 0.48,
          0.06 + rnd() * 0.16,
          0.33,
          rnd(),
        )
      continue
    }
    if (region === 'beach' && b > 0.6) {
      if (i % 31 === 0) lump(i % 2 ? 0xebb195 : 0xffe6d3, x, 0.025, z, 0.085, 0.043, 0.15, rnd())
      continue
    }
    if (region === 'steppe' && b > 0.6) {
      if (i % 12 === 0)
        for (let j = 0; j < 6; j++)
          cyl(
            0xe5b14c,
            x + 0.15 * sin(j),
            0.25,
            z + 0.15 * cos(j),
            0.084,
            0.52 + rnd() * 0.33,
            0,
            4,
            0.34,
            j,
          )
      if (i % 36 === 0) lump(0x984729, x, 0.064, z, 0.26, 0.187, 0.33)
      continue
    }
    if (
      region === 'orchard' &&
      d > 0 &&
      Math.hypot(x + 105, z - 203) < 15 &&
      Math.hypot(x + 105, z - 203) > 4
    ) {
      for (let j = 0; j < 4; j++)
        cyl(
          j % 2 ? 0xe19b20 : 0xffcc48,
          x + 0.16 * sin(j * 2),
          0.34,
          z + 0.13 * cos(j * 2),
          0.05,
          0.82 + rnd() * 0.3,
          0.54,
          4,
          0.19,
          j,
        )
      continue
    }
    if (b < (region === 'bog' ? 2.1 : 0.41)) {
      if (i % 3 === 0)
        lump(
          pick([stone, 0x535756, 0xafaa8d]),
          x,
          0.07,
          z,
          0.22 + rnd() * 0.41,
          0.16 + rnd() * 0.33,
          0.3,
          rnd(),
        )
      else if (i % 4 === 0)
        for (let k = 0; k < 6; k++)
          cyl(
            0x739547,
            x + rnd() * 0.3,
            0.43,
            z + rnd() * 0.3,
            0.044,
            0.7 + rnd() * 0.8,
            0.5,
            4,
            rnd() * 0.32,
            k,
          )
      continue
    }
    if (d < 0.4) {
      if (rnd() < 0.42)
        lump(pick([0x96836a, 0xd7b684]), x, 0.018, z, 0.05 + rnd() * 0.12, 0.063, 0.12, rnd())
      continue
    }
    if (i % 21 === 0) {
      const c = pick([0xffcc28, 0xfffcde, 0xfffcde, 0xf59218, 0xc3a3ff, 0xed4933])
      for (let l = 0; l < 8; l++)
        lump(c, x + rnd() * 0.67, 0.15 + rnd() * 0.15, z + rnd() * 0.67, 0.069, 0.081, 0.071)
    }
    if (i % 28 === 0 && d > 1.3) {
      // Low rosettes with broad outer leaves and a brighter upright heart.
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          X = x + sin(a) * 0.37,
          Z = z + cos(a) * 0.37
        const reach = 0.26 + rnd() * 0.23
        for (let l = 0; l < 9; l++) {
          const angle = a + l * 2.4
          const length = reach * (1.17 - l * 0.022),
            rise = 1.025 - l * 0.127
          const shade = l < 4 ? 0x457437 : l < 7 ? 0x89ad47 : 0xbcce55
          shape('blade', leafBlade, shade, X, 0.04, Z, length * 0.39, length, length, rise, angle)
        }
      }
    }
    const h = 0.085 + rnd() * 0.27
    for (let l = 0; l < 7; l++) {
      const a = rnd() * TAU,
        X1 = x + rnd() * 0.32,
        Z1 = z + rnd() * 0.28
      normals.push(0, 1, 0, 0, 1, 0, 0.32 * sin(a), 0.947, 0.32 * cos(a))
      surfaces.push(0, 0, 0, 0.04, 0, 0, 0, 0.1, 0)
      positions.push(
        X1 - 0.021,
        0,
        Z1,
        X1 + 0.026,
        0,
        Z1 + 0.03,
        X1 + h * 0.67 * sin(a),
        h * (0.69 + rnd()),
        Z1 + h * 0.47 * cos(a),
      )
      colors.push(0.08, 0.16, 0.012, 0.09, 0.19, 0.021, 0.39 + rnd() * 0.18, 0.58, 0.069)
    }
  }
  let m = mesh()
  m.castShadow = false
  return m
}
function part(parent, x, y, z, key, draw) {
  const g = cached(key, draw)
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
// Costume and hair are keyed by resident, independent of the player's equipment.
const costumes = {
  alrik: [0xe2d3bb, 'wizard', 0x3e3887],
  mira: [0x773b1c, 'kerchief', 0xffebc3],
  jorik: [0x502e1f, 'helmet', 0x81949e],
  nele: [0x291e23, 'kerchief', 0x325473],
  ida: [0xded7bb, 'wreath', 0x6b972f],
  brann: [0x9b8272, 'beard', 0x61332b],
  tilda: [0x38212a, 'cap', 0x21584f],
  arvo: [0xb27338, 'beard', 0x553540],
  senn: [0x91786d, 'cap', 0x25445d],
  lene: [0xe39c4d, 'kerchief', 0x64b1b8],
  kuno: [0x9f4d28, 'cap', 0x992628],
  hanne: [0x8c4c33, 'brim', 0xe8a454],
  oda: [0x231e21, 'kerchief', 0x912642],
  tamo: [0xc7b99b, 'cap', 0x5e4129],
  pera: [0x462617, 'wreath', 0xe77928],
  aldren: [0xe6e1d7, 'king', 0x9e2736],
  siva: [0x462024, 'kerchief', 0x7f4f8d],
  ruen: [0x412c22, 'helmet', 0x294375],
  vale: [0x28212c, 'brim', 0x694376],
}
const tierColor = (tier, fallback) => (tier ? parseInt(qualities[tier].color.slice(1), 16) : fallback)
const fireMaterial = new T.MeshBasicMaterial({ vertexColors: true })
export function hero(variant = 'hero', tint = 0, weapon = 'blade', persona = '', kit = {}) {
  const { mount, lit, armorTier, shieldTier, weaponTier } = kit
  const rider = mount ? animal(mount, true) : null
  const edge = tierColor(weaponTier, 0xd6e6f4)
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)
  if (rider) root.add(rider)
  const npc = variant === 'npc',
    accent = npc && !tint ? 0xa63727 : parseInt(paletteColors[tint].slice(1), 16)
  const look = kit.look,
    skin = skins[look?.skin] ?? 0xd88950
  const outfit = kit.outfit ?? 1
  const [hair, hat, fabric] = costumes[persona] || [npc ? 0x732f1d : (hairs[look?.hair] ?? 0x522611)]
  const dressKey = npc ? 'npc' : outfit + '-' + (look?.gender || 0)
  if (look) {
    const heights = [1, 1.055, 0.83, 1.09],
      widths = [1, 0.94, 1.11, 1.13]
    const w = widths[look.race] * [1, 0.9, 0.95][look.gender]
    body.scale.set(w, heights[look.race], w)
  }
  const steel = variant === 'armor' ? 0xe6e7f2 : 0x8eacc3
  const coat = npc
    ? 0xe1b354
    : variant === 'armor'
      ? tierColor(armorTier, 0x687889)
      : outfits[outfit].cloth
  const parts = []
  let hand, quiver
  const bow = !npc && weapon === 'archery'
  part(body, 0, 0, 0, variant + tint + 'torso' + (armorTier || 0) + dressKey, () => {
    if (!npc && outfit >= 3) {
      cyl(coat, 0, 0.69, 0, 0.51, 0.89, 0.73, 10)
      for (const y of [0.29, 0.37]) cyl(outfit === 6 ? gold : accent, 0, y, 0, 0.52, 0.056, 0.97, 10)
      if (outfit === 4) for (let i = 0; i < 3; i++) cyl(linen, 0, 1.25 + i * 0.115, 0, 0.354, 0.058, 1)
      if (outfit === 5 || outfit === 6)
        for (const j of [-1, 1]) box(gold, 0.22 * j, 0.69, 0.412, 0.066, 0.77, 0.048, 0, 0, j * 0.23)
    }
    profile(
      'doublet',
      coat,
      0,
      1.31,
      0,
      [
        [-0.39, 0.31],
        [-0.16, 0.268],
        [-0.1, 0.274],
        [0.13, 0.345],
        [0.22, 0.344],
        [0.305, 0.24],
        [0.335, 0],
      ],
      0.81,
    )
    profile(
      'hem',
      accent,
      0,
      0.91,
      0,
      [
        [-0.23, 0.414],
        [-0.19, 0.408],
        [-0.06, 0.357],
        [0.12, 0.315],
        [0.19, 0.29],
      ],
      0.82,
    )
    profile(
      'edging',
      gold,
      0,
      0.91,
      0,
      [
        [-0.202, 0.414],
        [-0.183, 0.412],
      ],
      0.82,
    )
    profile(
      'braid',
      gold,
      0,
      0.91,
      0,
      [
        [-0.159, 0.402],
        [-0.15, 0.397],
      ],
      0.82,
    )
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.243
      box(gold, 0.385 * sin(a), 0.799, 0.317 * cos(a), 0.033, 0.033, 0.014, 0, a, 0.785)
      lump(gold, 0.344 * sin(a), 1.07, 0.293 * cos(a), 0.013)
    }
    profile(
      'sash',
      0x482525,
      0,
      1.077,
      0,
      [
        [-0.074, 0.34],
        [0.064, 0.322],
        [0.071, 0.243],
      ],
      0.85,
    )
    box(gold, 0, 1.071, 0.288, 0.162, 0.126, 0.041)
    box(0x573122, 0, 1.071, 0.315, 0.094, 0.069, 0.023)
    oval(0x723e2a, 0.248, 0.986, 0.173, 0.108, 0.122, 0.075)
    lump(gold, 0.248, 1.024, 0.245, 0.023)
    box(0x773f22, 0, 1.364, 0.247, 0.089, 0.696, 0.052, 0, 0, -0.8)
    for (const j of [-1, 1])
      box(0xc1894b, j * 0.026, 1.364 - j * 0.026, 0.276, 0.006, 0.668, 0.006, 0, 0, -0.8)
    box(gold, 0.132, 1.489, 0.278, 0.102, 0.107, 0.026, 0, 0, 0.8)
    box(0x633822, 0.132, 1.489, 0.294, 0.063, 0.071, 0.016, 0, 0, 0.8)
    profile(
      'collar',
      accent,
      0,
      1.634,
      0,
      [
        [-0.135, 0.268],
        [-0.062, 0.375],
        [-0.014, 0.365],
        [0.038, 0.311],
        [0.119, 0.276],
        [0.14, 0.136],
      ],
      0.9,
      0.13,
      0.076,
    )
    profile(
      'fold',
      accent,
      0,
      1.66,
      0,
      [
        [-0.076, 0.318],
        [-0.016, 0.364],
        [0.037, 0.321],
        [0.062, 0.248],
      ],
      0.89,
      0.14,
      -0.19,
    )
    oval(gold, -0.219, 1.603, 0.238, 0.063, 0.071, 0.036)
    oval(0x19bda9, -0.219, 1.603, 0.274, 0.04, 0.05, 0.024)
    for (let i = -2; i <= 2; i++) {
      sweep(
        'stitch',
        gold,
        [
          [0, 0, 0],
          [0.018, 0.041, 0.002],
          [0.004, 0.095, 0],
        ],
        0.006,
        0.002,
        i * 0.077,
        1.211,
        0.243 - 0.028 * Math.abs(i),
        0.32,
        0,
        -i * 0.17,
      )
    }
  })
  const cloak = part(body, 0, 1.66, 0, variant + tint + 'cloak', () => {
    drape(accent, 0, 0.944)
    drape(gold, 0.944, 0.966)
    drape(accent, 0.966, 1)
  })
  if (bow)
    quiver = part(body, 0.33, 1.33, -0.43, 'quiver', () => {
      cyl(0x7d3821, 0, 0, 0, 0.155, 0.86, 1, 8, 0, 0, -0.35)
      cyl(gold, 0.129, 0.35, 0, 0.17, 0.081, 1, 8, 0, 0, -0.35)
      for (let i = -1; i <= 1; i++) {
        beam(cut, 0.126, 0.343, i * 0.085, 0.264, 0.786 + i * 0.08, i * 0.094, 0.045)
        box(linen, 0.249, 0.741 + i * 0.08, i * 0.094, 0.118, 0.181, 0.036, 0, 0, -0.43)
      }
    })
  if (!npc) cloak.visible = outfit !== 0
  const head = part(body, 0, 1.995, 0.025, variant + 'head' + persona + JSON.stringify(look), () => {
    if (!npc && look) {
      for (const j of [-1, 1]) {
        if (look.race === 1) cyl(skin, j * 0.405, 0.08, 0, 0.09, 0.38, 0.04, 5, 0, 0, -j * 1.03)
        if (look.race === 3) cyl(linen, j * 0.126, -0.148, 0.322, 0.046, 0.16, 0.09, 5)
        if (look.gender === 1) lump(gold, j * 0.329, -0.116, 0.08, 0.044, 0.069, 0.042)
      }
      if (look.cut === 1)
        for (let i = 0; i < 5; i++)
          lump(
            hair,
            0.04 * sin(i * 3),
            0.12 - i * 0.14,
            -0.38 - i * 0.038,
            0.17 - i * 0.014,
            0.17,
            0.169,
          )
      if (look.race === 2) cyl(gold, 0, 0.188, 0, 0.4, 0.063, 1)
    }
    profile(
      'face',
      skin,
      0,
      0,
      0,
      [
        [-0.365, 0.04],
        [-0.327, 0.153],
        [-0.181, 0.27],
        [-0.072, 0.318],
        [0.094, 0.33],
        [0.201, 0.309],
        [0.31, 0.24],
        [0.374, 0],
      ],
      0.963,
    )
    for (let j of [-1, 1]) {
      lump(skin, j * 0.303, 0, 0, 0.062, 0.128, 0.066, 0, 1)
      const x = j * 0.129
      oval(0x392020, x, 0.01, 0.291, 0.084, 0.048, 0.021, 0, j * 0.37, j * 0.06)
      oval(0xffead1, x, 0.001, 0.301, 0.073, 0.035, 0.02, 0, j * 0.37)
      oval(0x356165, x, 0.004, 0.318, 0.039, 0.037, 0.014, 0, j * 0.22)
      oval(0x241d21, x, 0.005, 0.328, 0.024, 0.031, 0.009)
      lump(0xfff8d7, x - 0.012, 0.019, 0.335, 0.012)
      oval(0x623524, x, 0.091, 0.287, 0.086, 0.016, 0.024, 0, j * 0.34, j * 0.13)
    }
    oval(skin, 0, -0.052, 0.307, 0.034, 0.073, 0.04)
    sweep(
      'smile',
      0x77362c,
      [
        [-0.079, 0.012, 0],
        [0, 0, 0.008],
        [0.079, 0.012, 0],
      ],
      0.012,
      0.006,
      0,
      -0.19,
      0.255,
    )
    oval(hair, 0, 0.216, -0.076, 0.385, 0.263, 0.401)
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.343 - 0.08
      const lock = [
        [0.04, 0.367, -0.03],
        [0.055, 0.351, 0.185],
        [0.032, 0.271, 0.293],
        [-0.098, 0.088, 0.335],
      ]
      sweep('bangs', hair, lock, 0.111, 0.008, 0, 0.023 * cos(i * 4), -0.017, -0.071 + 0.18 * sin(i), a)
      sweep('fringe', hair, lock, 0.041, 0.006, 0, 0.081 + 0.027 * sin(i), 0.046, -0.06, a + 0.132)
    }
    for (let j of [-1, 1]) {
      oval(hair, 0.303 * j, 0.115, -0.09, 0.088, 0.253, 0.255, 0.32, 0, -0.14 * j)
      oval(hair, 0.285 * j, 0.099, 0.154, 0.063, 0.189, 0.078, -0.23, 0, 0.24 * j)
      if (!npc && look?.cut === 2)
        for (let k = 0; k < 4; k++) {
          const a = k * 0.38
          sweep(
            'mane' + j,
            hair,
            [
              [0, 0.211, 0],
              [0.036 * j, -0.092, 0.039],
              [0.11 * j, -0.384, -0.04],
              [0.065 * j, -0.693, -0.116],
            ],
            0.108,
            0.008,
            0.319 * j * cos(a),
            0.074 * sin(a * 7),
            -0.31 * sin(a) - 0.057,
            0.31,
            k * 0.23,
            j * 0.091,
          )
        }
    }
    if (!npc) {
      if (!look || look.cut === 3)
        lump(hair, 0, -0.262, 0.147, 0.268, look?.race === 2 ? 0.37 : 0.174, 0.21)
    } else if (hat === 'kerchief') {
      lump(fabric, 0, 0.285, -0.13, 0.436, 0.285, 0.455, 0, 1)
      cyl(fabric, 0, 0.245, -0.03, 0.435, 0.115, 1, 12, -0.24)
      lump(fabric, 0.07, 0.07, -0.486, 0.157)
      box(fabric, 0.195, -0.072, -0.48, 0.136, 0.346, 0.09, 0.16, 0, 0.56)
    } else if (hat === 'wizard') {
      cyl(fabric, 0, 0.24, 0, 0.661, 0.102)
      cyl(fabric, 0, 0.685, 0, 0.482, 0.907, 0.057, 10, 0, 0, -0.116)
      cyl(gold, 0, 0.388, 0, 0.449, 0.097, 0.87)
      lump(0x9fe5ff, 0.057, 0.414, 0.42, 0.103)
      lump(hair, 0, -0.33, 0.183, 0.263, 0.38, 0.235)
    } else if (hat === 'king') {
      cyl(gold, 0, 0.32, 0, 0.44, 0.17, 1, 12)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          x = Math.sin(a) * 0.395,
          z = Math.cos(a) * 0.395
        cyl(gold, x, 0.49, z, 0.078, 0.24, 0.1, 6)
        lump(j % 2 ? 0xa72a37 : 0x1acaaa, x, 0.563, z, 0.051)
      }
      oval(hair, 0, -0.245, 0.19, 0.27, 0.25, 0.19)
      for (let i = -3; i <= 3; i++)
        sweep(
          'royal',
          hair,
          [
            [0, -0.013, -0.089],
            [0.012, -0.067, 0.005],
            [0.017, -0.147, 0.009],
            [-0.034, -0.282, -0.065],
          ],
          0.053,
          0.007,
          i * 0.054,
          -0.157,
          0.361 - Math.abs(i) * 0.02,
          0,
          0,
          -i * 0.1,
        )
      for (const h of [0.253, 0.388]) cyl(0xffd272, 0, h, 0, 0.455, 0.027, 1, 24)
    } else if (hat === 'helmet') {
      cyl(fabric, 0, 0.32, 0, 0.462, 0.42, 0.71, 10)
      cyl(gold, 0, 0.169, 0, 0.482, 0.065)
      box(accent, 0, 0.554, 0, 0.105, 0.17, 0.676)
    } else if (hat === 'cap' || hat === 'brim') {
      cyl(fabric, 0, 0.23, 0, hat === 'cap' ? 0.452 : 0.594, 0.09, 1, 12)
      lump(fabric, 0.054, 0.365, -0.035, 0.49, 0.242, 0.446, 0, 1)
      cyl(accent, 0, 0.302, 0, 0.449, 0.07)
      lump(gold, 0.245, 0.35, 0.345, 0.068)
    } else if (hat === 'wreath') {
      lump(hair, 0, 0.24, -0.36, 0.24)
      for (let j = 0; j < 12; j++)
        lump(
          j % 3 ? fabric : linen,
          0.406 * sin((j * PI) / 6),
          0.26,
          0.396 * cos((j * PI) / 6),
          0.12,
          0.103,
          0.119,
        )
    }
    if (hat === 'beard' || persona === 'senn' || persona === 'tamo')
      lump(hair, 0, -0.254, 0.166, 0.32, 0.294, 0.218)
    if (persona === 'tilda' || persona === 'vale') {
      for (const j of [-1, 1]) {
        cyl(gold, 0.139 * j, 0.003, 0.34, 0.112, 0.036, 1, 10, PI / 2)
        cyl(0x18323b, 0.139 * j, 0.003, 0.364, 0.084, 0.026, 1, 10, PI / 2)
      }
      box(gold, 0, 0.03, 0.35, 0.115, 0.03, 0.04)
    }
  })
  head.scale.setScalar(0.818)
  for (let j of [-1, 1]) {
    parts.push(
      part(body, 0.161 * j, 0.91, 0, 'leg', () => {
        profile('trouser', 0x303040, 0, -0.21, 0, [
          [-0.261, 0.113],
          [-0.151, 0.117],
          [0.119, 0.159],
          [0.249, 0.137],
        ])
        profile('boot', 0x542a20, 0, -0.53, 0, [
          [-0.284, 0.128],
          [-0.128, 0.104],
          [0.047, 0.138],
          [0.126, 0.135],
          [0.149, 0.117],
        ])
        cyl(0x8e502e, 0, -0.415, 0, 0.155, 0.091, 1.03, 14)
        cyl(0x925432, 0, -0.683, 0, 0.123, 0.051, 1, 12)
        oval(0x472520, 0, -0.791, 0.048, 0.131, 0.126, 0.231, 0.16)
        oval(0x2d1e23, 0, -0.854, 0.055, 0.139, 0.054, 0.237)
      }),
    )
    parts.push(
      part(body, 0.354 * j, 1.52, 0, variant + 'arm' + j + (armorTier || 0) + dressKey, () => {
        profile('sleeve', coat, 0, -0.22, 0, [
          [-0.225, 0.097],
          [-0.119, 0.107],
          [-0.042, 0.122],
          [0.181, 0.144],
          [0.243, 0.086],
        ])
        oval(npc ? linen : variant === 'armor' ? steel : coat, 0, 0, 0, 0.182, 0.161, 0.192)
        cyl(gold, 0, -0.089, 0, 0.162, 0.033, 1.05, 16)
        cyl(0x6a4129, 0, -0.122, 0, 0.144, 0.046, 1.11, 14)
        for (let i = -2; i <= 2; i++)
          lump(gold, 0.18 * sin(i * 0.58), -0.039, 0.181 * cos(i * 0.58), 0.014)
      }),
    )
    const forearm = part(parts.at(-1), 0, -0.39, 0, 'forearm' + skin, () => {
      cyl(timber, 0, -0.109, 0.031, 0.091, 0.272, 1.26, 12, -0.31)
      cyl(0x603322, 0, -0.026, 0.009, 0.118, 0.089, 1.066, 14, -0.31)
      for (const h of [-0.209, -0.047]) cyl(gold, 0, h, -h * 0.31, 0.11, 0.033, 1.02, 12, -0.31)
      oval(skin, 0, -0.294, 0.083, 0.086, 0.117, 0.098, -0.28)
      lump(skin, 0.049, -0.292, 0.144, 0.041, 0.068, 0.054, 0, 1)
    })
    if (!npc && j < 0 && weapon !== 'wrestle') {
      hand = part(forearm, 0, 0.39, 0, 'hand-' + weapon + (weaponTier || 0), () => {
        if (bow) {
          // Recurved limbs, wrapped grip and a taut string.
          cyl(timber, 0, -0.68, 0.083, 0.061, 0.41, 1, 8)
          for (const s of [-1, 1]) {
            cyl(gold, 0, -0.68 + s * 0.185, 0.083, 0.082, 0.08)
            sweep(
              'bow' + s,
              tierColor(weaponTier, 0xbb6829),
              [
                [0, s * 0.175, 0.083],
                [0, s * 0.41, 0.057],
                [0, s * 0.639, -0.091],
                [0, s * 0.883, -0.319],
                [0, s * 1.013, -0.316],
              ],
              0.051,
              0.023,
              0,
              -0.68,
              0,
            )
            oval(gold, 0, -0.68 + s * 0.958, -0.326, 0.037, 0.068, 0.036)
          }
          cyl(linen, 0, -0.68, -0.316, 0.008, 1.974, 1, 6)
          return
        }
        if (weapon === 'mace') {
          beam(timber, 0, -0.69, -0.12, 0, -0.69, 1.15, 0.106)
          lump(iron, 0, -0.69, 1.1, 0.262, 0.248, 0.273)
          for (let i = 0; i < 4; i++) box(edge, 0, -0.69, 1.1, 0.577, 0.05, 0.225, 0, 0, (i * PI) / 4)
          return
        }
        if (weapon === 'fencing') {
          beam(timber, 0, -0.69, -0.078, 0, -0.69, 0.374, 0.076)
          lump(gold, 0, -0.69, 0.348, 0.231, 0.203, 0.106)
          cyl(edge, 0, -0.69, 1.027, 0.058, 1.432, 0.09, 6, PI / 2)
          return
        }
        box(timber, 0, -0.684, 0.22, 0.085, 0.085, 0.68)
        box(gold, 0, -0.69, 0.448, 0.53, 0.105, 0.094)
        box(edge, 0, -0.69, 0.963, 0.155, 0.066, 0.991)
        box(0x86abca, 0, -0.654, 0.959, 0.055, 0.028, 0.97)
        cyl(0xe4f6ff, 0, -0.69, 1.545, 0.092, 0.218, 0, 4, PI / 2)
        lump(gold, 0, -0.696, -0.123, 0.096)
      })
    }
  }
  let flame
  if (lit) {
    const handle = part(body, 0.47, 1.38, -0.36, 'light-stick', () => {
      cyl(timber, 0, 0.05, 0, 0.059, 1.47, 1, 7)
      cyl(iron, 0, 0.747, 0, 0.124, 0.23, 1.33, 9)
      cyl(gold, 0, 0.812, 0, 0.175, 0.057)
    })
    flame = part(handle, 0, 0.864, 0, 'flame', () => {
      lump(0xff7623, 0, 0.178, 0, 0.195, 0.315, 0.177)
      cyl(0xff9421, 0.055, 0.4, 0, 0.178, 0.6, 0, 8, 0, 0, -0.23)
      lump(0xfff481, -0.042, 0.185, 0.052, 0.164, 0.198, 0.161)
    })
    flame.material = fireMaterial
    flame.castShadow = false
  }
  if (shieldTier !== undefined && !bow) {
    part(parts[3], 0.168, -0.454, 0.131, 'buckler' + shieldTier, () => {
      cyl(gold, 0, 0, 0, 0.432, 0.095, 1, 12, 0, 0, PI / 2)
      cyl(tierColor(shieldTier, 0x673318), 0.053, 0, 0, 0.376, 0.064, 1, 12, 0, 0, PI / 2)
      lump(gold, 0.121, 0, 0, 0.082, 0.135, 0.135)
    })
  }
  // A local conversation uses a short nod and one open-handed gesture.
  let start = 0,
    duration = 0
  if (npc)
    root.speak = (time, length) => {
      start = time
      duration = Math.min(3.6, 0.8 + length * 0.027)
    }
  // Pivot at chest level. The water surface occludes the submerged part of the mesh.
  root.animate = (t, k, hit, water = 0, stroke = 0, effort = 0, phase = t * 6) => {
    if (flame) {
      flame.scale.y = 0.94 + 0.15 * sin(t * 11) + 0.09 * sin(t * 19)
      flame.rotation.x = -0.19 * effort + 0.095 * sin(t * 7)
      flame.rotation.z = 0.1 * cos(t * 13)
    }
    const saddle = rider?.animate(t, k, 0, 0, 0, effort, phase)
    if (rider) {
      k = 0
      water = 0
    }
    const pull = (1 - cos(stroke)) * 0.5
    const tilt = water * (0.14 + effort * (1.12 - 0.18 * pull))
    body.rotation.x = tilt
    body.position.z = -1.35 * sin(tilt)
    body.position.y =
      (1 - water) * (0.019 * sin(t * 2.7) + 0.073 * Math.abs(k)) +
      water * (-1.4 * cos(tilt) + 0.1 * effort + 0.05 * sin(stroke) + 0.04 * sin(t * 3))
    if (rider) {
      body.position.y = saddle - 0.208 + 0.032 * effort * sin(phase * 2)
      body.position.z = -0.135
      body.rotation.x = effort * 0.094
    }
    const elapsed = t - start
    const talking =
      elapsed > 0 && elapsed < duration ? Math.sin((PI * elapsed) / duration) * (1 - effort) : 0
    head.rotation.x = -0.105 - tilt * 0.85 + talking * (0.06 + 0.116 * sin(elapsed * 8))
    head.rotation.z = talking * 0.11
    head.rotation.y = 0.087 * sin(t * 1.6)
    cloak.rotation.x = 0.021 * sin(t * 2.7) + 0.094 * Math.abs(k)
    cloak.visible = water < 0.4 && (npc || outfit !== 0)
    if (hand) hand.visible = water < 0.35
    if (quiver) quiver.visible = water < 0.35
    for (let i = 0; i < 4; i++) {
      const arm = i % 2,
        side = i < 2 ? -1 : 1
      const step = side * k * (arm ? -0.55 : 0.74)
      const landPitch =
        bow && arm
          ? side < 0
            ? -0.63 - 0.92 * hit + step * 0.24
            : -0.32 - 0.83 * hit + step * 0.3
          : arm
            ? step - 0.14 - (side < 0 ? hit * 1.36 : 0)
            : step
      const landSpread =
        bow && side < 0 && arm
          ? 0.59 - hit * 0.54
          : arm
            ? 0.139 + Math.abs(k) * 0.073 + hit * 0.33
            : 0.088 * (1 - Math.abs(k))
      // Breaststroke: extend, sweep, tuck the elbows, kick and glide.
      const sweep = 1.36 + 0.32 * sin(stroke) + effort * (1.61 - 1.89 * pull)
      const kick = 0.13 + 0.43 * Math.max(0, sin(stroke - 2.6))
      const pitch = arm ? 0.16 * cos(stroke) : -0.12 + 0.3 * sin(stroke - 1.9)
      parts[i].rotation.x = landPitch * (1 - water) + water * pitch
      parts[i].rotation.z = side * (landSpread * (1 - water) + water * (arm ? sweep : kick))
      if (rider && !arm) {
        parts[i].position.x = side * 0.482
        parts[i].rotation.z = side * 0.262
        parts[i].rotation.x = -0.319
      }
      if (rider && arm && !bow && side > 0) parts[i].rotation.x = -0.75
      if (npc && arm && side < 0) {
        parts[i].rotation.x -= talking * (0.53 + 0.12 * sin(5 * elapsed))
        parts[i].rotation.z -= talking * 0.24
        parts[i].children[0].rotation.x = -talking * 0.8
      }
      if (bow && arm) {
        parts[i].rotation.y = (side < 0 ? 0.29 : -0.62) * hit * (1 - water)
        if (side < 0) {
          // The bow pivots around the grip as the arm rises to fire.
          const angle = -landPitch
          hand.rotation.set(angle, -0.47 * (1 - hit), 1.12 * (1 - hit))
          hand.position.set(0, 0.68, -0.083).applyEuler(hand.rotation)
          hand.position.y -= 0.29
          hand.position.z += 0.083
        }
      }
      if (arm) parts[i].children[0].rotation.z = side * water * (0.28 + 1.54 * pull * effort)
    }
  }
  return root
}
export function animal(type, saddled = false) {
  if (species[type].pace) return horse(type, new T.Group(), { part, box, beam, lump, cyl }, saddled)
  if (type === 'dragon' || species[type].habitat)
    return creature(type, new T.Group(), { part, box, beam, lump, cyl })
  if (!species[type].tame) return monster(type)
  const fox = type === 'fox',
    dragon = type === 'wyrm',
    root = new T.Group()
  const fur = fox ? 0xe76518 : dragon ? 0x9e3432 : 0x515669,
    light = fox ? 0xffead5 : dragon ? 0xe59547 : 0xbac1c2
  const b = part(root, 0, 0.57, 0, type + 'body', () => {
    lump(fur, 0, 0, 0, 0.319, 0.366, 0.647)
    lump(light, 0, 0.061, 0.406, 0.307, 0.392, 0.324)
    lump(fur, 0, 0.37, 0.509, 0.369, 0.329, 0.396)
    lump(light, 0, 0.254, 0.763, 0.238, 0.16, 0.267)
    lump(0x25212b, 0, 0.316, 0.981, 0.099, 0.085, 0.089)
    for (let j of [-1, 1]) {
      cyl(fur, j * 0.211, 0.682, 0.489, 0.177, 0.419, 0, 4, -0.17, 0, -j * 0.21)
      lump(dragon ? gold : 0x151723, j * 0.158, 0.436, 0.816, 0.05)
      if (dragon) {
        box(0x83202a, j * 0.603, 0.41, -0.112, 1.32, 0.081, 0.824, 0.34, 0.2 * j, j * 0.686)
        beam(gold, 0, 0.19, 0.271, j * 1.23, 0.914, 0.127, 0.072)
      }
    }
  })
  const tail = part(b, 0, 0.119, -0.4, type + 'tail', () => {
    lump(fur, 0, 0.106, -0.378, 0.188, 0.225, 0.477)
    lump(light, 0, 0.21, -0.701, 0.147, 0.152, 0.246)
  })
  let legs = []
  for (let j of [-1, 1])
    for (let i of [-1, 1])
      legs.push(
        part(b, j * 0.156, -0.108, i * 0.325, 'paw', () => {
          cyl(0x35252a, 0, -0.207, 0, 0.072, 0.448, 1.41, 6)
          lump(dark, 0, -0.4, 0.046, 0.09, 0.096, 0.134)
        }),
      )
  root.scale.setScalar(fox ? 0.96 : dragon ? 1.54 : 1.26)
  root.animate = (t, k, hit) => {
    tail.rotation.y = sin(t * 3) * 0.47
    b.position.y = 0.57 + 0.057 * Math.abs(k) + hit * 0.16
    b.rotation.x = hit * 0.25
    legs.forEach((g, i) => (g.rotation.x = k * (i === 0 || i === 3 ? 0.62 : -0.62)))
  }
  return root
}

// A single static mesh per dungeon. Floor seams, masonry and light fixtures
// follow exactly the same rectangles as server collision and the map.
export function vault(d, glow) {
  const m = cached('vault' + d.x, () => {
    const underground = (x, z) => floorAt(d, d.x + x, z)
    const ice = d.ice
    const dice = random(d.x)
    const palette = ice
      ? [0x63809c, 0x59748e, 0x678794, 0x536d80]
      : [0x72667b, 0x857586, 0x7d7386, 0x847980]
    const accent = ice ? 0x62eeff : 0xffae41
    for (let x = -30; x < 30; x++)
      for (let z = -30; z < 30; z++) {
        const u = x + 0.5,
          v = z + 0.5
        if (!underground(u, v)) continue
        box(palette[Math.floor(dice() * 4)], u, -0.118, v, 0.978, 0.22, 0.978)
        if (dice() < 0.08)
          for (let i = 0; i < 5; i++)
            lump(0x44354a, u + dice() - 0.5, 0.015, v + dice() - 0.5, 0.06 + dice() * 0.06, 0.047, 0.09)
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          if (underground(u + a, v + b)) continue
          const px = u + a * 0.84,
            pz = v + b * 0.84
          const high = b === -1 ? 5 : b === 1 ? 1 : 3
          for (let i = 0; i < high; i++) {
            box(
              i % 2 ? 0x4c485d : 0x393951,
              px,
              0.23 + i * 0.47,
              pz,
              a ? 0.69 : 0.985,
              0.46,
              b ? 0.69 : 0.985,
            )
          }
          const y = 0.47 * high
          box(ice ? 0x69849b : 0x8e7c84, px, y, pz, a ? 0.82 : 1, 0.16, b ? 0.82 : 1)
          if (b === -1 && x % 7 === 0 && (x + z) % 5 !== 0) {
            box(ice ? 0x075788 : 0x9c2937, px, 1.53, pz + 0.39, 0.85, 1.71, 0.074)
            box(gold, px, 2.38, pz + 0.4, 1.19, 0.09, 0.19)
            box(accent, px, 1.57, pz + 0.45, 0.39, 0.39, 0.043, 0, 0, 0.785)
            box(iron, px, 1.57, pz + 0.49, 0.18, 0.18, 0.035, 0, 0, 0.785)
          }
          if ((x + z) % 5 === 0) {
            box(0x474059, px, y * 0.5, pz, 0.97, y + 0.5, 0.97)
            box(0xa89277, px, y + 0.28, pz, 1.08, 0.14, 1.08)
            if (b !== 1) {
              glow(d.tint, 3.8, px + d.x, y + 1.07, pz + 0.45)
              glow(ice ? 0xccffff : 0xffe6a3, 1.15, px + d.x, y + 1.05, pz + 0.41)
              cyl(iron, px, y + 0.52, pz, 0.23, 0.4, 1.55)
              lump(accent, px, y + 0.94, pz, 0.29, 0.45, 0.28)
              cyl(ice ? 0xc0fbff : 0xffea86, px, y + 1.07, pz, 0.19, 0.8, 0, 6)
            }
          }
        }
      }
    for (const [u, v, w, h] of d.rooms) {
      if (w < 5 || h < 5) continue
      const r = Math.min(w, h) * 0.61
      for (const rad of [r, r - 0.21]) {
        for (let i = 0; i < 24; i++) {
          const a = (i * TAU) / 24
          box(
            ice ? 0x99ccce : 0xbc976f,
            u + sin(a) * rad,
            0.005,
            v + cos(a) * rad,
            rad * 0.264,
            0.018,
            0.062,
            0,
            a,
          )
        }
      }
      for (let i = 0; i < 8; i++) {
        let a = (i * TAU) / 8
        box(
          accent,
          u + sin(a) * (r - 0.58),
          0.014,
          v + cos(a) * (r - 0.58),
          0.26,
          0.022,
          0.26,
          0,
          a + 0.785,
        )
      }
      for (let j of [-1, 1])
        for (let i of [-1, 1]) {
          const x = u + (w - 0.4) * j,
            z = v + (h - 0.4) * i
          for (let n = 0; n < 4; n++) {
            const h = 0.55 + dice() * 1.25
            cyl(
              n % 2 ? accent : ice ? 0x599ddd : 0xce5133,
              x + dice() * 0.52 - 0.26,
              0.43 * h,
              z + dice() * 0.52 - 0.26,
              0.23,
              h,
              0,
              5,
              0.24,
              dice() * 6,
            )
          }
        }
    }
  })
  m.position.x = d.x
  return m
}

// The chief wears a bronze-crested helm. The raiders carry a round buckler and a hooked axe.
function orc(type) {
  const chief = type === 'orcChief',
    root = new T.Group()
  const hide = chief ? 0x517735 : 0x79a747,
    jaw = 0x9cb962,
    red = 0xc1381d
  const metal = chief ? 0xcc883a : 0x6a8294,
    ivory = 0xffefb4
  const body = part(root, 0, 0.98, 0, type + '-torso', () => {
    cyl(0x543329, 0, 0.02, 0, 0.35, 0.76, 1.52, 8)
    lump(hide, 0, 0.35, 0.06, 0.653, 0.41, 0.4, 0, 1)
    cyl(dark, 0, -0.31, 0, 0.47, 0.29, 0.8, 8)
    cyl(iron, 0, -0.14, 0, 0.416, 0.14, 1, 10)
    box(gold, 0, -0.14, 0.42, 0.18, 0.16, 0.04)
    box(red, 0, -0.37, 0.415, 0.239, 0.31, 0.05, -0.13)
    box(0x663825, -0.04, 0.24, 0.425, 0.17, 0.89, 0.075, 0.05, 0, -0.86)
    // Broad muzzle, underbite, paired tusks and swept-back ears.
    lump(hide, 0, 0.72, 0.24, 0.39, 0.395, 0.362, 0, 1)
    lump(jaw, 0, 0.57, 0.45, 0.34, 0.207, 0.214)
    box(0x331d1b, 0, 0.598, 0.637, 0.364, 0.051, 0.035)
    for (const s of [-1, 1]) {
      cyl(hide, s * 0.37, 0.8, 0.18, 0.132, 0.401, 0, 5, -0.35, 0, -s * 0.98)
      cyl(ivory, s * 0.168, 0.662, 0.644, 0.064, 0.249, 0, 6, 0.16, 0, -s * 0.16)
      box(0x30271b, s * 0.148, 0.837, 0.536, 0.214, 0.095, 0.07, 0, s * 0.34, s * 0.26)
      box(0xffbd3c, s * 0.143, 0.803, 0.562, 0.115, 0.041, 0.045, 0, s * 0.34, s * 0.26)
      box(red, s * 0.243, 0.713, 0.505, 0.048, 0.155, 0.05, 0, s * 0.48, s * 0.29)
    }
    lump(0x486327, 0, 0.712, 0.589, 0.117, 0.088, 0.096)
    if (chief) {
      cyl(iron, 0, 1.033, 0.22, 0.393, 0.28, 0.66, 10)
      cyl(gold, 0, 0.922, 0.22, 0.418, 0.083, 0.99, 10)
      for (let j = 0; j < 6; j++)
        lump(red, 0, 1.235 - j * j * 0.012, 0.39 - j * 0.142, 0.094, 0.211, 0.193)
    } else cyl(red, 0, 0.947, 0.232, 0.336, 0.1, 0.79, 10)
  })
  const legs = [],
    arms = []
  for (const s of [-1, 1]) {
    legs.push(
      part(body, s * 0.235, -0.34, 0, type + '-boot', () => {
        box(0x684431, 0, -0.19, 0, 0.287, 0.449, 0.299)
        box(dark, 0, -0.48, 0.06, 0.333, 0.319, 0.436)
        cyl(metal, 0, -0.355, 0, 0.196, 0.12, 1, 8)
      }),
    )
    arms.push(
      part(body, s * 0.57, 0.32, 0, type + '-arm' + s, () => {
        lump(hide, 0, -0.231, 0, 0.218, 0.36, 0.226)
        lump(metal, 0, 0.027, 0, 0.335, 0.251, 0.354)
        cyl(ivory, s * 0.111, 0.253, 0, 0.091, 0.304, 0, 6, 0, 0, -s * 0.36)
        cyl(dark, 0, -0.452, 0.092, 0.183, 0.22, 1, 8, -0.25)
        lump(hide, 0, -0.599, 0.157, 0.186)
        if (s > 0) {
          beam(oak, 0, -0.833, -0.168, 0, -0.038, 0.947, 0.11)
          box(metal, 0, -0.096, 0.884, 0.164, 0.239, 0.368, -0.54)
          box(0xc3d9db, 0, -0.27, 1.018, 0.107, 0.296, 0.497, -0.47)
          box(0xe4f8ff, 0, -0.402, 1.081, 0.083, 0.074, 0.544, -0.47)
        } else {
          cyl(metal, -0.07, -0.449, 0.36, 0.41, 0.112, 1, 10, PI / 2)
          cyl(red, -0.07, -0.449, 0.424, 0.321, 0.061, 1, 10, PI / 2)
          lump(gold, -0.07, -0.449, 0.46, 0.137)
        }
      }),
    )
  }
  root.scale.setScalar(chief ? 1.31 : 1.04)
  root.animate = (t, k, hit) => {
    body.position.y = 0.98 + Math.abs(k) * 0.078 + 0.018 * sin(3 * t)
    body.rotation.y = k * 0.114 - hit * 0.42
    body.rotation.x = 0.066 + hit * 0.34
    legs[0].rotation.x = k * 0.57
    legs[1].rotation.x = -k * 0.57
    arms[0].rotation.x = -k * 0.29 - hit * 0.36
    arms[1].rotation.x = k * 0.41 - hit * 1.72
  }
  return root
}

function monster(type) {
  if (type === 'orc' || type === 'orcChief') return orc(type)
  const root = new T.Group(),
    spider = type === 'spider',
    wing = type === 'bat',
    ghost = type === 'wraith'
  const golem = type === 'golem',
    king = type === 'warden'
  const limbs = []
  const rock = golem ? 0x687d94 : king ? 0x514561 : 0xddd2b0
  const accent = king ? 0xffbe38 : spider ? 0xff5221 : 0x5ffbff
  const height = spider ? 0.53 : wing ? 1.32 : ghost ? 1.41 : 1.04
  const b = part(root, 0, height, 0, 'body-' + type, () => {
    if (spider || wing) {
      lump(wing ? 0x505491 : 0x572636, 0, 0, -0.16, 0.41, 0.42, 0.55)
      lump(0x201e3e, 0, 0, 0.39, 0.33, 0.31, 0.32)
      for (const j of [-1, 1]) {
        if (wing) cyl(0x9684ca, j * 0.22, 0.31, 0.37, 0.14, 0.52, 0, 5, 0, 0, -j * 0.3)
        else for (let i = 0; i < 3; i++) box(accent, 0, 0.39, -0.44 + i * 0.24, 0.22, 0.06, 0.12)
        cyl(pale, j * 0.13, -0.19, 0.61, 0.09, 0.31, 0, 5, PI)
        lump(accent, j * 0.15, 0.06, 0.65, 0.083)
      }
    } else if (ghost) {
      cyl(0x4e4590, 0, -0.32, 0, 0.67, 1.2, 0.52, 8)
      lump(0x6657b2, 0, 0.46, 0, 0.48, 0.56, 0.47)
      lump(0x15213f, 0, 0.43, 0.27, 0.39, 0.39, 0.3)
      for (let j of [-1, 1]) {
        lump(accent, j * 0.14, 0.45, 0.54, 0.07)
        beam(0xab92ff, j * 0.3, 0, 0, j * 0.63, -0.31, 0.48, 0.15)
        lump(accent, j * 0.66, -0.3, 0.54, 0.14)
      }
      for (let i = 0; i < 8; i++)
        cyl(0x8c7add, 0.48 * sin(i * 0.785), -1, 0.48 * cos(i * 0.785), 0.18, 0.54, 0, 5, PI)
    } else {
      if (golem || king) {
        box(rock, 0, 0.1, 0, 1.03, 0.96, 0.6)
        for (let i = -1; i <= 1; i++) box(iron, 0, i * 0.22, 0.33, 0.88, 0.18, 0.16)
        box(accent, 0, 0.21, 0.45, 0.3, 0.3, 0.18, 0, 0, 0.785)
        if (king) {
          box(0x932039, 0, -0.31, -0.42, 1.18, 1.39, 0.14, 0.15)
          for (let i = -2; i <= 2; i++) cyl(gold, i * 0.157, 1.18, 0.14, 0.115, 0.39, 0, 5)
        }
      } else {
        cyl(pale, 0, 0, 0, 0.09, 0.95)
        for (let i = 0; i < 4; i++) box(rock, 0, i * 0.14 - 0.08, 0.06, 0.66 - i * 0.025, 0.077, 0.3)
      }
      box(rock, 0, 0.78, 0, 0.58, 0.52, 0.52)
      box(king ? gold : iron, 0, 0.8, 0.273, 0.51, 0.15, 0.046)
      box(rock, 0, 0.53, 0.17, 0.35, 0.17, 0.31)
      for (let j of [-1, 1]) {
        box(accent, j * 0.14, 0.81, 0.3, 0.105, 0.069, 0.056)
        box(king ? gold : rock, j * 0.54, 0.35, 0, golem ? 0.46 : 0.26, 0.27, 0.48)
      }
    }
  })
  for (let j of [-1, 1]) {
    if (ghost) continue
    if (spider) {
      for (let i = 0; i < 4; i++)
        limbs.push(
          part(b, j * 0.18, 0, (i - 1.5) * 0.24, 'leg' + j + i, () => {
            const z = (i - 1.5) * 0.38
            beam(0x281e30, 0, 0, 0, j * 0.57, 0.28, z, 0.105)
            beam(0xbc4432, j * 0.57, 0.28, z, j * 0.96, -0.52, z * 1.25, 0.092)
          }),
        )
    } else if (wing) {
      limbs.push(
        part(b, j * 0.21, 0, 0, 'wing' + j, () => {
          box(0x7964bb, j * 0.6, 0, 0, 1.24, 0.088, 0.73, 0.11, j * 0.25)
          for (let i = 0; i < 4; i++)
            beam(0xa7bef3, 0, 0.08, 0.23, j * (0.43 + 0.31 * i), 0.08, -0.28 - i * 0.07, 0.055)
        }),
      )
    } else {
      const width = golem ? 0.37 : king ? 0.27 : 0.115
      limbs.push(
        part(b, j * 0.23, -0.33, 0, type + 'leg', () => {
          box(rock, 0, -0.32, 0, width, 0.65, width)
          box(iron, 0, -0.61, 0.045, width + 0.12, 0.19, 0.38)
        }),
      )
      limbs.push(
        part(b, j * 0.61, 0.32, 0, type + 'arm' + j, () => {
          box(rock, 0, -0.32, 0.08, width, 0.73, width, 0.19)
          lump(king ? gold : rock, 0, -0.63, 0.18, width * 0.68 + 0.07)
          if (j === 1 && !golem) {
            beam(oak, 0, -0.73, -0.08, 0, -0.48, 0.65, 0.12)
            beam(0xd0e6f4, 0, -0.48, 0.65, 0, 0.45, 1.14, 0.156)
            box(gold, 0, -0.44, 0.65, 0.58, 0.11, 0.14)
          }
        }),
      )
    }
  }
  root.scale.setScalar(king ? 1.38 : golem ? 1.25 : 1)
  root.animate = (t, k, hit) => {
    b.position.y = height + (wing || ghost ? 0.18 * sin(t * 3) : Math.abs(k) * 0.07) + hit * 0.12
    b.rotation.x = hit * 0.32
    limbs.forEach((g, i) => {
      if (wing) g.rotation.z = (i ? -1 : 1) * 0.86 * sin(t * 13)
      else if (spider) g.rotation.x = k * 0.5 * (i % 2 ? 1 : -1)
      else g.rotation.x = (i === 0 || i === 3 ? 1 : -1) * k * 0.64 - (i % 2 ? hit * 1.49 : 0)
    })
  }
  return root
}

// A small set of reusable interiors. The open south wall is the entrance.
export function houseInterior(room) {
  const royal = room.royal,
    { w, d } = blueprints[room.size]
  const root = new T.Group()
  root.position.x = room.x
  part(root, 0, 0, 0, royal ? 'throne-hall' : 'chamber' + room.size, () => {
    const base = royal ? 0x465373 : oak
    box(dark, 0, -0.3, 0, 2 * w + 0.8, 0.54, 2 * d + 0.8)
    const n = Math.floor(w * 1.35),
      rows = royal ? 10 : 17
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        box(
          (i + j) % 2 ? base : royal ? 0x566589 : 0xb26b42,
          ((2 * i + 1) * w) / n - w,
          0.0,
          ((2 * j + 1) * d) / rows - d,
          (2 * w) / n - 0.026,
          0.055,
          (2 * d) / rows - 0.032,
        )
      }
    for (const j of [-1, 1]) {
      box(royal ? stone : timber, j * w, 0.56, 0, 0.4, 1.3, 2 * d)
      box(royal ? pale : cut, j * w, 1.2, 0, 0.54, 0.2, 2 * d)
      box(royal ? stone : timber, (j * (w + 1.25)) / 2, 0.4, d, w - 1.25, 0.78, 0.4)
      box(gold, j * 1.32, 0.62, d, 0.21, 1.24, 0.24)
      lamp(j * 1.32, 1.29, d)
    }
    box(cut, 0, 0.045, d - 0.12, 2.4, 0.09, 0.6)
    box(royal ? stone : 0xe9bb83, 0, 1.75, -d, w * 2, 3.54, 0.48)
    const count = royal ? 8 : 6
    for (let j = 0; j <= count; j++) {
      const x = -w + (2 * w * j) / count
      box(royal ? pale : timber, x, 1.78, -d + 0.24, 0.25, 3.66, 0.35)
      if (j % 2) {
        box(dark, x, 2.21, -d + 0.35, 1.45, 1.91, 0.25)
        box(royal ? 0x4398c1 : 0xffcb68, x, 2.21, -d + 0.49, 1.2, 1.64, 0.15)
        box(cut, x, 2.21, -d + 0.59, 1.32, 0.085, 0.12)
        box(cut, x, 2.21, -d + 0.59, 0.085, 1.76, 0.12)
      }
    }
    box(royal ? linen : oak, 0, 3.48, -d, 2 * w + 0.6, 0.3, 0.76)
    if (royal) {
      box(0x952137, 0, 0.075, 0, 4, 0.065, d * 2)
      for (const j of [-1, 1]) {
        box(gold, j * 1.83, 0.12, 0, 0.083, 0.045, d * 2)
        box(gold, j * 1.66, 0.12, 0, 0.034, 0.045, d * 2)
        for (const z of [-5.6, -1.7, 2.8]) {
          const x = 4.08 * j
          cyl(stone, x, 1.88, z, 0.29, 3.76, 1, 9)
          for (const y of [0.21, 0.58, 3.61]) cyl(gold, x, y, z, 0.42, 0.18, 1, 9)
          cyl(pale, x, 3.97, z, 0.54, 0.5)
          box(0x932039, x, 2.75, z + 0.34, 0.87, 1.96, 0.14)
          box(gold, x, 2.87, z + 0.45, 0.41, 0.41, 0.07, 0, 0, 0.785)
          lamp(x, 4.2, z)
        }
        box(0x842139, j * 1.97, 2.5, -6.56, 1.35, 3.8, 0.14)
        box(gold, j * 1.97, 2.7, -6.44, 0.68, 0.68, 0.08, 0, 0, PI / 4)
      }
      for (let i = 0; i < 3; i++)
        box(i % 2 ? pale : stone, 0, 0.16 + i * 0.23, -5.64, 4.9 - i * 0.48, 0.3, 2.52 - i * 0.35)
      box(gold, 0, 2.06, -6.14, 2.24, 3.32, 0.41)
      box(0x992238, 0, 2.16, -5.86, 1.84, 2.92, 0.17)
      for (let j = -2; j <= 2; j++) cyl(gold, j * 0.48, 3.97, -6, 0.245, 1.5 - Math.abs(j) * 0.27, 0, 6)
      box(0xbe3647, 0, 1.11, -5.46, 2, 0.56, 1.24)
      for (const j of [-1, 1]) box(gold, j * 1.09, 1.31, -5.33, 0.32, 1.11, 1.52)
    }
  })
  if (room.items.rug)
    part(root, 0, 0, 0, 'carpet', () => {
      box(0x164361, 0, 0.06, 0, 3.65, 0.05, 4.6)
      for (const j of [-1, 1]) {
        box(gold, j * 1.69, 0.097, 0, 0.072, 0.036, 4.38)
        box(gold, 0, 0.097, j * 2.15, 3.41, 0.036, 0.08)
      }
      for (const [s, y, c] of [
        [1.87, 0.11, gold],
        [1.56, 0.126, cloth],
        [0.86, 0.142, linen],
        [0.55, 0.16, 0xbe5432],
      ])
        box(c, 0, y, 0, s, 0.022, s, 0, 0.785)
    })
  for (const o of layout(room)) {
    if (!o.w || o.type === 'throne') continue
    part(root, o.x - room.x, 0, o.z, 'furnish-' + o.type, () => {
      if (o.type === 'bed') {
        box(oak, 0, 0.4, 0, 1.64, 0.52, 3.06)
        box(timber, 0, 0.77, -1.43, 1.88, 1.42, 0.22)
        box(linen, 0, 0.77, 0, 1.53, 0.29, 2.85)
        box(0x286362, 0, 0.91, 0.39, 1.64, 0.28, 2.05)
        box(gold, 0, 1.07, -0.38, 1.61, 0.07, 0.17)
        lump(0xfff7dd, 0, 1.01, -0.93, 0.67, 0.2, 0.39)
        for (const j of [-1, 1]) cyl(gold, 0.84 * j, 0.83, -1.42, 0.099, 1.67)
      } else if (o.type === 'stove') {
        box(iron, 0, 1, 0, 1.91, 2, 1.35)
        for (const j of [-1, 1])
          for (let i = 0; i < 5; i++)
            box(i % 2 ? stone : pale, 0.87 * j, 0.25 + i * 0.4, 0.47, 0.42, 0.38, 0.73)
        box(stone, 0, 2.02, 0.08, 2.28, 0.33, 1.68)
        box(iron, 0, 2.63, -0.25, 1.37, 1.39, 0.86)
        box(0x451923, 0, 0.95, 0.73, 1.33, 1.42, 0.16)
        for (let i = -2; i < 3; i++)
          cyl(i % 2 ? 0xffce33 : 0xff5811, i * 0.223, 0.65, 0.92, 0.19, 1 - 0.14 * Math.abs(i), 0, 6)
        cyl(iron, 0.21, 2.42, 0.16, 0.38, 0.49, 1.2)
      } else if (o.type === 'table') {
        box(cut, 0, 1, 0, 2.37, 0.19, 1.48)
        for (const j of [-1, 1]) {
          for (const k of [-1, 1]) box(oak, j * 0.91, 0.55, k * 0.58, 0.15, 1, 0.15)
          box(timber, j * 1.45, 0.42, 0, 0.55, 0.8, 0.86)
          box(cut, j * 1.71, 0.89, 0, 0.14, 1.27, 0.86)
          cyl(pale, j * 0.61, 1.12, 0, 0.32, 0.052)
        }
        cyl(linen, 0, 1.43, 0, 0.09, 0.68)
        lump(gold, 0, 1.86, 0, 0.093, 0.173, 0.093)
      } else if (o.type === 'planter') {
        cyl(0xb55231, 0, 0.51, 0, 0.4, 0.96, 1.3)
        flowers(0, 0, 0xff5588, 22, 0.95)
      } else if (o.type === 'shelf') {
        box(timber, 0, 1.27, 0, 2, 2.54, 0.67)
        for (let j = 0; j < 3; j++)
          for (let i = -4; i <= 4; i++)
            box(
              [cloth, 0x842140, cut, linen][(j + i + 4) % 4],
              i * 0.19,
              0.55 + j * 0.76,
              0.32,
              0.15,
              0.57,
              0.29,
            )
      }
    })
    if (o.type === 'stove') {
      const light = new T.PointLight(0xff9534, 19, 7)
      light.position.set(o.x - room.x, 1.42, o.z + 1.58)
      root.add(light)
    }
  }
  return root
}
function palaceFront() {
  const slate = 0x284467,
    banner = 0x942e47
  // Stone forecourt and gold inlay leading from the banners to the gate.
  for (let i = 0; i < 15; i++)
    for (let j = -5; j <= 5; j++) {
      const edge = Math.abs(j) === 5
      const shade = edge ? slate : [0xa99687, 0x94897c, 0xa59c90][(j + 5 + i * 7) % 3]
      box(shade, j * 0.81, 0.003, 4 + i * 0.77, 0.797, 0.041, 0.75)
    }
  for (const j of [-1, 1]) {
    box(gold, j * 3.71, 0.031, 9.42, 0.09, 0.024, 11.34)
    for (const z of [6.9, 11.5]) {
      box(stone, j * 4.05, 0.42, z, 0.66, 0.83, 0.66)
      box(gold, j * 4.05, 0.84, z, 0.77, 0.1, 0.77)
      cyl(timber, j * 4.05, 1.9, z, 0.072, 2.1)
      lamp(j * 4.05, 2.94, z)
    }
  }
  for (const [w, y, c] of [
    [2.3, 0.04, gold],
    [2.07, 0.06, slate],
    [1.16, 0.08, gold],
    [0.9, 0.1, banner],
  ])
    box(c, 0, y, 10.43, w, 0.021, w, 0, 0.785)

  box(stone, 0, 2.67, 0, 10.43, 5.34, 6.51)
  box(pale, 0, 5.24, 0, 10.71, 0.41, 6.89)
  box(dark, 0, 1.91, 3.29, 3.41, 3.82, 0.21)
  for (const j of [-1, 1]) {
    const x = j * 4.74
    cyl(pale, x, 3.34, 1.65, 1.52, 6.68, 1, 10)
    for (const y of [0.56, 4.76, 6.42]) cyl(stone, x, y, 1.76, 1.69, 0.38, 1, 10)
    cyl(slate, x, 8, 1.65, 1.915, 3.64, 0.025, 18)
    cyl(gold, x, 9.87, 1.65, 0.067, 2.04)
    box(banner, x + 0.6, 10.44, 1.65, 1.34, 0.83, 0.08)
    box(banner, j * 2.77, 3.5, 3.33, 1.19, 3.59, 0.18)
    box(gold, j * 2.77, 3.57, 3.46, 0.63, 0.63, 0.12, 0, 0, 0.785)
    box(oak, j * 0.78, 1.7, 3.46, 1.48, 3.4, 0.21)
    for (const y of [0.65, 2.65]) box(iron, j * 0.77, y, 3.65, 1.43, 0.2, 0.1)
    box(linen, j * 1.84, 1.91, 3.51, 0.34, 3.82, 0.53)
    lamp(j * 2.18, 2, 3.72)
  }
  for (let i = -4; i <= 4; i++) {
    box(pale, i * 1.12, 5.91, 3, 0.65, 1, 0.86)
    box(stone, i * 1.12, 6.414, 3, 0.79, 0.146, 1.03)
    box(stone, i * 1.12, 4.928, 3.319, 0.51, 0.5, 0.5)
  }
  for (let i = -7; i <= 7; i++) {
    const a = i * 0.17
    box(
      i === 0 ? gold : pale,
      1.873 * sin(a),
      2.49 + 1.944 * cos(a),
      3.619,
      0.305,
      i === 0 ? 0.621 : 0.457,
      0.49,
      0,
      0,
      -a,
    )
    box(timber, 1.517 * sin(a), 2.385 + 1.59 * cos(a), 3.585, 0.269, 0.242, 0.192, 0, 0, -a)
  }
  for (let j of [-1, 1]) {
    const x = 4.74 * j
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.65
      box(dark, x + sin(a) * 1.47, 5.591, 1.65 + cos(a) * 1.47, 0.38, 1.064, 0.127, 0, a)
      box(0xffbf6a, x + sin(a) * 1.514, 5.59, 1.65 + cos(a) * 1.514, 0.221, 0.866, 0.094, 0, a)
    }
    for (let i = 0; i < 7; i++) {
      const z = 3.649,
        X = (i + 0.5) * 0.216 * j
      box(i % 2 ? oak : 0x92502a, X, 1.774, z, 0.205, 3.42, 0.09)
      for (const y of [0.65, 2.65]) lump(gold, X, y, z + 0.125, 0.048)
    }
    cyl(gold, j * 0.282, 1.6, 3.72, 0.125, 0.094, 1, 12, PI / 2)
    for (const y of [1.035, 4.84, 6.53]) cyl(pale, x, y, 1.65, 1.66, 0.188, 1.045, 24)
    for (let i = 0; i < 8; i++) {
      const radius = 2.044 - i * 0.25
      cyl(slate, x, 6.386 + i * 0.43, 1.65, radius, 0.49, (radius - 0.268) / radius, 18)
    }
  }
  for (let i = 0; i < 4; i++)
    box(i % 2 ? pale : stone, 0, 0.38 - i * 0.092, 3.94 + i * 0.55, 4 + i * 0.52, 0.31, 0.64)
  cyl(linen, 0, 6.69, -0.88, 2.76, 4.1, 1, 8)
  cyl(slate, 0, 10.1, -0.88, 3.24, 3.83, 0.01, 8)
  cyl(gold, 0, 12.33, -0.88, 0.085, 1.87)
  box(banner, 0.86, 12.62, -0.88, 1.79, 1.15, 0.095)
  for (let i = -1; i <= 1; i++) box(0xffc859, i * 1.29, 7.27, 1.84, 0.5, 1.25, 0.25)
}
function townBuilding(kind) {
  const city = Math.floor(kind / 5),
    type = kind % 5
  const accent = [cloth, 0x4f87ac, 0x138578, 0x9f324a, 0xd3873e][city]
  if (type === 0 || type === 4) {
    building((kind + city) % 3)
    for (const s of [-1, 1]) {
      box(accent, s * 2.26, 3.43, 2.8, 0.91, 2.49, 0.18)
      box(gold, s * 2.26, 3.59, 2.97, 0.45, 0.45, 0.09, 0, 0, 0.785)
    }
    if (city === 1) box(0xe5f2ff, 0, 6.14, 0, 1.2, 0.46, 6.25)
  } else if (type === 1) {
    cyl(pale, 0, 2.69, 0, 1.63, 5.36, 1, 10)
    cyl(stone, 0, 5.42, 0, 1.91, 0.48)
    cyl(accent, 0, 6.78, 0, 2.05, 2.52, 0, 10)
    box(dark, 0, 1.16, 1.63, 0.93, 2.33, 0.19)
    lamp(0, 3.86, 1.76)
  } else if (type === 2) {
    for (const j of [-1, 1]) box(oak, j * 1.64, 1.47, 0, 0.18, 2.93, 0.23)
    for (let i = -5; i <= 5; i++) box(i % 2 ? accent : linen, i * 0.37, 2.77, 0, 0.37, 0.11, 3.23, 0.29)
    box(timber, 0, 0.42, 0, 3.34, 0.82, 1.62)
    for (let i = -3; i <= 3; i++)
      for (let j = -1; j < 2; j++)
        lump([0x8db93e, 0xffb134, 0xd74328][j + 1], i * 0.42, 1.03, j * 0.47, 0.23)
  } else if (city === 2) {
    for (let i = -1; i <= 1; i++) barrel(i, 0)
    barrel(0.51, 0, 1)
  } else {
    cyl(stone, 0, 0.29, 0, 1.59, 0.55)
    cyl(0x5395b2, 0, 0.61, 0, 1.38, 0.1)
    cyl(pale, 0, 1.56, 0, 0.33, 2)
    cyl(gold, 0, 2.5, 0, 0.76, 0.35)
    lump(0x5dbddd, 0, 3.07, 0, 0.5, 0.75, 0.5)
  }
}

function square(kind) {
  // The capital's crest, harbour compass, frost mosaic and village green.
  const r = [0, 5.7, 6.7, 8, 3.8][kind]
  const stone = [0, 0x929dab, 0x97795a, 0xac9683, 0xbe9d63][kind]
  const rim = [0, 0x3e6176, 0x216764, 0x444256, 0x78623c][kind]
  cyl(rim, 0, -0.013, 0, r, 0.067, 1, 32)
  cyl(stone, 0, 0.019, 0, r - 0.37, 0.02, 1, 32)
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48
    box(
      i % 3 === 0 ? gold : stone,
      (r - 0.2) * sin(a),
      0.029,
      (r - 0.2) * cos(a),
      0.088 * r,
      0.034,
      0.17,
      0,
      a,
    )
  }
  const tips = [0, 6, 8, 8, 4][kind]
  for (let i = 0; i < tips; i++) {
    const a = (i * TAU) / tips,
      len = i % 2 ? r * 0.41 : r * 0.65
    for (const j of [-1, 1]) {
      const x = sin(a) * len * 0.47 + j * 0.21 * cos(a),
        z = cos(a) * len * 0.47 - j * 0.21 * sin(a)
      box(j === 1 ? rim : gold, x, 0.047, z, 0.31, 0.019, len, 0, a - j * 0.11)
    }
  }
  for (const [rad, y, c] of [
    [1.38, 0.064, rim],
    [1.15, 0.077, gold],
    [0.94, 0.09, rim],
  ])
    cyl(c, 0, y, 0, rad, 0.017, 1, tips)
  if (kind === 3) {
    box(gold, 0, 0.106, 0.38, 1.14, 0.022, 0.21)
    for (let j = -1; j < 2; j++)
      box(gold, j * 0.42, 0.106, 0.12, 0.27, 0.022, j === 0 ? 1.06 : 0.84, 0, -j * 0.21)
  }
}
