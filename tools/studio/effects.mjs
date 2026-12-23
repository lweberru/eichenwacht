// Rebuild the original effect meshes with node tools/studio/effects.mjs.
// +Y is the flight/growth axis. The projectile tip, not its centre, is the origin.
import { writeFileSync } from 'node:fs'
import * as T from '../../client/vendor/three.module.min.js'
const { sin, cos, PI } = Math
const tau = 2 * PI
const parts = new Map()
const v = (...p) => new T.Vector3(...p)
function model(name) {
  const pos = [],
    col = []
  parts.set(name, { pos, col })
  function tri(a, b, c, paint) {
    const color = new T.Color(paint)
    for (const p of [a, b, c]) {
      pos.push(...p.toArray())
      col.push(color.r, color.g, color.b)
    }
  }
  function strip(a, b, c, d, paint) {
    tri(a, b, c, paint)
    tri(c, d, a, paint)
  }
  function lathe(profile, n, paint, warp = (p) => p) {
    const rings = profile.map(([y, r], j) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * tau) / n
        return warp(v(r * sin(a), y, r * cos(a)), i, j, a)
      })
    )
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n,
          p = rings[j - 1],
          q = rings[j]
        const tint = typeof paint === 'function' ? paint(i, j) : paint
        if (profile[j - 1][1]) tri(p[i], p[k], q[i], tint)
        if (profile[j][1]) tri(p[k], q[k], q[i], tint)
      }
  }
  return { lathe, tri, strip }
}
for (const bolt of [false, true]) {
  const { lathe, strip, tri } = model(bolt ? 'quarrel' : 'arrow')
  const s = bolt ? 0.024 : 0.016
  lathe(
    [
      [-1, 0],
      [-1, s * 0.84],
      [-0.965, s],
      [-0.12, s],
    ],
    10,
    (i, j) => (j < 3 ? 0xffd285 : i % 2 ? 0xa35f32 : 0xc98952)
  )
  for (const y of [-0.95, -0.73, -0.19, -0.155])
    lathe(
      [
        [y, s],
        [y + 0.004, s * 1.35],
        [y + 0.019, s * 1.35],
        [y + 0.022, s],
      ],
      10,
      0xf6bf65
    )
  lathe(
    [
      [-0.153, s],
      [-0.133, 0.031],
      [-0.086, bolt ? 0.054 : 0.029],
      [0, 0],
    ],
    8,
    (i, j) => (j < 3 ? 0x4c5568 : i % 2 ? 0xf5feff : 0x9ca9be)
  )
  for (let i = 0; i < (bolt ? 4 : 2); i++) {
    const a = (tau * i) / (bolt ? 4 : 2),
      at = (x, y, z = 0) => v(x, y, z).applyAxisAngle(v(0, 1, 0), a)
    const p = at(0, 0),
      q = at(bolt ? 0.061 : 0.078, -0.15),
      r = at(0.018, -0.111)
    for (const k of [-1, 1]) {
      const ridge = at(0.029, -0.094, k * 0.015)
      tri(p, q, ridge, 0xf6ffff)
      tri(ridge, q, r, 0x75889e)
      tri(p, ridge, r, 0xa9b8cb)
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3
    for (let j = 0; j < 12; j++) {
      const at = (u, outer) => {
        const r = outer ? s + 0.054 * (1 - u ** 2) : s * 0.86
        return v(r * cos(a + 0.35 * u), -0.912 + u * 0.19 - (outer ? 0.036 : 0), r * sin(a + 0.35 * u))
      }
      const f = j / 12,
        g = (j + 0.94) / 12
      strip(at(f, 0), at(g, 0), at(g, 1), at(f, 1), i === 0 ? 0xc64325 : bolt ? 0x70c9ff : 0xffe6ba)
    }
  }
}
{
  const { lathe } = model('crystal')
  lathe(
    [
      [-0.48, 0],
      [-0.37, 0.76],
      [-0.16, 1],
      [0.24, 0.79],
      [0.5, 0],
    ],
    7,
    (i, j) => [0x1e3ba1, 0x346ed6, 0x80eaff, 0xbcefff, 0xf1ffff][j],
    (p, i, j) => {
      if (j > 0 && j < 4) p.y += 0.078 * sin(i * 5 + j)
      p.x += 0.42 * p.y
      return p
    }
  )
}
{
  const { strip } = model('leaf')
  const at = (u, k) =>
    v(
      k * Math.pow(Math.sin(PI * u), 0.85) * (1 - 0.24 * u),
      u - 0.5,
      0.46 * sin(PI * u) - Math.abs(k) * 0.18 + 0.32 * u * k
    )
  for (const side of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const a = i / 10,
        b = (i + 1) / 10
      for (const k of [0, 0.068]) {
        const e = k === 0 ? 0.068 : i % 2 ? 0.94 : 1
        strip(
          at(a, k * side),
          at(b, k * side),
          at(b, e * side),
          at(a, e * side),
          k === 0 ? 0xffffbc : side === 1 ? 0xbcffcd : 0x66c78d
        )
      }
    }
}
{
  const { lathe } = model('thorn')
  lathe(
    [
      [-0.5, 0],
      [-0.48, 1],
      [-0.25, 0.84],
      [0, 0.58],
      [0.25, 0.36],
      [0.5, 0],
    ],
    8,
    (i, j) => (j === 5 ? 0xc8ff81 : i % 2 ? 0x3e773c : 0x8db251),
    (p) => {
      p.z += 2 * (p.y + 0.5) ** 3
      return p
    }
  )
}
{
  // Raised bezel, enamel face, sunburst inlay and a cut central stone.
  const { strip, tri, lathe } = model('aegis')
  const outline = [
    [0, 0.5],
    [0.6, 0.38],
    [1, 0.34],
    [0.93, 0],
    [0.7, -0.24],
    [0, -0.5],
    [-0.7, -0.24],
    [-0.93, 0],
    [-1, 0.34],
    [-0.6, 0.38],
  ]
  function point(i, r, h) {
    const [x, y] = outline[i % outline.length]
    return v(x * r, y * r, h - 0.45 * (x * r) ** 2)
  }
  for (let i = 0; i < outline.length; i++) {
    const rings = [
      [1, -0.28],
      [1, 0],
      [0.92, 0.17],
      [0.83, 0.08],
      [0.81, -0.05],
      [0.45, 0.1],
      [0.41, 0.11],
    ]
    for (let j = 1; j < rings.length; j++) {
      const p = (k) => point(k, ...rings[j - 1]),
        q = (k) => point(k, ...rings[j])
      strip(p(i), p(i + 1), q(i + 1), q(i), [0, 0x38435c, 0xffffff, 0xbcdbed, 0xfffcdd, 0x5373b3, 0xf2ffff][j])
    }
    tri(point(i, 0.41, 0.11), point(i + 1, 0.41, 0.11), v(0, 0, 0.24), 0x2d437c)
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      p = (x, y, z) => v(x * cos(a) + y * sin(a), 0.38 * (y * cos(a) - x * sin(a)), z)
    tri(p(0, i % 2 ? 0.46 : 0.81, 0.17), p(0.122, 0, 0.23), p(-0.122, 0, 0.23), 0xfffce5)
  }
  lathe(
    [
      [0.21, 0.2],
      [0.29, 0.19],
      [0.48, 0],
    ],
    8,
    0x89eaff,
    (p) => v(p.x, 0.39 * p.z, p.y)
  )
}
{
  const { tri } = model('stone')
  const attr = new T.IcosahedronGeometry(1, 3).getAttribute('position')
  const get = (i) => {
    const p = v().fromBufferAttribute(attr, i)
    return p.multiplyScalar(
      0.94 + 0.095 * sin(p.x * 7 + p.y * 4) * cos(p.z * 8 - p.y * 6) + 0.05 * cos(p.z * 13 + p.x * 9)
    )
  }
  for (let i = 0; i < attr.count; i += 3) tri(get(i), get(i + 1), get(i + 2), i % 5 ? 0xbbbbc5 : 0x898799)
}
{
  const { lathe } = model('plume')
  lathe(
    [
      [0, 0],
      [0.02, 0.7],
      [0.13, 1],
      [0.31, 0.91],
      [0.51, 0.7],
      [0.68, 0.54],
      [0.84, 0.32],
      [0.935, 0.17],
      [1, 0],
    ],
    16,
    0xffffff,
    (p, i, j, a) => {
      p.x += 0.21 * sin(p.y * 8) * p.y
      p.z += 0.12 * cos(p.y * 7) * p.y
      return p
    }
  )
}
{
  const { lathe } = model('funnel')
  lathe(
    Array.from({ length: 25 }, (_, j) => [j / 24, 0.105 + 0.895 * (j / 24) ** 1.35]),
    32,
    0xffffff,
    (p) => {
      p.x += 0.084 * sin(p.y * 5)
      p.z += 0.062 * sin(p.y * 9)
      return p
    }
  )
}
{
  const { lathe } = model('star')
  lathe(
    [
      [-0.5, 0],
      [-0.036, 0.18],
      [0, 1],
      [0.036, 0.18],
      [0.5, 0],
    ],
    8,
    0xffffff,
    (p, i, j) => (j === 2 && i % 2 ? p.multiplyScalar(0.18) : p)
  )
}
// A minimal glTF with per-vertex tints, no external dependencies or texture requests.
const json = {
  asset: { version: '2.0', generator: 'Eichenwacht' },
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  meshes: [],
  accessors: [],
  bufferViews: [],
  buffers: [{ byteLength: 0 }],
  materials: [{ doubleSided: true }],
}
const chunks = []
function attribute(values, position = false) {
  const target = json.buffers[0]
  const data = Buffer.from(Float32Array.from(values).buffer)
  const a = { bufferView: chunks.length, componentType: 5126, type: 'VEC3', count: values.length / 3 }
  if (position) {
    const b = new T.Box3().setFromArray(values)
    a.min = b.min.toArray()
    a.max = b.max.toArray()
  }
  json.bufferViews.push({ buffer: 0, byteOffset: target.byteLength, byteLength: data.length, target: 34962 })
  target.byteLength += data.length
  chunks.push(data)
  return json.accessors.push(a) - 1
}
for (const [name, { pos, col }] of parts) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  const attributes = {
    POSITION: attribute(pos, true),
    NORMAL: attribute(geo.attributes.normal.array),
    COLOR_0: attribute(col),
  }
  json.scenes[0].nodes.push(json.nodes.length)
  json.nodes.push({ name, mesh: json.meshes.length })
  json.meshes.push({ name, primitives: [{ attributes, material: 0 }] })
}
const meta = JSON.stringify(json)
const info = Buffer.from(meta + ' '.repeat((4 - (meta.length % 4)) % 4)),
  binary = Buffer.concat(chunks)
const words = (...n) => Buffer.from(Uint32Array.from(n).buffer)
const glb = Buffer.concat([
  words(0x46546c67, 2, 28 + info.length + binary.length, info.length, 0x4e4f534a),
  info,
  words(binary.length, 0x004e4942),
  binary,
])
writeFileSync(new URL('../../client/art/weapons/effects.glb', import.meta.url), glb)
console.log(parts.size, 'models,', glb.length, 'bytes')
