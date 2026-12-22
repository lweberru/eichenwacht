import { crestParts, shield as shieldOutline } from './heraldry.js'
import { plantFoot, hipDrop, jumpGesture } from './locomotion.js'
import { activityRig } from './activityRig.js'
import { attackRig } from './motion.js'
import { contours, face } from './sculpt.js'
import { detailMaterial, figureMaterial } from './surfaces.js'
import { woodland, crown } from './woodland.js'
import { boatPlans, boatWearStage, sailColors } from './boats.js'
import { camps } from './frontier.js'
import { herbs } from './arcana.js'
import { outfits, skins, hairs } from './appearance.js'
import { blueprints, layout } from './estate.js'
import { smoothStep, seatHeight } from './mounts.js'
import { horse } from './horse.js'
import { beastReady, realisticBeast } from './beasts.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'
import { foeReady, realisticFoe, sentinel } from './foes.js'
import { livestock } from './livestock.js'
import { quadruped, flying } from './wildlife.js'
import { creature } from './creatures.js'
import { floorAt, species } from './depths.js'
import * as T from './vendor/three.module.min.js'
import { random, river, colors as paletteColors, towns } from './world.js'
import { ground } from './relief.js'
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
const mat = detailMaterial(),
  figure = figureMaterial()
const wood = new Set([timber, oak, cut, 0x92502a, 0x674029, 0x553320])
const windows = new Set([
  0xffcc54,
  0xffbf5c,
  0xffb343,
  0xffbf6a,
  0xffc859,
  0xffdf78,
  0x5ef08a,
  0x4cc8ff,
  0xd07cff,
  0xff6e26,
  0x58e4ff,
  0xf6c94c,
  0xc278ff,
])
const metals = new Set([
  iron,
  gold,
  0x97aaa9,
  0x5c6567,
  0x687889,
  0xd6e6f4,
  0xe4f6ff,
  0xd0e8ff,
  0xc8def0,
  0xd9a14a,
  0xbd9250,
  0xf6c94c,
  0x899eaa,
  0x86abca,
  0x8cde96,
  0x77ccff,
  0xd7a1ff,
  0xffbe59,
  0xff8699,
])
const runeScripts = {
  ember: ['ᚲ ᚱ ᚲ', '#ff7b33', '#ffd48a'],
  frost: ['ᛁ ᛇ ᛁ', '#58e4ff', '#d6fbff'],
  ward: ['ᛉ ᛟ ᛉ', '#ffd666', '#fff6c7'],
  focus: ['ᚨ ᛜ ᚨ', '#cb88ff', '#f3dcff'],
}
const runeMaterials = new Map()
function runePlate(runeId, w, h) {
  const spec = runeScripts[runeId]
  if (!spec) return null
  if (!runeMaterials.has(runeId)) {
    let tex = null
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas')
      c.width = 256
      c.height = 96
      const g = c.getContext('2d')
      g.clearRect(0, 0, c.width, c.height)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 58px Georgia, serif'
      g.shadowColor = spec[1]
      g.shadowBlur = 18
      g.fillStyle = spec[1]
      g.fillText(spec[0], 128, 50)
      g.shadowBlur = 6
      g.fillStyle = spec[2]
      g.fillText(spec[0], 128, 50)
      tex = new T.CanvasTexture(c)
      tex.needsUpdate = true
    }
    runeMaterials.set(
      runeId,
      new T.MeshBasicMaterial({
        map: tex,
        color: tex ? 0xffffff : runes[runeId]?.hex || 0xffdf78,
        transparent: true,
        opacity: 0.94,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
  }
  return new T.Mesh(new T.PlaneGeometry(w, h), runeMaterials.get(runeId))
}
function dancingWisp(colorHex) {
  const group = new T.Group()
  const coreMat = new T.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const core = new T.Mesh(new T.OctahedronGeometry(0.055), coreMat)
  const halo = new T.Mesh(new T.TorusGeometry(0.095, 0.01, 6, 16), coreMat)
  group.add(core, halo)
  const trail = []
  const moteGeo = new T.OctahedronGeometry(0.026)
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(moteGeo, coreMat)
    group.add(m)
    trail.push(m)
  }
  group.userData = { core, halo, trail, mat: coreMat }
  return group
}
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
  inFigure = false,
  rnd = random(512)
const pick = (a) => a[Math.floor(rnd() * a.length)]
function shape(key, create, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  if (!primitive.has(key)) {
    const g = create()
    primitive.set(key, (g.index ? g.toNonIndexed() : g).attributes)
  }
  const { position, normal: source, uv, tone } = primitive.get(key)
  const sphere = key.startsWith('orb'),
    box = key === 'b'
  const finish = windows.has(c)
    ? 3
    : inFigure && metals.has(c)
      ? 4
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
    const f = tone
      ? tone.getX(i)
      : key === 'roof'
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
  const detail = Math.max(w, h, d) < 0.083 ? 1 : 2
  shape('orb' + detail, () => new T.IcosahedronGeometry(1, detail), c, x, y, z, w, h, d, rx, ry, rz)
}
// A tapered sweep for hair, the bow limbs and smaller curved ornaments.
function sweep(key, c, points, start, end, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  shape(
    'sweep-' + key,
    () => {
      const line = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
      const segments = key === 'hairline' || key.startsWith('tresses') || start < 0.025 ? 7 : 10
      const ring = segments === 7 ? 5 : 7
      const g = new T.TubeGeometry(line, segments, 1, ring)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const t = Math.floor(i / (ring + 1)) / segments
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
function form(name, c, rows, folds = 0, n = 24, rx = 0, ry = 0) {
  shape('form-' + name, () => contours(rows, folds, n), c, 0, 0, 0, 1, 1, 1, rx, ry)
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
          s * (0.294 + 0.208 * t),
          0.63 - t * (1.58 - 0.16 * s * s + 0.022 * wave),
          -0.189 - 0.31 * t * t + 0.093 * s * s + wave * (0.032 + 0.046 * t),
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

// One shared geometry. The GLB contains the bearing, so the sails
// and the front cap can turn together without rotating the mill itself.
export function windmillRotor() {
  const rotor = cached('windmillRotor', () => {
    function canvas() {
      const cloth = new T.PlaneGeometry(1, 1, 8, 24)
      const { position, uv } = cloth.attributes
      for (let i = 0; i < position.count; i++) {
        const u = uv.getX(i), v = uv.getY(i)
        const billow = sin(PI * u) * (0.068 + 0.019 * sin(PI * 16 * v))
        const x = 0.045 + u * (0.57 + v * 0.1)
        position.setXYZ(i, x, (0.92 + v * 2.4) / 3.4, 0.033 + u * 0.13 + billow)
      }
      cloth.computeVertexNormals()
      return cloth
    }
    for (let j = 0; j < 4; j++) {
      const a = j * PI / 2, s = sin(a), c = cos(a)
      const point = (r, w = 0, z = 0) => [s * r + c * w, c * r - s * w, z]
      beam(timber, 0, 0, 0, ...point(3.43), 0.13)
      beam(0x92502a, ...point(0.86, 0.61, 0.14), ...point(3.39, 0.72, 0.14), 0.054)
      shape('millCanvas', canvas, 0xe9d3a6, 0, 0, 0, 1, 3.4, 1, 0, 0, -a)
      for (let k = 0; k <= 8; k++) {
        const r = 0.92 + k * 0.3
        beam(timber, ...point(r, -0.11, -0.025), ...point(r, 0.67 + k * 0.0125, 0.13), 0.043)
      }
      for (const r of [0.41, 0.77]) box(iron, ...point(r), 0.146, 0.064, 0.146, 0, 0, -a)
      cyl(0xbe9053, ...point(0.18, 0.18, 0.16), 0.034, 0.06, 1, 8, PI / 2)
    }
    cyl(timber, 0, 0, -0.19, 0.19, 0.62, 1, 16, PI / 2)
    cyl(iron, 0, 0, 0.04, 0.31, 0.16, 1, 16, PI / 2)
    cyl(0x92502a, 0, 0, 0.12, 0.287, 0.07, 1, 16, PI / 2)
    cyl(iron, 0, 0, 0.17, 0.14, 0.12, 0.86, 8, PI / 2)
  })
  rotor.position.set(-0.04, 5.1, 1.8)
  return rotor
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
const livery = {
  post: 0xa33024,
  port: 0x1c5779,
  baker: 0xde8528,
  fish: 0x26797e,
  forge: 0x6a3645,
  inn: 0x477742,
  herbs: 0x448476,
  wood: 0x8c4d2a,
  jewels: 0x744895,
}
function wares(kind, x, y, z) {
  for (let j = 0; j < 3; j++) {
    const u = x + (j - 1) * 0.34
    if (kind === 'baker') {
      oval(0xd88733, u, y + 0.105, z, 0.15, 0.13, 0.31, 0, 0.2)
      for (let n = -1; n <= 1; n++)
        box(0xffcd6b, u, y + 0.224, z + 0.12 * n, 0.18, 0.018, 0.032, 0, 0.33)
    } else if (kind === 'fish') {
      oval(0x71acae, u, y + 0.08, z, 0.112, 0.085, 0.29)
      lump(pale, u, y + 0.09, z - 0.27, 0.13, 0.034, 0.105)
      lump(dark, u, y + 0.14, z + 0.18, 0.027)
    } else if (kind === 'forge') {
      box(iron, u, y + 0.066, z, 0.082, 0.095, 0.64)
      box(gold, u, y + 0.105, z - 0.21, 0.29, 0.054, 0.06)
    } else if (kind === 'inn' || kind === 'herbs') {
      const c = kind === 'inn' ? oak : [0x21736a, 0x844291, 0x9c4924][j]
      cyl(c, u, y + 0.16, z, 0.115, 0.31, 0.89)
      cyl(kind === 'inn' ? linen : c, u, y + 0.35, z, 0.084, 0.11)
      if (kind === 'herbs') cyl(cut, u, y + 0.43, z, 0.05, 0.06)
    } else if (kind === 'jewels') {
      lump([0x16bfb8, 0xe53a35, 0x9067d5][j], u, y + 0.14, z, 0.128, 0.18, 0.126)
    } else if (kind === 'wood') {
      cyl(timber, u, y + 0.13, z, 0.127, 0.71, 1, 9, PI / 2)
      cyl(cut, u, y + 0.13, z + 0.357, 0.107, 0.01, 1, 9, PI / 2)
    } else {
      cyl(linen, u, y + 0.09, z, 0.09, 0.63, 1, 12, PI / 2)
      cyl(cloth, u, y + 0.09, z, 0.1, 0.049, 1, 12, PI / 2)
    }
  }
}
function storefront(o) {
  const color = livery[o.kind],
    work = o.kind
  if (work === 'forge' || work === 'wood') {
    // Low, open workshop under a timber roof. Brick furnace or stacked sawn logs.
    box(stone, 0, 0.14, 0, 6.1, 0.28, 5.3)
    box(work === 'forge' ? stone : oak, 0, 1.82, -2.36, 5.91, 3.54, 0.32)
    for (const s of [-1, 1]) {
      for (const z of [-2.32, 0, 2.38]) {
        box(timber, s * 2.83, 1.98, z, 0.31, 3.78, 0.31)
        beam(cut, s * 2.83, 2.34, z, s * 1.63, 3.64, z, 0.134)
      }
      box(oak, s * 2.83, 3.42, 0, 0.42, 0.28, 5.44)
      box(work === 'forge' ? 0x394857 : 0x805034, s * 1.64, 4.24, 0, 3.57, 0.28, 6.32, 0, 0, -s * 0.4)
      for (let i = -5; i <= 5; i++)
        box(iron, s * 1.64, 4.39, i * 0.592, 3.62, 0.077, 0.081, 0, 0, -s * 0.4)
      lamp(s * 0.93, 2.83, 2.16)
    }
    box(timber, 0, 4.98, 0, 0.39, 0.39, 6.45)
    box(cut, 0, 3.48, 2.48, 6.32, 0.37, 0.31)
    if (work === 'forge') {
      box(0x743c28, -1.47, 1.88, -1, 2.37, 3.52, 1.86)
      box(dark, -1.47, 1.47, 0.02, 1.59, 1.58, 0.22)
      for (let j = 0; j < 20; j++)
        lump(
          j % 2 ? 0xff6507 : 0xffb526,
          -1.45 + 0.66 * sin(j),
          0.98,
          0.16 + 0.15 * cos(j),
          0.14,
          0.36 + 0.17 * sin(j * 3),
          0.15,
        )
      cyl(timber, 0.68, 0.72, 0.92, 0.44, 0.87)
      box(iron, 0.68, 1.36, 0.92, 1.26, 0.45, 0.54)
      cyl(iron, -0.16, 1.47, 0.92, 0.26, 0.56, 0.08, 10, 0, 0, PI / 2)
      for (let i = 0; i < 5; i++) {
        beam(iron, 2, 0.4, -1 + i * 0.36, 2.53, 2.56, -1 + i * 0.36, 0.08)
      }
    } else {
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 4 - row; j++) {
          const x = -2.21 + j * 0.66 + row * 0.33
          cyl(oak, x, 0.61 + row * 0.56, -0.1, 0.32, 4, 1, 10, PI / 2)
          cyl(cut, x, 0.61 + row * 0.56, 1.92, 0.293, 0.051, 1, 10, PI / 2)
        }
      for (let i = 0; i < 9; i++) box(i % 2 ? cut : oak, 1.49, 0.39 + 0.16 * i, 0.1, 1.52, 0.144, 4)
    }
  } else building(o.style % 3)
  if (work === 'post') {
    // Gilded dial above the entrance and a bell in the roof turret.
    cyl(gold, 0, 5.29, 2.93, 1, 0.25, 1, 32, PI / 2)
    cyl(linen, 0, 5.29, 3.08, 0.88, 0.08, 1, 32, PI / 2)
    for (let i = 0; i < 12; i++)
      box(
        iron,
        0.73 * sin((i * PI) / 6),
        5.29 + 0.73 * cos((i * PI) / 6),
        3.14,
        0.068,
        0.19,
        0.04,
        0,
        0,
        (-i * PI) / 6,
      )
    beam(dark, 0, 5.29, 3.2, 0.5, 5.61, 3.2, 0.046)
    beam(dark, 0, 5.29, 3.2, -0.37, 5.49, 3.2, 0.065)
    for (const x of [-0.54, 0.54]) for (const z of [-1.6, -0.52]) cyl(oak, x, 7.44, z, 0.084, 2.14)
    cyl(gold, 0, 7.89, -1.06, 0.39, 0.66, 0.55)
    cyl(0x324d59, 0, 9.06, -1.06, 1.28, 1.4, 0.02, 4, 0, PI / 4)
  }
  if (work === 'port' || work === 'jewels') {
    const c = work === 'port' ? 0x245d76 : 0x447880
    cyl(stone, -2.28, 3.69, -1.06, 1.27, 7.3, 0.77, 12)
    for (let i = 0; i < 4; i++) cyl(c, -2.28, 2.3 + 1.29 * i, -1.06, 1.24 - i * 0.064, 0.44, 1, 12)
    cyl(gold, -2.28, 7.74, -1.06, 0.84, 0.86, 1, 12)
    cyl(iron, -2.28, 7.2, -1.06, 1.19, 0.25, 1, 12)
    cyl(c, -2.28, 8.94, -1.06, 1.22, 1.65, 0.04, 12)
    lump(gold, -2.28, 9.9, -1.06, 0.21)
  }
  if (work === 'inn') {
    box(oak, 0, 4.11, 3.05, 6.14, 0.24, 1.05)
    for (let j = -7; j <= 7; j++) box(timber, j * 0.406, 4.59, 3.49, 0.115, 0.98, 0.12)
    box(cut, 0, 5.07, 3.49, 6.17, 0.142, 0.19)
    for (const s of [-1, 1]) {
      box(timber, s * 2.88, 2.11, 3.41, 0.2, 4.22, 0.21)
      flowers(s * 2.11, 3.54, 0xf55c46, 28, 4.64)
    }
  }
  // Painted shutters, a striped shop blind, and the profession's display.
  for (const j of [-1, 1]) {
    const x = 1.96 * j
    box(color, x, 3.98, 2.67, 1.08, 0.32, 0.15)
    box(timber, x, 0.54, 3.04, 1.44, 0.94, 0.71)
    box(cut, x, 1.06, 3.04, 1.57, 0.14, 0.8)
    wares(work, x, 1.13, 3.04)
    for (let k = -3; k <= 3; k++) {
      const c = k % 2 ? color : linen
      box(c, x + k * 0.263, 2.64, 3.09, 0.27, 0.11, 1.31, 0.29)
      box(c, x + k * 0.263, 2.36, 3.7, 0.265, 0.25, 0.07)
    }
  }
  if (work === 'forge' || work === 'baker') {
    box(stone, -2, 5, -0.65, 0.85, 4, 0.93)
    for (let j = 0; j < 5; j++) box(iron, -2, 5 + j * 0.48, -0.65, 0.94, 0.098, 1)
    box(dark, -2, 7, -0.65, 1.1, 0.25, 1.18)
  }
  if (work === 'post' || work === 'port') {
    cyl(timber, 0, 6.45, 0, 0.108, 3.95)
    for (let i = 0; i < 8; i++)
      box(
        i === 3 ? gold : color,
        0.13 + i * 0.235,
        7.88,
        sin(0.76 * i) * 0.16,
        0.27,
        0.89 - i * 0.059,
        0.074,
        0,
        -0.35 * cos(0.76 * i),
      )
    lump(gold, 0, 8.52, 0, 0.18)
  }
  if (work === 'wood' || work === 'inn') for (const s of [-1, 1]) barrel(s * 3.1, -1.23)
  if (work === 'herbs' || work === 'inn')
    for (const s of [-1, 1]) flowers(1.87 * s, 2.76, work === 'herbs' ? 0xaa8bfd : 0xe45943, 18, 3.87)
}
function monument(kind) {
  if (kind === 1) {
    stoneArch()
    return
  }
  if (kind === 2) {
    well()
    return
  }
  for (let i = 0; i < 3; i++)
    cyl(i === 1 ? iron : stone, 0, i * 0.22 + 0.11, 0, 1.62 - i * 0.19, 0.22, 0.93, 10)
  for (let i = 0; i < 6; i++)
    cyl(i % 2 ? pale : stone, 0, 0.86 + i * 0.4, 0, 0.61 - i * 0.04, 0.4, 0.97, 8)
  if (kind === 3) {
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      beam(
        gold,
        0.82 * sin(a),
        3.62 + 0.82 * cos(a),
        0,
        0.82 * sin(a + PI / 6),
        3.62 + 0.82 * cos(a + PI / 6),
        0,
        0.069,
      )
    }
    lump(0x76f2e7, 0, 3.6, 0, 0.29, 0.46, 0.29)
  } else {
    cyl(iron, 0, 3.27, 0, 0.95, 0.18)
    cyl(0x4a898d, 0, 3.75, 0, 0.73, 1, 0.05)
  }
}
function waypost() {
  cyl(oak, 0, 1.52, 0, 0.112, 3.05, 0.86)
  for (const [j, s] of [1, -1, 1].entries()) {
    const y = 2.7 - j * 0.47
    box(timber, s * 0.41, y, 0.12, 1.84, 0.39, 0.115)
    box(cut, s * 0.41, y, 0.19, 1.74, 0.312, 0.045)
    box(cut, s * 1.29, y, 0.17, 0.265, 0.265, 0.125, 0, 0, 0.785)
    for (let k = 0; k < 2; k++)
      box(dark, s * 0.89, y + (k - 0.5) * 0.11, 0.22, 0.19, 0.052, 0.04, 0, 0, (k ? -0.69 : 0.69) * s)
    for (let i = 0; i < 5; i++)
      box(oak, s * (0.55 - i * 0.142), y, 0.22, 0.062, 0.16 - (i % 2) * 0.069, 0.04)
  }
  cyl(iron, 0, 0.26, 0, 0.18, 0.48)
  cyl(gold, 0, 3.07, 0, 0.189, 0.23, 0.24)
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
      case 'venue':
        storefront(o)
        break
      case 'relic':
        monument(kind)
        break
      case 'sign':
        waypost()
        break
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
      case 'rail':
        cyl(timber, -0.826, 0.54, 0, 0.105, 1.53, 0.81, 7)
        for (const y of [0.46, 0.99]) box(oak, 0, y, 0.041, 1.71, 0.135, 0.091)
        break
      case 'wheat':
        for (let i = 0; i < 10; i++) {
          const x = (i - 4.5) * 0.32
          box(i % 2 ? 0x895328 : 0x73502d, x, -0.045, 0, 0.321, 0.14, 3.2)
          for (let j = 0; j < 12; j++) {
            const z = (j - 5.5) * 0.266 + rnd() * 0.12,
              u = x + 0.12 * (rnd() - 0.5),
              h = 0.62 + rnd() * 0.46
            cyl(0xc69b34, u, h / 2, z, 0.023, h, 0.53, 4)
            cyl(j % 3 ? 0xffce56 : 0xe9a138, u + 0.03, h, z, 0.064, 0.276, 0.3, 5, 0, 0, -0.28)
            cyl(0xa6a039, u - 0.08, h * 0.6, z, 0.032, 0.47, 0.12, 4, 0, 0, 0.42)
          }
        }
        break
      case 'barn':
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
        if (o.wear) {
          for (let i = 0; i < o.wear; i++)
            box(0x453123, 0, 0.59 + i * 0.48, 3.15, 2.4, 0.24, 0.14, 0, 0, i % 2 ? -0.3 : 0.3)
          if (o.wear >= 2)
            for (const s of [-1, 1]) {
              box(0x4e4b36, s * 2.1, 1.05, 2.66, 0.95, 0.6, 0.08)
              box(0x3b3529, s * 1.4, 3.2, 2.64, 0.72, 0.38, 0.08)
            }
          if (o.wear >= 3)
            for (const s of [-1, 1])
              box(0x453123, s * 2, 2.27, 2.77, 1.32, 0.2, 0.09, 0, 0, s * 0.26)
        }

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
        const tint = [0xff9f36, 0x66ebff, 0x38e59a, 0xc88cff][kind] || 0x60ffb9
        cyl(0x342c44, 0, 0.21, 0, 0.79, 0.42, 0.8, 8)
        cyl(tint, 0, 0.45, 0, 0.63, 0.1, 1, 8)
        cyl(0x5d5061, 0, 0.78, 0, 0.57, 0.6, 0.7, 8)
        cyl(kind === 9 ? 0x8dffcf : gold, 0, 1.11, 0, 0.53, 0.1, 1, 8)
        for (let j = 0; j < 4; j++) {
          const a = (j * PI) / 2
          cyl(iron, sin(a) * 0.47, 1.42, cos(a) * 0.47, 0.14, 0.77, 0, 5)
        }
        for (const s of [-1, 1]) cyl(tint, 0, 1.99 + s * 0.39, 0, 0.5, 0.78, 0, 5, s === 1 ? 0 : PI)
        box(kind === 9 ? 0x9effdb : linen, 0, 1.98, 0.424, 0.254, 0.254, 0.118, 0, 0, 0.785)
        break
      }
      case 'portal': {
        if (kind === 2) {
          // Smaragdkaverne: natural rocky cavern arch with emerald crystals and glowing cave mushrooms
          const rock = 0x565a57,
            darkRock = 0x3b403e,
            moss = 0x45734a,
            gem = 0x38e59a
          box(0x0c1a16, 0, 1.3, -0.15, 2.7, 2.6, 0.7)
          for (let i = -6; i <= 6; i++) {
            const a = i * 0.255
            const rx = sin(a) * 1.68,
              ry = 1.62 + cos(a) * 1.52
            lump(i % 2 ? rock : darkRock, rx, ry, 0, 0.62, 0.56, 0.92, a * 0.5, 1)
          }
          for (const j of [-1, 1]) {
            lump(darkRock, j * 1.75, 0.78, 0.1, 0.74, 0.88, 1.05, 0, 1)
            lump(moss, j * 1.48, 1.55, 0.35, 0.52, 0.38, 0.55, 0, 1)
            cyl(gem, j * 1.32, 0.72, 0.62, 0.12, 0.95, 0, 6, 0.2, 0, -j * 0.28)
            cyl(gem, j * 1.62, 0.5, 0.55, 0.09, 0.65, 0, 6, 0.15, 0, -j * 0.45)
            cyl(0xdde8cc, j * 1.05, 0.18, 0.85, 0.06, 0.35)
            lump(gem, j * 1.05, 0.38, 0.85, 0.2, 0.11, 0.2, 0, 1)
          }
          cyl(gem, 0, 3.05, 0.38, 0.14, 0.78, 0, 6, 0.15)
          for (let i = 0; i < 4; i++)
            box(darkRock, 0, 0.06 + i * 0.09, 1.45 - i * 0.32, 2.5, 0.12, 0.42)
          break
        }
        if (kind === 3) {
          // Sternenriss: fractured floating obsidian monoliths around a violet-gold astral rift
          const obs = 0x221938,
            star = 0xc88cff,
            ring = 0xf2ca63
          box(0x130a26, 0, 1.6, 0, 2.2, 2.9, 0.3)
          box(star, 0, 1.6, 0.16, 1.75, 2.45, 0.08)
          for (const j of [-1, 1]) {
            box(obs, j * 1.42, 1.35, 0.05, 0.52, 2.65, 0.62, 0, 0, -j * 0.12)
            box(obs, j * 1.78, 2.88, -0.1, 0.38, 0.95, 0.44, 0, 0, j * 0.28)
            box(ring, j * 1.12, 1.55, 0.32, 0.1, 2.2, 0.1)
            lump(star, j * 1.42, 3.15, 0.12, 0.2, 0.26, 0.2, 0, 1)
          }
          for (let i = -3; i <= 3; i++) {
            const a = i * 0.42
            box(i % 2 ? obs : ring, sin(a) * 1.48, 2.75 + cos(a) * 0.95, 0.08, 0.36, 0.36, 0.36, 0, 0, a)
          }
          cyl(obs, 0, 0.14, 0.45, 1.95, 0.28, 1.05, 8)
          cyl(ring, 0, 0.29, 0.45, 1.52, 0.06, 1, 8)
          break
        }
        // Enhanced Aschengruft (0: mossy stone mausoleum) & Eisenschlund (1: dwarven frost mine)
        const tint = kind ? 0x58f4fa : 0xffa031
        const stoneA = kind ? 0x5c6d7d : 0x6f6270,
          stoneB = kind ? 0x445566 : 0x514756
        box(0x161224, 0, 1.35, -0.15, 2.6, 2.7, 0.72)
        for (let i = 0; i < 6; i++) box(stoneB, 0, 0.08 + i * 0.12, 1.65 - i * 0.28, 2.9, 0.14, 0.38)
        for (const j of [-1, 1]) {
          for (let i = 0; i < 6; i++)
            box(i % 2 ? stoneA : stoneB, j * 1.42, i * 0.48 + 0.24, 0, 0.74, 0.47, 1.15)
          box(stoneA, j * 1.95, 0.75, 0.55, 0.58, 1.5, 0.62)
          cyl(iron, j * 1.95, 1.65, 0.55, 0.24, 0.32, 1.4)
          lump(tint, j * 1.95, 1.92, 0.55, 0.22, 0.34, 0.22, 0, 1)
          box(tint, j * 1.0, 1.45, 0.46, 0.09, 2.25, 0.1)
          if (kind === 1) cyl(0x9ff6ff, j * 1.55, 3.15, 0.35, 0.14, 0.85, 0, 5, 0.1, 0, -j * 0.25)
        }
        for (let i = -6; i <= 6; i++) {
          const a = i * 0.255
          box(stoneA, sin(a) * 1.45, 2.22 + cos(a) * 1.38, 0, 0.44, 0.64, 1.12, 0, 0, -a)
        }
        // Pediment crown above the arch
        box(stoneB, 0, 3.55, 0, 3.2, 0.34, 1.18)
        box(tint, 0, 2.48, 0.54, 0.46, 0.46, 0.18, 0, 0, 0.785)
        break
      }
      case 'shrine': {
        const glowCol = [0xffb44c, 0x6ef7ff, 0x38e59a, 0xc88cff][kind] || 0x8ef7ff
        cyl(stone, 0, 0.28, 0, 0.82, 0.56, 0.88, 8)
        cyl(0x4b4658, 0, 0.82, 0, 0.56, 0.54, 1.25, 8)
        cyl(glowCol, 0, 1.14, 0, 0.42, 0.18, 0.8, 8)
        lump(glowCol, 0, 1.62, 0, 0.22, 0.32, 0.22, 0, 1)
        break
      }
      case 'inscription': {
        const glowCol = [0xffb44c, 0x6ef7ff, 0x38e59a, 0xc88cff][kind] || 0xffd27a
        box(stone, 0, 0.16, 0, 1.05, 0.32, 0.62)
        box(0x4e495a, 0, 1.05, 0, 0.82, 1.56, 0.28, -0.06)
        for (let i = 0; i < 4; i++) box(glowCol, 0, 0.62 + i * 0.28, 0.15, 0.52, 0.06, 0.04)
        break
      }
      case 'pillar': {
        const col = kind === 2 ? 0x4c524f : kind === 3 ? 0x261c42 : kind === 1 ? 0x5c7288 : 0x6b6070
        const trim = [0xffb44c, 0x6ef7ff, 0x38e59a, 0xc88cff][kind] || gold
        cyl(col, 0, 1.55, 0, 0.56, 3.1, 0.92, 8)
        box(col, 0, 0.18, 0, 1.28, 0.36, 1.28)
        box(col, 0, 3.05, 0, 1.28, 0.32, 1.28)
        cyl(trim, 0, 1.85, 0, 0.6, 0.12, 1, 8)
        break
      }
      case 'keep': {
        // Haunted castle keep for Nebelfeste
        const darkStone = 0x3c424d,
          slate = 0x262c38,
          ghost = 0x6cecff
        box(darkStone, 0, 2.6, 0, 5.4, 5.2, 4.8)
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            cyl(slate, sx * 2.55, 3.4, sz * 2.25, 1.1, 6.8, 0.95, 8)
            cyl(0x1f2836, sx * 2.55, 7.6, sz * 2.25, 1.28, 1.8, 0, 8)
          }
        box(0x101822, 0, 1.2, 2.42, 1.7, 2.4, 0.25)
        for (const sx of [-1.4, 1.4]) box(ghost, sx, 3.2, 2.44, 0.55, 1.1, 0.08)
        for (let i = -2; i <= 2; i++) box(slate, i * 1.1, 5.45, 2.3, 0.62, 0.55, 0.42)
        break
      }
      case 'wall': {
        const darkStone = 0x3e4450
        box(darkStone, 0, 1.5, 0, 4.2, 3.0, 0.9)
        for (let i = -2; i <= 2; i++) box(0x2a303c, i * 0.92, 3.2, 0, 0.55, 0.45, 0.95)
        break
      }
      case 'drowHouse': {
        // Dark elf village building (no functional shop)
        const ebony = 0x261e34,
          violet = 0x6839a6,
          lampCol = 0xc585ff
        box(ebony, 0, 1.45, 0, 3.8, 2.9, 3.4)
        cyl(violet, 0, 3.85, 0, 2.65, 2.3, 0, 4, 0, PI / 4)
        box(0x161122, 0, 1.0, 1.72, 1.0, 2.0, 0.14)
        for (const sx of [-1.15, 1.15]) {
          box(lampCol, sx, 1.65, 1.74, 0.42, 0.82, 0.08)
          cyl(ebony, sx * 1.55, 1.1, 1.9, 0.08, 2.2)
          lump(lampCol, sx * 1.55, 2.35, 1.9, 0.18, 0.24, 0.18, 0, 1)
        }
        break
      }
      case 'drowAltar': {
        const glowCol = kind === 2 ? 0xff6238 : 0xbd75ff
        cyl(0x2a213a, 0, 0.25, 0, 1.55, 0.5, 1, 8)
        box(0x3a2e4f, 0, 0.78, 0, 1.45, 0.62, 0.95)
        lump(glowCol, 0, 1.42, 0, 0.34, 0.45, 0.34, 0, 1)
        break
      }
      case 'monolith': {
        const glowCol = kind === 2 ? 0xff6238 : 0xc88cff
        box(0x2f2838, 0, 1.85, 0, 0.92, 3.7, 0.72, 0.06)
        box(glowCol, 0, 2.1, 0.38, 0.22, 1.8, 0.06)
        break
      }
      case 'stoneCircle': {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU
          box(stone, sin(a) * 2.15, 1.25 + (i % 2) * 0.45, cos(a) * 2.15, 0.62, 2.5 + (i % 2) * 0.9, 0.45, 0, a)
        }
        cyl(0x4b5552, 0, 0.18, 0, 1.35, 0.36, 1, 8)
        lump(0x74ffe2, 0, 1.15, 0, 0.32, 0.46, 0.32, 0, 1)
        break
      }
      case 'sundial': {
        cyl(stone, 0, 0.32, 0, 1.75, 0.64, 0.92, 10)
        cyl(gold, 0, 0.68, 0, 1.28, 0.12, 1, 12)
        box(gold, 0, 1.45, -0.15, 0.12, 1.65, 0.85, -0.45)
        break
      }
      case 'tower': {
        cyl(stone, 0, 2.9, 0, 1.95, 5.8, 0.85, 10)
        cyl(0x733a2d, 0, 6.65, 0, 2.2, 2.1, 0, 10)
        box(gold, 0, 7.95, 0, 0.95, 0.28, 0.08)
        box(0x1f1924, 0, 1.05, 1.88, 1.0, 2.1, 0.2)
        break
      }
      case 'statue': {
        box(0x526478, 0, 0.55, 0, 2.1, 1.1, 2.1)
        cyl(0x9ce2f2, 0, 2.25, 0, 0.68, 2.35, 0.82, 8)
        lump(0xbef5ff, 0, 3.68, 0, 0.38, 0.42, 0.38, 0, 1)
        box(0xdafbff, 0.52, 2.6, 0.58, 0.14, 2.2, 0.16)
        break
      }
      case 'wreck': {
        for (let i = -4; i <= 4; i++) {
          const w = 1.05 - 0.04 * i * i
          box(0x5a3e2c, i * 0.52, 0.26, 0, 0.54, 0.42, w * 2, 0.26, 0.12, -0.18)
        }
        cyl(0x453022, 0.2, 1.45, 0, 0.09, 2.9, 1, 6, 0.35, 0, -0.45)
        box(linen, 0.75, 1.9, 0.15, 1.35, 0.95, 0.07, 0.2, 0.4, -0.35)
        break
      }
      case 'oakShrine': {
        cyl(timber, 0, 1.75, 0, 0.72, 3.5, 0.78, 8)
        lump(0x487a38, 0, 4.05, 0, 2.35, 1.55, 2.15, 0, 1)
        lump(0xdca83b, 0, 4.35, 0.35, 1.45, 0.95, 1.35, 0, 1)
        cyl(stone, 0, 0.35, 1.35, 0.85, 0.7, 1, 8)
        lump(0xffdf7a, 0, 0.95, 1.35, 0.22, 0.3, 0.22, 0, 1)
        break
      }
      case 'obelisk': {
        box(0x3a4352, 0, 0.45, 0, 1.75, 0.9, 1.75)
        cyl(0x56647a, 0, 3.2, 0, 0.72, 4.8, 0.18, 4, 0, PI / 4)
        box(0x69f2ff, 0, 2.8, 0.46, 0.18, 2.1, 0.08)
        break
      }
      case 'lanternPost': {
        cyl(timber, 0, 2.2, 0, 0.22, 4.4, 0.75, 6)
        box(timber, 0.55, 3.9, 0, 1.35, 0.18, 0.18)
        lump(0x88ffd6, 1.1, 3.52, 0, 0.32, 0.42, 0.32, 0, 1)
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

function sailTileColor(u, v, base, accent, pattern) {
  if (pattern === 1) return v % 2 === 1 ? accent : base // Querstreifen
  if (pattern === 2) return u % 2 === 1 ? accent : base // Längsstreifen
  if (pattern === 3) return u === 3 || v === 3 ? accent : base // Kreuz
  if (pattern === 4) return Math.abs(v - Math.abs(u - 3) - 2) <= 0 ? accent : base // Sparren
  if (pattern === 5) return Math.abs(u - 3) + Math.abs(v - 3) <= 2 ? accent : base // Raute
  return base
}

export function privateBoat(o) {
  const size = boatPlans[o?.size] ? o.size : 0
  const stage = boatWearStage(o)
  const colorIdx = sailColors[o?.sailColor] ? o.sailColor : 0
  const accentIdx = sailColors[o?.sailAccent] ? o.sailAccent : 1
  const pattern = Number.isInteger(o?.sailPattern) ? o.sailPattern : 0
  const key = `pboat-${size}-${stage}-${colorIdx}-${accentIdx}-${pattern}`
  return cached(key, () => {
    const plan = boatPlans[size]
    const hullTone = [0x8b532f, 0x7a4e32, 0x674936, 0x513e31, 0x3c322c][stage]
    const ribTone = [0x59341d, 0x503320, 0x453124, 0x392a21, 0x2a221d][stage]
    const deckTone = [0xc99c67, 0xb68d5e, 0x9b7c58, 0x7c674f, 0x5d5144][stage]
    const trimTone = stage >= 3 ? 0x4a4540 : size === 2 ? gold : iron
    const steps = size === 0 ? 4 : size === 1 ? 6 : 8
    const stepLen = plan.length / (steps * 2 + 1)
    // Narrow beam across all three sizes so rivers and bridges remain navigable.
    const beamHalf = 0.68
    for (let i = -steps; i <= steps; i++) {
      const t = i / steps
      const width = beamHalf * (1 - 0.56 * t * t * (t > 0 ? 1.15 : 0.72))
      const z = i * stepLen
      box(hullTone, 0, 0.14, z, width * 2, 0.34, stepLen + 0.05)
      box(deckTone, 0, 0.32, z, Math.max(0.22, width * 1.82), 0.08, stepLen + 0.02)
      for (const side of [-1, 1]) {
        const yaw = -0.14 * t * side
        box(ribTone, width * side, 0.44, z, 0.12, 0.44, stepLen + 0.06, 0, yaw)
        box(deckTone, width * side, 0.67, z, 0.15, 0.09, stepLen + 0.04, 0, yaw)
      }
    }
    // Pointed prow & bowsprit on larger craft
    const bowZ = steps * stepLen + stepLen * 0.4
    cyl(ribTone, 0, 0.42, bowZ, 0.11, 0.62, 0.45, 6, 0.42)
    box(trimTone, 0, 0.68, bowZ + 0.08, 0.14, 0.14, 0.24)
    if (size >= 1) {
      cyl(hullTone, 0, 0.72, bowZ + 0.48, 0.048, 1.05, 0.65, 6, 1.24)
    }
    // Stern tiller & seats
    const sternZ = -steps * stepLen - 0.06
    box(ribTone, 0, 0.42, sternZ, 0.86, 0.46, 0.14)
    box(trimTone, 0, 0.66, sternZ + 0.25, 0.07, 0.07, 0.62, -0.16)
    const seatCount = size + 1
    for (let s = 0; s < seatCount; s++) {
      const sz = -plan.length * 0.24 + (s / Math.max(1, seatCount)) * plan.length * 0.48
      box(deckTone, 0, 0.46, sz, beamHalf * 1.65, 0.09, 0.34)
    }
    // Aft cabin & lantern on the largest vessel
    if (size === 2) {
      box(hullTone, 0, 0.78, sternZ + 0.72, 1.02, 0.56, 1.08)
      box(deckTone, 0, 1.08, sternZ + 0.72, 1.08, 0.09, 1.14)
      box(0xffc966, 0, 0.82, sternZ + 1.28, 0.28, 0.22, 0.06)
      box(trimTone, 0, 1.25, sternZ + 0.26, 0.16, 0.24, 0.16)
    }
    // Visible weathering patches / hull damage
    if (stage >= 2) {
      for (let w = 0; w < stage; w++) {
        const s = w % 2 ? 1 : -1
        box(0x2d241e, s * 0.62, 0.45, (w - 1) * 0.62, 0.16, 0.19, 0.44, 0, 0, s * 0.18)
      }
    }
    // Mast & custom patterned sail
    const mastH = size === 0 ? 3.2 : size === 1 ? 4.1 : 4.9
    const mastZ = size === 2 ? 0.45 : 0.2
    const broken = stage === 4
    cyl(ribTone, 0, (broken ? mastH * 0.52 : mastH) / 2 + 0.25, mastZ, 0.075, broken ? mastH * 0.52 : mastH)
    const baseHex = sailColors[colorIdx].color
    const accentHex = sailColors[accentIdx].color
    if (!broken) {
      const sailW = size === 0 ? 1.85 : size === 1 ? 2.25 : 2.65
      const sailH = size === 0 ? 1.95 : size === 1 ? 2.55 : 3.05
      const topY = mastH - 0.18
      box(hullTone, 0, topY + 0.06, mastZ, sailW + 0.28, 0.09, 0.09)
      const cols = 7,
        rows = 7
      const cw = sailW / cols,
        ch = sailH / rows
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1)
        const billow = sin(t * PI) * 0.34
        const tilt = -0.32 * cos(t * PI)
        for (let c = 0; c < cols; c++) {
          // Frayed gaps on worn sails
          if (stage === 2 && r === rows - 1 && (c === 1 || c === 5)) continue
          if (stage === 3 && ((r === rows - 1 && c % 2 === 0) || (r === 2 && c === 4))) continue
          const tile = sailTileColor(c, r, baseHex, accentHex, pattern)
          box(
            tile,
            (c - (cols - 1) / 2) * cw,
            topY - (r + 0.5) * ch,
            mastZ + 0.06 + billow,
            cw + 0.015,
            ch + 0.02,
            0.055,
            tilt,
          )
        }
      }
      // Pennant at masthead
      box(accentHex, 0.36, mastH + 0.16, mastZ, 0.68, 0.24, 0.04)
      // Fore-sail on size 2
      if (size === 2) {
        const foreZ = bowZ - 0.15
        cyl(ribTone, 0, 1.75, foreZ, 0.055, 3.1)
        box(hullTone, 0, 3.15, foreZ, 1.65, 0.07, 0.07)
        for (let r = 0; r < 5; r++) {
          const billow = sin((r / 4) * PI) * 0.22
          const tile = r === 2 && pattern > 0 ? accentHex : baseHex
          box(tile, 0, 3.0 - r * 0.36, foreZ + 0.05 + billow, 1.48 - r * 0.08, 0.37, 0.05)
        }
      }
    }
  })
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
export function streamBridgeModel(b) {
  const half = b.halfLen || 5.2
  const planks = Math.max(9, Math.round(half / 0.455))
  const span = planks * 2 * 0.455
  for (let i = -planks; i <= planks; i++) {
    const y = 0.038 + 0.13 * cos((i / planks) * 1.5)
    box(i % 2 ? oak : 0xbc7740, 0, y, i * 0.455, 3.7, 0.115, 0.435, i * 0.004)
    for (let j of [-1, 1]) {
      if ((i + planks) % 4 === 0) {
        cyl(timber, j * 1.8, 0.38, i * 0.455, 0.14, 1.42, 1, 7)
        cyl(cut, j * 1.8, 1.12, i * 0.455, 0.17, 0.1)
      }
    }
  }
  for (let j of [-1, 1]) box(timber, j * 1.8, 0.9, 0, 0.16, 0.143, span)
  const m = mesh()
  m.position.set(b.x, 0, b.z)
  m.rotation.y = b.a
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
    if (
      Math.abs(ground(x + 0.45, z) - ground(x - 0.45, z)) +
        Math.abs(ground(x, z + 0.45) - ground(x, z - 0.45)) >
      0.62
    )
      continue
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
  for (let i = 0; i < positions.length; i += 3)
    positions[i + 1] += ground(positions[i], positions[i + 2])
  let m = mesh()
  m.castShadow = false
  return m
}
function part(parent, x, y, z, key, draw) {
  const prev = inFigure
  inFigure = key !== 'sails'
  try {
    const g = cached(key, draw)
    if (key !== 'sails') g.material = figure
    parent.add(g)
    g.position.set(x, y, z)
    return g
  } finally {
    inFigure = prev
  }
}
// Costume and hair are keyed by resident, independent of the player's equipment.
const costumes = {
  farmer: [0x613925, 'brim', 0xe8b84e],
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
const sigilMaterial = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.88,
  depthWrite: false,
  blending: T.AdditiveBlending,
})
const tierColor = (tier, fallback) => (tier ? parseInt(qualities[tier].color.slice(1), 16) : fallback)
const fireMaterial = new T.MeshBasicMaterial({ vertexColors: true })
const heights = [1, 1.055, 0.83, 1.09]
export function eyeLevel(look) {
  return 2.19 * (heights[look?.race] ?? 1)
}
function transport(root, kind) {
  const carriage = new T.Group()
  root.add(carriage)
  if (kind === 'port') {
    const ship = fishingBoat()
    ship.position.set(0, 0.01, 1.4)
    ship.rotation.set(0, 0, 0)
    carriage.add(ship)
    part(carriage, 0, 0, 0, 'passenger-seat', () => {
      box(cut, 0, 0.67, 0, 1.86, 0.13, 0.51)
      crate(0.48, 0.33, 2.7, 0.61)
      barrel(-0.48, 2.75, 0.28)
    })
    return (t) => {
      carriage.position.y = 0.056 + 0.043 * sin(t * 2)
      carriage.rotation.z = 0.038 * sin(t * 1.7)
      return carriage.position.y - 0.28
    }
  }
  const bay = animal('dun', 'coach'),
    wheels = []
  carriage.add(bay)
  bay.position.set(0, 0, 3.32)
  part(carriage, 0, 0, 0, 'stagecoach', () => {
    box(timber, 0, 0.69, 0, 1.78, 0.26, 2.98)
    box(0x912421, 0, 1.02, 0, 1.76, 0.52, 2.73)
    box(oak, 0, 1.29, 0, 1.64, 0.15, 0.67)
    box(0x681525, 0, 1.64, -0.39, 1.6, 0.65, 0.23)
    for (const side of [-1, 1]) {
      beam(timber, side * 0.63, 0.75, 1, side * 0.6, 1.12, 3.82, 0.073)
      beam(cut, side * 0.51, 1.71, 0.56, side * 0.38, 1.88, 4, 0.031)
      box(0xad3027, side * 0.9, 1.23, 0, 0.135, 0.65, 2.83)
      for (const y of [0.96, 1.57]) box(gold, side * 0.9, y, 0, 0.16, 0.068, 2.92)
      for (const z of [-1.25, 1.25]) {
        cyl(oak, side * 0.8, 1.94, z, 0.071, 1.96)
        lump(gold, side * 0.8, 2.97, z, 0.105)
        lamp(side * 0.86, 1.67, z)
      }
      for (let i = 0; i < 4; i++) {
        const x = side * (0.78 - i * 0.216)
        box(
          i === 1 ? gold : 0x883428,
          x,
          2.94 + 0.18 * (1 - x * x),
          -0.85,
          0.24,
          0.135,
          1.13,
          0,
          0,
          -0.29 * x,
        )
      }
      crate(side * 0.46, 1.34, -1.02, 0.58)
    }
  })
  for (const x of [-1, 1])
    for (const z of [-0.97, 0.97]) {
      const wheel = part(carriage, x * 1.021, 0.635, z, 'coach-wheel', () => {
        for (let j = 0; j < 16; j++) {
          const a = (j * PI) / 8,
            b = a + PI / 8
          beam(iron, 0, 0.586 * sin(a), 0.586 * cos(a), 0, 0.586 * sin(b), 0.586 * cos(b), 0.077)
          if (j % 2) beam(cut, 0, 0, 0, 0, 0.586 * sin(a), 0.586 * cos(a), 0.043)
        }
        cyl(gold, 0, 0, 0, 0.124, 0.24, 1, 12, 0, 0, PI / 2)
      })
      wheels.push(wheel)
    }
  let spin = 0,
    last
  return (t, k, effort, phase) => {
    const dt = Math.max(0, Math.min(0.1, t - (last ?? t)))
    last = t
    bay.travel = root.travel
    bay.animate(t, k, 0, 0, 0, effort, phase)
    spin += dt * effort * 15
    wheels.forEach((w) => (w.rotation.x = spin))
    return 0.35 + 0.036 * effort * sin(phase * 2)
  }
}

export function hero(variant = 'hero', tint = 0, weapon = 'blade', persona = '', kit = {}) {
  const { mount, lit, armorTier, shieldTier, weaponTier, armorRune, weaponRune, shieldRune } = kit
  const aRune = armorRune && runes[armorRune]?.hex
  const wRune = weaponRune && runes[weaponRune]?.hex
  const sRune = shieldRune && runes[shieldRune]?.hex
  const pieces = {}
  const pieceTiers = {}
  let sigil, light
  for (const id of kit.accessories?.split(',') || []) {
    const v = gear[id]
    if (v) {
      pieces[v.place] = v.glow || tierColor(v.tier, 0x899eaa)
      pieceTiers[v.place] = v.tier || 0
    }
    if (v?.glow) light = v.glow
  }
  const tierTrim = (t) => (t >= 4 ? 0xffdf78 : t >= 3 ? gold : t >= 2 ? 0xd0e8ff : t >= 1 ? 0xd9a14a : iron)
  const tierGem = (t) => (t >= 4 ? 0xffdf78 : t === 3 ? 0xd07cff : t === 2 ? 0x4cc8ff : t === 1 ? 0x5ef08a : 0xcbd5dc)
  const rider = mount ? (kit.classicMount ? classicAnimal : animal)(mount, true) : null
  const edge = tierColor(weaponTier, 0xd6e6f4)
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)
  if (rider) root.add(rider)
  const vehicle = kit.vehicle ? transport(root, kit.vehicle) : null
  const boating = !!kit.boat && !vehicle
  const npc = variant === 'npc',
    accent = npc && !tint ? 0xa63727 : parseInt(paletteColors[tint].slice(1), 16)
  const look = kit.look,
    skin = skins[look?.skin] ?? 0xd88950
  const outfit = kit.outfit ?? 1
  const [hair, hat, fabric] = costumes[persona] || [npc ? 0x732f1d : (hairs[look?.hair] ?? 0x522611)]
  const dressKey = npc ? 'npc' : outfit + '-' + (look?.gender || 0)
  if (look) {
    const widths = [1, 0.94, 1.11, 1.13]
    const w = widths[look.race] * [1, 0.9, 0.95][look.gender]
    body.scale.set(w, heights[look.race], w)
  }
  const steel = variant === 'armor' ? 0x97aaa9 : 0x5c6567
  const leather = 0x412b20,
    edging = 0xbd9250,
    black = 0x272225
  const silk = new T.Color(accent).multiplyScalar(0.38).getHex()
  const key = [variant, persona, tint, dressKey, armorTier, skin].join('-')
  const feminine =
    look?.gender === 1 ||
    ['mira', 'nele', 'ida', 'tilda', 'lene', 'hanne', 'oda', 'pera', 'siva', 'vale'].includes(persona)

  const coat = npc
    ? fabric || 0x826953
    : variant === 'armor'
      ? tierColor(armorTier, 0x687889)
      : outfits[outfit].cloth
  const parts = [],
    knees = [],
    boots = []
  let hand, quiver
  const bow = !npc && weapon === 'archery'
  // Equipped armor takes visual priority over long robes so legs, boots, breastplate and tassets remain clearly visible.
  const robe = !mount && variant !== 'armor' && (npc ? ['king', 'wizard', 'wreath', 'kerchief'].includes(hat) : outfit >= 3)
  part(body, 0, 0, 0, key + 'torso' + robe, () => {
    form('neck', skin, [
      [1.81, 0.16, 0.13],
      [1.948, 0.107, 0.116],
      [2.109, 0.091, 0.092, 0.03],
      [2.16, 0.098, 0.1, 0.036],
    ])
    // Cloth follows shoulders, ribs, waist and pelvis. The belt pinches the
    // doublet. Keep the high collar below the jaw even when looking down.
    form(
      'jerkin' + feminine,
      coat,
      [
        [1.01, 0.26, 0.186],
        [1.188, 0.24, 0.167],
        [1.284, 0.205, 0.152],
        [1.33, 0.217, 0.177],
        [1.369, 0.231, 0.178],
        [1.398, 0.222, 0.17],
        [1.435, 0.235, 0.182],
        [1.529, 0.243, 0.189],
        [1.658, 0.277, feminine ? 0.218 : 0.202, 0.006],
        [1.753, 0.295, 0.206],
        [1.816, 0.323, 0.171],
        [1.864, 0.331, 0.143],
        [1.904, 0.245, 0.119],
        [1.953, 0.093, 0.086],
      ],
      0.026,
      32,
    )
    const length = robe ? 0.216 : 0.873
    const hem = robe ? 0.498 : 0.363
    form(
      'coat' + robe,
      coat,
      [
        [length, hem - 0.009, robe ? 0.409 : 0.279, -0.014],
        [length + 0.063, hem - 0.012, robe ? 0.404 : 0.281, -0.012],
        [1.067, 0.306, 0.223, -0.006],
        [1.175, 0.271, 0.196],
        [1.258, 0.224, 0.165],
      ],
      0.024,
      40,
    )
    for (const dy of [0, 0.03]) {
      const r = hem + 0.011 - dy * 0.18,
        d = (robe ? 0.436 : 0.309) - dy * 0.245
      form(
        'braid' + robe + dy,
        dy ? edging : leather,
        [
          [length + dy, r, d, -0.014],
          [length + dy + (dy ? 0.009 : 0.027), r - 0.003, d - 0.003, -0.014],
        ],
        0,
        40,
      )
    }
    form(
      'girdle',
      leather,
      [
        [1.198, 0.248, 0.197],
        [1.218, 0.242, 0.194],
        [1.293, 0.231, 0.181],
        [1.304, 0.228, 0.18],
      ],
      0.014,
    )
    for (const y of [1.209, 1.289])
      form(
        'piping' + y,
        0x89633e,
        [
          [y, 0.247, 0.196],
          [y + 0.008, 0.247, 0.196],
        ],
        0.014,
      )
    for (const s of [-1, 1]) {
      box(edging, s * 0.059, 1.249, 0.199, 0.012, 0.088, 0.018)
      box(edging, 0, 1.249 + 0.041 * s, 0.199, 0.117, 0.012, 0.02)
      oval(leather, s * 0.211, 1.167, 0.152, 0.074, 0.09, 0.047, 0, s * 0.65)
      oval(0x71442b, s * 0.211, 1.196, 0.159, 0.079, 0.049, 0.051, 0, s * 0.65)
      lump(edging, s * 0.227, 1.177, 0.202, 0.012)
    }
    beam(edging, 0, 1.245, 0.217, 0.068, 1.245, 0.208, 0.009)
    // Baldric curves around the chest instead of piercing the coat.
    for (let i = 0; i < 13; i++) {
      const point = (j) => {
        const t = j / 13
        return [-0.203 + 0.47 * t, 1.293 + 0.603 * t, 0.119 + 0.118 * sin(t * PI)]
      }
      beam(0x553321, ...point(i), ...point(i + 1), 0.061)
      if (i % 2 === 1) {
        const [x, y, z] = point(i)
        lump(edging, x, y, z + 0.031, 0.009)
      }
    }
    form(
      'hood',
      silk,
      [
        [1.715, 0.196, 0.25],
        [1.824, 0.301, 0.238],
        [1.86, 0.34, 0.211],
        [1.912, 0.309, 0.176],
        [1.963, 0.192, 0.168],
        [1.994, 0.131, 0.126],
      ],
      0.051,
      40,
    )
    form(
      'cowl',
      silk,
      [
        [1.852, 0.24, 0.229, 0.016],
        [1.89, 0.267, 0.232],
        [1.918, 0.237, 0.212],
        [1.928, 0.218, 0.2],
        [1.959, 0.239, 0.201],
        [1.986, 0.174, 0.167],
        [1.992, 0.123, 0.123],
      ],
      0.066,
      40,
    )
    cyl(edging, -0.182, 1.845, 0.205, 0.048, 0.03, 1, 16, PI / 2)
    oval(0x285454, -0.182, 1.847, 0.224, 0.031, 0.034, 0.019)
    // Sculpted 3D forged breastplate, metallic belt buckle & hip tassets for equipped torso armor (tier 0..4)
    if (variant === 'armor') {
      const at = armorTier || 0
      const aTrim = tierTrim(at),
        aGem = tierGem(at)
      const plateCol = tierColor(at, 0x899eaa)
      // Raised forged breastplate shell & metallic waist buckle
      box(plateCol, 0, 1.62, 0.165, 0.44 + at * 0.015, 0.42, 0.12)
      box(aTrim, 0, 1.255, 0.19, 0.14, 0.1, 0.06)
      for (const s of [-1, 1]) {
        // Armored hip tassets over the belt so armor silhouette stands out clearly from cloth outfits
        box(plateCol, s * 0.19, 1.07, 0.14, 0.16, 0.28, 0.06, -0.1, 0, s * 0.12)
        box(aTrim, s * 0.19, 0.94, 0.15, 0.17, 0.035, 0.065, -0.1, 0, s * 0.12)
        if (at >= 1) box(aTrim, s * 0.15, 1.66, 0.228, 0.055, 0.26, 0.04, 0, 0, s * 0.36)
        if (at >= 3) box(aTrim, s * 0.2, 1.5, 0.215, 0.045, 0.22, 0.04, 0, 0, -s * 0.25)
      }
      if (at >= 2) oval(aRune || aGem, 0, 1.67, 0.245, 0.055 + at * 0.008, 0.072 + at * 0.008, 0.028)
      if (at >= 4) {
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3
          box(0xffdf78, Math.cos(a) * 0.14, 1.67 + Math.sin(a) * 0.14, 0.24, 0.024, 0.075, 0.024, 0, 0, a + PI / 2)
        }
      }
    }
  })
  if (variant === 'armor' && armorRune) {
    const plate = runePlate(armorRune, 0.34, 0.13)
    if (plate) {
      plate.position.set(0, 1.54, 0.252)
      body.add(plate)
    }
  }
  if (pieces.gorget) {
    const gt = pieceTiers.gorget || 0
    part(body, 0, 1.88, 0, 'gorget' + pieces.gorget + 't' + gt, () => {
      form('gorget', pieces.gorget, [
        [-0.064, 0.23, 0.184],
        [0.036, 0.19, 0.152],
        [0.091, 0.139, 0.136],
        [0.127, 0.142, 0.137],
      ])
      form('rim', gt >= 1 ? tierTrim(gt) : edging, [
        [0.114, 0.145, 0.14],
        [0.13, 0.144, 0.139],
      ])
      if (gt >= 2) oval(tierGem(gt), 0, 0.04, 0.19, 0.038 + gt * 0.006, 0.046 + gt * 0.006, 0.02)
      if (gt >= 3)
        for (const s of [-1, 1]) box(tierTrim(gt), s * 0.16, 0.09, 0.12, 0.05, 0.09, 0.04, 0, -s * 0.5, s * 0.25)
    })
  }
  if (pieces.amulet) {
    const amt = pieceTiers.amulet || 0
    part(body, 0, 1.72, 0, 'amulet' + pieces.amulet + 't' + amt, () => {
      const chain = amt >= 1 ? tierTrim(amt) : gold
      // Drape clearly in front of both cloth robes and forged breastplates
      for (const j of [-1, 1]) {
        beam(chain, j * 0.17, 0.21, 0.16, j * 0.11, 0.09, 0.245, 0.016 + amt * 0.002)
        beam(chain, j * 0.11, 0.09, 0.245, 0, 0.01, 0.278, 0.016 + amt * 0.002)
      }
      oval(chain, 0, 0, 0.278, 0.065 + amt * 0.01, 0.084 + amt * 0.012, 0.024)
      oval(amt >= 1 ? tierGem(amt) : pieces.amulet, 0, 0, 0.302, 0.044 + amt * 0.008, 0.06 + amt * 0.009, 0.022)
      if (amt >= 3) {
        for (const s of [-1, 1]) oval(chain, s * 0.088, 0.045, 0.275, 0.03, 0.038, 0.018)
      }
    })
  }
  const ct = pieceTiers.cloak || 0
  const cloak = part(body, 0, 1.927, 0, key + 'cloak' + pieces.cloak + 't' + ct, () => {
    drape(pieces.cloak || silk, 0, 0.948)
    drape(pieces.cloak && ct >= 1 ? tierTrim(ct) : edging, 0.935 - ct * 0.006, 0.962)
    drape(pieces.cloak && ct >= 3 ? tierTrim(ct) : silk, 0.962, 1)
    if (pieces.cloak && ct >= 2) {
      for (const s of [-1, 1]) oval(tierTrim(ct), s * 0.21, -0.04, -0.18, 0.048, 0.048, 0.025)
    }
    if (pieces.cloak && ct >= 4) {
      for (const y of [-0.28, -0.58, -0.88])
        oval(0xffdf78, 0, y, -0.25 - Math.abs(y) * 0.14, 0.042, 0.042, 0.02)
    }
  })
  if (bow)
    quiver = part(body, 0.234, 1.53, -0.335, 'quiver', () => {
      cyl(0x7d3821, 0, 0, 0, 0.155, 0.86, 1, 8, 0, 0, -0.35)
      cyl(gold, 0.129, 0.35, 0, 0.17, 0.081, 1, 8, 0, 0, -0.35)
      for (let i = -1; i <= 1; i++) {
        beam(cut, 0.126, 0.343, i * 0.085, 0.264, 0.786 + i * 0.08, i * 0.094, 0.045)
        box(linen, 0.249, 0.741 + i * 0.08, i * 0.094, 0.118, 0.181, 0.036, 0, 0, -0.43)
      }
    })
  if (!npc) cloak.visible = outfit !== 0 || !!pieces.cloak
  const head = part(body, 0, 2.184, 0.039, variant + 'head' + persona + JSON.stringify(look), () => {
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
    shape('skull' + feminine, () => face(feminine), skin, 0, 0, 0, 1, 1, 1)
    for (const j of [-1, 1]) {
      const x = j * 0.124
      oval(skin, 0.297 * j, -0.049, -0.01, 0.044, 0.094, 0.056, -0.21, 0, -0.17 * j)
      oval(0xb7ac94, x, 0.007, 0.28, 0.058, 0.021, 0.022, 0, j * 0.366)
      oval(0x233433, x, 0.008, 0.301, 0.022, 0.021, 0.008, 0, j * 0.342)
      oval(0x2a1812, x, 0.01, 0.309, 0.012, 0.016, 0.006)
      lump(linen, x - 0.006, 0.015, 0.313, 0.004)
      sweep(
        'brow' + j,
        0x42281e,
        [
          [j * 0.057, 0.058, 0.322],
          [j * 0.106, 0.071, 0.32],
          [j * 0.165, 0.081, 0.303],
          [j * 0.217, 0.059, 0.257],
        ],
        0.013,
        0.003,
      )
      sweep(
        'lid' + j,
        0x43251c,
        [
          [j * 0.065, 0.012, 0.302],
          [j * 0.114, 0.028, 0.309],
          [j * 0.157, 0.022, 0.292],
          [j * 0.184, 0.014, 0.261],
        ],
        0.006,
        0.002,
      )
      oval(0x693729, 0.035 * j, -0.124, 0.358, 0.012, 0.006, 0.014)
    }
    oval(0x814636, 0, -0.2, 0.317, 0.082, 0.011, 0.013)
    oval(0xa56654, 0, -0.223, 0.313, 0.065, 0.014, 0.012)
    oval(0x502e26, 0, -0.211, 0.325, 0.077, 0.004, 0.006)
    // Hair grows along swept, tapered paths with individual highlights.
    oval(hair, 0, 0.252, -0.065, 0.339, 0.236, 0.412)
    oval(hair, 0, 0.141, -0.227, 0.319, 0.328, 0.231)
    for (const j of [-1, 1])
      oval(hair, j * 0.263, 0.171, -0.061, 0.098, 0.247, 0.251, 0.26, 0, j * 0.239)
    for (let i = -9; i <= 9; i++) {
      const a = i * 0.141
      const color = new T.Color(hair)
        .multiplyScalar(0.63 + 0.36 * cos(3.1 * i) + 0.21 * cos(1.7 * i))
        .getHex()
      sweep(
        'hairline',
        color,
        [
          [0.079, 0.369, -0.132],
          [0.076, 0.416, 0.065],
          [-0.016, 0.366, 0.217],
          [-0.122, 0.259, 0.297],
          [-0.191, 0.125, 0.318],
        ],
        0.071,
        0.002,
        0,
        0.029 * sin(i * 3.23),
        0.008,
        -0.064 + 0.116 * sin(i),
        a,
      )
    }
    for (const j of [-1, 1]) {
      const long = look?.cut === 2 || hat === 'king' || hat === 'wizard'
      for (let i = 0; i < 10; i++) {
        const a = i * 0.162
        const color = new T.Color(hair).multiplyScalar(0.41 + 0.6 * (i % 3) * 0.51).getHex()
        sweep(
          'tresses' + long + j,
          color,
          [
            [0, 0.315, 0],
            [0.077 * j, 0.136, 0.029],
            [0.081 * j, -0.075, 0.029],
            [0.097 * j, long ? -0.341 : -0.176, -0.081],
            [0.056 * j, long ? -0.81 : -0.25, -0.153],
          ],
          0.075,
          0.003,
          j * 0.255 * cos(a),
          0.04 * cos(i * 2),
          -0.269 * sin(a) + 0.082,
          0.27 * sin(i * 0.972),
          j * a,
          -j * (long ? 0.14 : 0.042),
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
  if (pieces.helm) {
    const ht = pieceTiers.helm || 0
    const hTrim = tierTrim(ht),
      hGem = tierGem(ht)
    part(head, 0, 0, -0.045, 'helm' + pieces.helm + 't' + ht, () => {
      form('helm', pieces.helm, [
        [0.116, 0.418, 0.48],
        [0.234, 0.425, 0.485],
        [0.374, 0.376, 0.423],
        [0.49, 0.247, 0.31],
        [0.558, 0.038, 0.071],
      ])
      form('brow', ht >= 1 ? hTrim : edging, [
        [0.087, 0.429, 0.484],
        [0.139, 0.436, 0.492],
      ])
      for (const j of [-1, 1]) {
        oval(pieces.helm, j * 0.34, -0.03, 0.185, 0.077, 0.219, 0.119, 0, -j * 0.39)
        if (ht === 2) {
          // Frostwacht-Helm: swept silver-sapphire side wings
          box(hTrim, j * 0.46, 0.34, 0.02, 0.07, 0.34, 0.22, -0.35, 0, -j * 0.42)
          box(hGem, j * 0.49, 0.42, -0.05, 0.04, 0.22, 0.1, -0.35, 0, -j * 0.42)
        } else if (ht === 3) {
          // Aschenvisier: dramatic curved dark-gold horns
          cyl(hTrim, j * 0.42, 0.48, 0.1, 0.07, 0.42, 0.12, 8, -0.25, 0, -j * 0.62)
        }
      }
      if (ht >= 1) {
        // Central crest ridge
        box(hTrim, 0, 0.56, 0.06, 0.08, 0.16, 0.48)
      }
      if (ht >= 4) {
        // Kronenhelm: 5 radiant golden sovereign crown spires
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.48
          cyl(0xffdf78, Math.sin(a) * 0.36, 0.54 + (i === 0 ? 0.08 : 0), Math.cos(a) * 0.36, 0.065, i === 0 ? 0.36 : 0.26, 0, 6)
        }
      }
      oval(ht >= 1 ? hTrim : gold, 0, 0.158, 0.441, 0.068 + ht * 0.01, 0.105 + ht * 0.012, 0.024)
      oval(ht >= 1 ? hGem : pieces.helm, 0, 0.16, 0.46, 0.042 + ht * 0.008, 0.062 + ht * 0.01, 0.018)
    })
  }
  head.scale.set(0.485, 0.531, 0.545)
  const fingers = []
  for (const j of [-1, 1]) {
    const lt = pieceTiers.legs || 0
    const thigh = part(body, j * 0.127, 1.16, 0, 'thigh' + pieces.legs + 't' + lt, () => {
      form(
        'thigh',
        pieces.legs || 0x373437,
        [
          [-0.622, 0.069, 0.069, 0.03],
          [-0.532, 0.096, 0.107, 0.041],
          [-0.47, 0.098, 0.101, 0.027],
          [-0.35, 0.108, 0.122, 0.021],
          [-0.172, 0.119, 0.149],
          [0.054, 0.129, 0.156],
          [0.123, 0.042, 0.063],
        ],
        0.044,
      )
      if (pieces.legs && lt >= 1) {
        cyl(tierTrim(lt), 0, -0.26, 0.01, 0.125, 0.045, 1, 12)
        if (lt >= 2) oval(tierTrim(lt), 0, -0.5, 0.095, 0.078, 0.09, 0.05)
        if (lt >= 3) oval(tierGem(lt), 0, -0.5, 0.125, 0.038, 0.048, 0.022)
      }
    })
    parts.push(thigh)
    const bt = pieceTiers.boots || 0
    knees.push(
      part(thigh, 0, -0.551, 0.032, 'knee' + pieces.boots + 't' + bt, () => {
        form(
          'calf',
          pieces.boots || leather,
          [
            [-0.526, 0.084, 0.093],
            [-0.471, 0.076, 0.085],
            [-0.413, 0.068, 0.075],
            [-0.324, 0.071, 0.094, -0.018],
            [-0.228, 0.091, 0.117, -0.026],
            [-0.165, 0.098, 0.122, -0.031],
            [-0.077, 0.089, 0.093],
            [-0.038, 0.084, 0.086],
          ],
          0.045,
        )
        form(
          'cuff',
          pieces.boots && bt >= 1 ? tierTrim(bt) : 0x68422b,
          [
            [-0.157, 0.112, 0.129, -0.018],
            [-0.129, 0.105, 0.127, -0.02],
            [-0.081, 0.105, 0.121, -0.013],
            [-0.069, 0.107, 0.118, -0.012],
          ],
          0.055,
        )
        for (const h of [-0.426, -0.388]) cyl(pieces.boots && bt >= 2 ? tierTrim(bt) : 0x855536, 0, h, -0.009, 0.092, 0.022, 1, 16)
        if (pieces.boots && bt >= 3) box(tierGem(bt), 0, -0.26, 0.09, 0.05, 0.18, 0.035)
      }),
    )
    boots.push(
      part(knees.at(-1), 0, -0.48, 0, 'boot' + pieces.boots + 't' + bt, () => {
        form(
          'shoe',
          pieces.boots || 0x3e291e,
          [
            [-0.11, 0.097, 0.192, 0.08],
            [-0.06, 0.1, 0.195, 0.078],
            [-0.025, 0.094, 0.16, 0.058],
            [-0.001, 0.088, 0.104, 0.005],
            [0.036, 0.074, 0.078],
          ],
          0.028,
        )
        form(
          'sole',
          black,
          [
            [-0.134, 0.089, 0.181, 0.078],
            [-0.11, 0.102, 0.194, 0.08],
            [-0.089, 0.1, 0.196, 0.079],
          ],
          0,
        )
        if (pieces.boots && bt >= 4) {
          box(0xffdf78, j * 0.11, -0.01, -0.03, 0.025, 0.12, 0.14, 0.35, 0, j * 0.25)
        }
      }),
    )
    const sht = pieceTiers.shoulders || 0
    const upper = part(body, j * 0.307, 1.834, 0, key + 'upper' + j + pieces.shoulders + 't' + sht, () => {
      form(
        'bicep',
        coat,
        [
          [-0.453, 0.079, 0.076],
          [-0.389, 0.086, 0.099],
          [-0.29, 0.082, 0.098],
          [-0.16, 0.106, 0.129],
          [-0.084, 0.111, 0.134],
          [0.03, 0.102, 0.105],
          [0.087, 0.012, 0.012],
        ],
        0.061,
      )
      const pauldron = pieces.shoulders || (variant === 'armor' ? steel : 0x50372b)
      const sTrim = pieces.shoulders && sht >= 1 ? tierTrim(sht) : edging
      for (let k = 0; k < 3; k++) {
        const y = k * 0.064 - 0.128,
          r = 0.117 + k * 0.013 + (pieces.shoulders ? sht * 0.008 : 0)
        form(
          'shoulder' + k,
          pauldron,
          [
            [y, r, 0.163],
            [y + 0.032, r + 0.003, 0.163],
            [y + 0.066, r * 0.884, 0.13],
            [y + 0.101, r * 0.621, 0.098],
            [y + 0.116, 0.011, 0.014],
          ],
          0.016,
        )
        form('seam' + k, sTrim, [
          [y, r + 0.003, 0.168],
          [y + 0.009, r + 0.004, 0.167],
        ])
      }
      if (pieces.shoulders && sht >= 2) {
        // Flared cliff plates / ridges
        box(sTrim, j * 0.12, 0.04, 0, 0.16, 0.055, 0.28, 0, 0, j * 0.42)
      }
      if (pieces.shoulders && sht === 3) {
        // Sturmschultern: twin upward spikes + glowing amethyst gem
        cyl(sTrim, j * 0.15, 0.18, 0.06, 0.042, 0.24, 0, 6, 0.2, 0, -j * 0.45)
        cyl(sTrim, j * 0.15, 0.18, -0.06, 0.042, 0.22, 0, 6, -0.2, 0, -j * 0.45)
        oval(tierGem(sht), j * 0.14, 0.01, 0, 0.042, 0.055, 0.055)
      }
      if (pieces.shoulders && sht >= 4) {
        // Adlerflügel: swept golden eagle-wing pauldrons
        box(0xffdf78, j * 0.2, 0.16, -0.04, 0.28, 0.06, 0.22, -0.25, 0, j * 0.65)
        box(0xffdf78, j * 0.24, 0.26, -0.1, 0.24, 0.05, 0.16, -0.35, 0, j * 0.85)
        oval(0xffdf78, j * 0.15, 0.02, 0, 0.052, 0.065, 0.065)
      }
    })
    parts.push(upper)
    const brt = pieceTiers.bracers || 0
    const forearm = part(upper, 0, -0.401, 0, key + 'wrist' + j + pieces.bracers + 't' + brt, () => {
      form(
        'sleeve',
        coat,
        [
          [-0.33, 0.063, 0.068, 0.062],
          [-0.182, 0.077, 0.086, 0.035],
          [-0.076, 0.092, 0.097, 0.021],
          [0.003, 0.084, 0.086, 0.006],
          [0.057, 0.029, 0.045],
        ],
        0.042,
      )
      form(
        'bracer',
        pieces.bracers || leather,
        [
          [-0.327, 0.071, 0.083, 0.061],
          [-0.243, 0.078, 0.088, 0.05],
          [-0.157, 0.093, 0.099, 0.031],
          [-0.103, 0.091, 0.096, 0.024],
        ],
        0.025,
      )
      for (const y of [-0.301, -0.161])
        cyl(pieces.bracers && brt >= 1 ? tierTrim(brt) : 0x997047, 0, y, -0.211 * y, y < -0.2 ? 0.085 : 0.099, 0.023, 1.023, 16, -0.21)
      if (pieces.bracers && brt >= 2) oval(tierGem(brt), j * 0.08, -0.23, 0.04, 0.032, 0.052, 0.032)
      if (pieces.bracers && brt >= 4) box(0xffdf78, j * 0.095, -0.22, 0.02, 0.028, 0.19, 0.055)
      oval(skin, 0, -0.39, 0.071, 0.058, 0.094, 0.067, -0.13)
      oval(skin, -j * 0.055, -0.381, 0.111, 0.031, 0.058, 0.024, -0.42)
    })
    fingers.push(
      part(forearm, -j * 0.027, -0.415, 0.065, key + 'fingers' + j, () => {
        for (let k = 0; k < 4; k++)
          oval(
            skin,
            -j * 0.01,
            -0.035 + (k === 0 ? 0.016 : 0),
            -0.05 + k * 0.034,
            0.026,
            0.067,
            0.021,
            -0.163,
            0,
            -j * 0.14,
          )
      }),
    )
    if (j > 0 && light) {
      sigil = part(forearm, 0, -0.33, 0.06, 'sigil' + light, () => {
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3
          oval(light, cos(a) * 0.143, 0, sin(a) * 0.143, 0.018, 0.036, 0.018)
        }
      })
      // One shared luminous material, no point lights per player.
      sigil.material = sigilMaterial
    }
    if (j > 0 && pieces.ring) {
      const rt = pieceTiers.ring || 0
      part(forearm, -0.036, -0.435, 0.068, 'ring' + pieces.ring + 't' + rt, () => {
        cyl(rt >= 1 ? tierTrim(rt) : 0xb56d3b, 0, 0, 0, 0.048, 0.028, 1, 12)
        oval(rt >= 1 ? tierGem(rt) : pieces.ring, 0.036, 0, 0.032, 0.022 + rt * 0.004, 0.028 + rt * 0.004, 0.028 + rt * 0.004)
      })
    }
    if (!npc && j < 0 && weapon !== 'wrestle' && weapon !== 'gather') {
      const wt = weaponTier || 0
      const wTrim = wt >= 4 ? 0xffdf78 : wt >= 3 ? gold : wt >= 2 ? 0xd0e8ff : wt >= 1 ? 0xd9a14a : iron
      const wGem = wt >= 4 ? 0xffdf78 : wt === 3 ? 0xd07cff : wt === 2 ? 0x4cc8ff : wt === 1 ? 0x5ef08a : 0xcbd5dc
      hand = part(
        forearm,
        0,
        0.29,
        -0.012,
        'hand-' + weapon + wt + (weaponRune || ''),
        () => {
        if (bow) {
          // Tier 0: rustic plain wood -> 1: brass-tipped yew recurve -> 2: sapphire hunter bow -> 3: violet-gold winged starbow -> 4: solar golden sovereign bow
          const woodCol = wt >= 4 ? 0xf2c96b : wt >= 3 ? 0x4c2966 : wt >= 2 ? 0x26547c : wt >= 1 ? 0x8f4e22 : 0x6b4226
          cyl(timber, 0, -0.68, 0.083, 0.061, 0.41, 1, 8)
          for (const s of [-1, 1]) {
            if (wt >= 1) cyl(wRune || wTrim, 0, -0.68 + s * 0.19, 0.083, 0.084, 0.09)
            const reach = 0.94 + wt * 0.05
            const curveOut = wt === 0 ? 0.04 : 0.07 + wt * 0.02
            sweep(
              'bow' + wt + '_' + s,
              woodCol,
              [
                [0, s * 0.175, 0.083],
                [0, s * 0.41 * reach, curveOut],
                [0, s * 0.65 * reach, -0.091],
                [0, s * 0.89 * reach, -0.319],
                [0, s * 1.03 * reach, wt >= 2 ? -0.25 : -0.32],
              ],
              0.048 + wt * 0.004,
              0.022,
              0,
              -0.68,
              0,
            )
            if (wt >= 2) {
              box(wTrim, 0, -0.68 + s * 0.56 * reach, -0.01, 0.07, 0.18, 0.09)
              lump(wRune || wGem, 0, -0.68 + s * 0.56 * reach, 0.04, 0.055)
            }
            if (wt >= 3) {
              box(wTrim, 0, -0.68 + s * 0.96 * reach, -0.26, 0.05, 0.24, 0.12, s * 0.4)
              lump(wRune || wGem, 0, -0.68 + s * 0.96 * reach, -0.2, 0.068)
            }
            if (wt >= 4) box(0xffdf78, 0, -0.68 + s * 0.36, 0.12, 0.042, 0.3, 0.042)
            if (wRune) {
              box(wRune, 0, -0.68 + s * 0.48, 0.02, 0.068, 0.16, 0.068)
              lump(wRune, 0, -0.68 + s * 0.78, -0.21, 0.052)
            }
            oval(wt >= 1 ? wTrim : timber, 0, -0.68 + s * 0.98 * reach, wt >= 2 ? -0.27 : -0.326, 0.04 + wt * 0.006, 0.075 + wt * 0.01, 0.04)
          }
          cyl(wt >= 4 ? 0xffdf78 : wt >= 2 ? wGem : linen, 0, -0.68, -0.316, wt >= 2 ? 0.013 : 0.008, 1.98 * (0.94 + wt * 0.05), 1, 6)
          return
        }
        if (weapon === 'rod') {
          beam(timber, 0, -0.69, -0.32, 0, -0.69, 0.55, 0.073)
          sweep(
            'trout-rod',
            0x9f6032,
            [
              [0, 0, 0.53],
              [0, 0.03, 1.21],
              [0, 0.014, 1.95],
              [0, -0.06, 2.52],
              [0, -0.16, 2.97],
            ],
            0.038,
            0.009,
            0,
            -0.69,
            0,
          )
          for (const z of [0.16, 0.49, 1.22, 1.91]) cyl(gold, 0, -0.69, z, 0.044, 0.036, 1, 8, PI / 2)
          oval(iron, -0.052, -0.79, 0.16, 0.057, 0.118, 0.118)
          oval(gold, -0.111, -0.79, 0.16, 0.016, 0.064, 0.064)
          return
        }
        if (weapon === 'pick') {
          beam(timber, 0, -0.69, -0.21, 0, -0.69, 1.21, 0.097)
          for (const s of [-1, 1])
            sweep(
              'pick' + s,
              iron,
              [
                [0, 0, 1.12],
                [s * 0.17, 0, 1.1],
                [s * 0.34, 0, 1.035],
                [s * 0.48, 0, 0.92],
              ],
              0.085,
              0.009,
              0,
              -0.69,
              0,
            )
          cyl(gold, 0, -0.69, 1.01, 0.067, 0.067, 1, 9, PI / 2)
          return
        }
        if (weapon === 'axe') {
          // Tier 0: small single iron axe | 1: bearded brass+emerald axe with spike | 2: wide sapphire double-bit battleaxe | 3: massive horned amethyst thunder-axe | 4: radiant golden sovereign double-axe
          const haft = wt >= 4 ? 0x6b471b : wt >= 3 ? 0x352248 : wt >= 2 ? 0x26415c : timber
          beam(haft, 0, -0.69, -0.22, 0, -0.69, 1.24 + wt * 0.06, 0.092)
          for (const z of wt >= 2 ? [0.22, 0.58, 0.91, 1.22] : [0.38, 0.95])
            cyl(wRune || wTrim, 0, -0.69, z, 0.068, 0.048, 1, 9, PI / 2)
          beam(wt >= 2 ? wTrim : iron, wt >= 2 ? -0.32 : -0.14, -0.69, 1.08, wt >= 2 ? 0.32 : 0.24, -0.69, 1.08, 0.17)
          const blades = wt >= 2 ? [1, -1] : [1]
          for (const s of blades) {
            oval(edge, s * (0.24 + wt * 0.03), -0.69, 1.06, 0.19 + wt * 0.03, 0.056, 0.25 + wt * 0.055)
            oval(wt >= 4 ? 0xffdf78 : wt >= 2 ? wGem : iron, s * (0.2 + wt * 0.015), -0.69, 1.08, 0.15 + wt * 0.015, 0.068, 0.17 + wt * 0.035)
          }
          if (wt >= 1) cyl(wTrim, 0, -0.69, 1.42 + wt * 0.06, 0.075, 0.28 + wt * 0.04, 0, 6, PI / 2)
          if (wt >= 1) lump(wRune || wGem, 0, -0.61, 1.08, 0.075 + wt * 0.015)
          if (wRune) {
            for (const s of [-1, 1]) {
              box(wRune, 0.25, -0.69 + s * 0.04, 1.07, 0.14, 0.02, 0.04, 0, 0.5)
              box(wRune, 0.25, -0.69 + s * 0.04, 1.07, 0.04, 0.02, 0.16)
            }
          }
          return
        }
        if (weapon === 'crossbow') {
          const stock = wt >= 4 ? 0x6b471b : wt >= 3 ? 0x352246 : wt >= 2 ? 0x264866 : timber
          beam(stock, 0, -0.69, -0.35, 0, -0.69, 1.04 + wt * 0.06, 0.145)
          beam(wt >= 2 ? wTrim : iron, 0, -0.61, -0.1, 0, -0.61, 1.12 + wt * 0.06, 0.078)
          for (const s of [-1, 1]) {
            sweep(
              'lath' + wt + '_' + s,
              wt >= 2 ? edge : iron,
              [
                [0, 0, 0.89],
                [s * (0.28 + wt * 0.03), 0, 0.84],
                [s * (0.54 + wt * 0.05), 0, 0.7],
                [s * (0.68 + wt * 0.06), 0, 0.47],
              ],
              0.048 + wt * 0.005,
              0.02,
              0,
              -0.69,
              0,
            )
            if (wt >= 2) box(wTrim, s * 0.34, -0.66, 0.86, 0.22, 0.07, 0.1, 0, -s * 0.35)
            if (wt >= 3)
              sweep(
                'lathTop' + wt + '_' + s,
                wTrim,
                [
                  [0, 0.11, 0.86],
                  [s * 0.3, 0.11, 0.8],
                  [s * 0.56, 0.11, 0.6],
                ],
                0.032,
                0.015,
                0,
                -0.69,
                0,
              )
            if (wRune) box(wRune, s * 0.36, -0.66, 0.79, 0.18, 0.038, 0.044, 0, -s * 0.42)
            beam(wt >= 4 ? 0xffdf78 : wt >= 2 ? wGem : linen, s * (0.68 + wt * 0.06), -0.69, 0.47, 0, -0.55, -0.03, 0.016)
          }
          beam(wRune || wGem, 0, -0.55, -0.03, 0, -0.55, 1.26 + wt * 0.06, 0.03)
          if (wt >= 1) lump(wRune || wGem, 0, -0.55, 1.15 + wt * 0.05, 0.065)
          return
        }
        if (weapon === 'magic') {
          // 5 completely distinct silhouettes so Eschenstab / Runenstab / Sternenast / Stab der Gezeiten / Erstes Licht look unmistakably different!
          const staffWood =
            wt >= 4 ? 0x7c5319 : wt >= 3 ? 0x321f4d : wt >= 2 ? 0x244663 : wt >= 1 ? 0x4b2f1c : 0x7d5533
          const gemCol = wRune || wGem
          beam(staffWood, 0, -0.69, -0.34, 0, -0.69, 0.96 + wt * 0.05, 0.074 + wt * 0.004)
          if (wt === 0) {
            // Tier 0 (Eschenstab): rustic forked ash branch, no metal ornaments, small pale river pebble
            beam(staffWood, 0, -0.69, 0.88, -0.15, -0.69, 1.26, 0.04)
            beam(staffWood, 0, -0.69, 0.92, 0.12, -0.69, 1.2, 0.036)
            lump(wRune || 0xd6e6ec, 0, -0.69, 1.1, 0.065, 0.065, 0.095)
          } else if (wt === 1) {
            // Tier 1 (Runenstab): carved dark oak + wide bronze T-crossbar + tall glowing EMERALD crystal obelisk
            for (const z of [-0.25, 0.35, 0.88]) cyl(wTrim, 0, -0.69, z, 0.074, 0.055, 1, 9, PI / 2)
            box(wTrim, 0, -0.69, 0.98, 0.42, 0.085, 0.09)
            for (const s of [-1, 1]) lump(wTrim, s * 0.22, -0.69, 0.98, 0.068)
            cyl(gemCol, 0, -0.69, 1.24, 0.11, 0.42, 0, 6, PI / 2)
            cyl(gemCol, 0, -0.69, 1.03, 0.11, 0.16, 0.4, 6, -PI / 2)
          } else if (wt === 2) {
            // Tier 2 (Sternenast): silver-blue staff + WIDE OPEN CRESCENT HORNS + floating SAPPHIRE 4-point star + glowing horn tips
            for (const z of [-0.28, 0.15, 0.56, 0.96]) cyl(wTrim, 0, -0.69, z, 0.076, 0.05, 1, 10, PI / 2)
            for (const s of [-1, 1]) {
              sweep(
                'starHorn' + s,
                wTrim,
                [
                  [0, 0, 0.94],
                  [s * 0.22, 0, 1.08],
                  [s * 0.36, 0, 1.32],
                  [s * 0.24, 0, 1.56],
                ],
                0.046,
                0.02,
                0,
                -0.69,
                0,
              )
              lump(gemCol, s * 0.25, -0.69, 1.56, 0.062)
            }
            box(gemCol, 0, -0.69, 1.32, 0.34, 0.07, 0.07, 0, 0, 0)
            box(gemCol, 0, -0.69, 1.32, 0.07, 0.07, 0.34, 0, 0, 0)
            lump(gemCol, 0, -0.69, 1.32, 0.13, 0.13, 0.13)
          } else if (wt === 3) {
            // Tier 3 (Stab der Gezeiten): regal gold-indigo TRIDENT CROWN + outer ring halo + huge glowing AMETHYST orb
            for (const z of [-0.3, 0.05, 0.4, 0.74, 1.02]) cyl(gold, 0, -0.69, z, 0.08, 0.055, 1, 10, PI / 2)
            box(gold, 0, -0.69, 1.06, 0.56, 0.085, 0.09)
            for (const s of [-1, 1]) {
              beam(gold, s * 0.27, -0.69, 1.06, s * 0.32, -0.69, 1.56, 0.045)
              cyl(gemCol, s * 0.32, -0.69, 1.62, 0.065, 0.2, 0, 6, PI / 2)
            }
            cyl(gold, 0, -0.69, 1.36, 0.28, 0.045, 1, 16, PI / 2)
            lump(gemCol, 0, -0.69, 1.36, 0.17, 0.17, 0.2)
          } else {
            // Tier 4 (Erstes Licht — Legendär): tall radiant SUN-GOLD sovereign staff with 8-ray sunburst crown + blazing solar core
            for (const z of [-0.32, 0, 0.32, 0.64, 0.96, 1.1]) cyl(0xffdf78, 0, -0.69, z, 0.084, 0.056, 1, 12, PI / 2)
            cyl(0xffdf78, 0, -0.69, 1.38, 0.32, 0.055, 1, 16, PI / 2)
            for (let i = 0; i < 8; i++) {
              const a = (i * PI) / 4
              box(0xffdf78, Math.cos(a) * 0.36, -0.69 + Math.sin(a) * 0.36, 1.38, 0.05, 0.22, 0.05, 0, 0, a + PI / 2)
            }
            lump(gemCol, 0, -0.69, 1.38, 0.18, 0.18, 0.22)
          }
          if (wRune) {
            for (const s of [-1, 1]) box(wRune, s * 0.16, -0.69, 1.24, 0.036, 0.036, 0.2)
          }
          return
        }
        if (weapon === 'mace') {
          beam(wt >= 3 ? 0x352248 : timber, 0, -0.69, -0.14, 0, -0.69, 1.14 + wt * 0.06, 0.106)
          if (wt >= 1) cyl(wTrim, 0, -0.69, 0.72, 0.09, 0.08, 1, 8, PI / 2)
          lump(wt >= 4 ? 0xffdf78 : iron, 0, -0.69, 1.1 + wt * 0.04, 0.22 + wt * 0.03, 0.22 + wt * 0.03, 0.24 + wt * 0.03)
          const flanges = wt >= 3 ? 8 : wt >= 2 ? 6 : 4
          for (let i = 0; i < flanges; i++)
            box(wt >= 2 ? wGem : edge, 0, -0.69, 1.1 + wt * 0.04, 0.48 + wt * 0.08, 0.055, 0.2 + wt * 0.03, 0, 0, (i * PI) / flanges)
          if (wt >= 1) cyl(wTrim, 0, -0.69, 1.42 + wt * 0.06, 0.08, 0.28 + wt * 0.04, 0, 6, PI / 2)
          if (wt >= 3) lump(wRune || wGem, 0, -0.69, 1.18 + wt * 0.04, 0.14, 0.14, 0.14)
          if (wRune) {
            cyl(wRune, 0, -0.69, 0.72, 0.08, 0.06, 1, 8, PI / 2)
            for (let i = 0; i < 4; i++) box(wRune, 0, -0.69, 1.1 + wt * 0.04, 0.64, 0.025, 0.1, 0, 0, (i * PI) / 4)
          }
          return
        }
        if (weapon === 'fencing') {
          beam(timber, 0, -0.69, -0.078, 0, -0.69, 0.374, 0.076)
          lump(wTrim, 0, -0.69, 0.348, 0.18 + wt * 0.04, 0.16 + wt * 0.04, 0.1 + wt * 0.02)
          if (wt >= 2) box(wTrim, 0, -0.69, 0.36, 0.56 + wt * 0.06, 0.06, 0.07)
          if (wt >= 1) lump(wRune || wGem, 0, -0.69, 0.42, 0.07 + wt * 0.014, 0.07 + wt * 0.014, 0.07 + wt * 0.014)
          cyl(edge, 0, -0.69, 1.04 + wt * 0.04, 0.06, 1.44 + wt * 0.1, 0.09, 6, PI / 2)
          if (wt >= 2) box(wRune || wGem, 0, -0.64, 1.02, 0.03, 0.03, 1.0 + wt * 0.08)
          if (wRune) {
            lump(wRune, 0, -0.69, 0.42, 0.075, 0.075, 0.075)
            box(wRune, 0, -0.65, 0.9, 0.028, 0.028, 0.85)
          }
          return
        }
        // Sword (blade): tier 0 slim plain steel -> 1 emerald brass broadsword -> 2 sapphire winged falcon blade -> 3 wide twin-hooked moonsteel greatsword -> 4 blazing golden Lichtbrecher
        box(timber, 0, -0.684, 0.22, 0.085, 0.085, 0.68)
        box(wTrim, 0, -0.69, 0.448, 0.42 + wt * 0.1, 0.095 + wt * 0.015, 0.09 + wt * 0.01)
        if (wt >= 2) {
          for (const s of [-1, 1]) box(wTrim, s * (0.29 + wt * 0.04), -0.69, 0.56, 0.18, 0.085, 0.08, 0, -s * 0.52)
        }
        if (wt >= 3) {
          for (const s of [-1, 1]) box(wTrim, s * 0.16, -0.69, 0.8, 0.14, 0.075, 0.07, 0, s * 0.4)
        }
        const bladeLen = 0.92 + wt * 0.1
        box(edge, 0, -0.69, 0.46 + bladeLen * 0.5, 0.14 + wt * 0.022, 0.068, bladeLen)
        box(wRune || (wt >= 1 ? wGem : 0x86abca), 0, -0.652, 0.46 + bladeLen * 0.5, 0.06, 0.032, bladeLen - 0.04)
        if (wt >= 1) lump(wRune || wGem, 0, -0.69, 0.45, 0.075 + wt * 0.012, 0.075 + wt * 0.012, 0.075 + wt * 0.012)
        if (wRune) {
          box(wRune, 0, -0.728, 0.46 + bladeLen * 0.5, 0.06, 0.032, bladeLen - 0.04)
          for (const z of [0.66, 0.94, 1.22])
            box(wRune, 0, -0.69, z, 0.12, 0.082, 0.04, 0, 0.55)
        }
        cyl(wt >= 4 ? 0xffdf78 : 0xe4f6ff, 0, -0.69, 0.48 + bladeLen + 0.09, 0.092 + wt * 0.012, 0.22 + wt * 0.03, 0, 4, PI / 2)
        lump(wTrim, 0, -0.696, -0.123, 0.096 + wt * 0.015)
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
  let shield
  if (shieldTier !== undefined && !bow && weapon !== 'crossbow') {
    const st = shieldTier || 0
    const sTrim = st >= 4 ? 0xffdf78 : st >= 3 ? gold : st >= 2 ? 0xc8def0 : st >= 1 ? 0xd9a14a : iron
    shield = part(parts[3], 0.168, -0.454, 0.131, 'buckler' + st + (shieldRune || ''), () => {
      const r = 0.4 + st * 0.028
      cyl(sTrim, 0, 0, 0, r, 0.095, 1, st >= 3 ? 16 : 12, 0, 0, PI / 2)
      cyl(tierColor(st, 0x673318), 0.053, 0, 0, r - 0.055, 0.064, 1, st >= 3 ? 16 : 12, 0, 0, PI / 2)
      lump(sRune || (st >= 4 ? 0xffdf78 : sTrim), 0.121, 0, 0, 0.082 + st * 0.008, 0.135 + st * 0.01, 0.135 + st * 0.01)
      if (st >= 2) {
        box(sTrim, 0.085, 0, 0, 0.022, r * 1.45, 0.055)
        box(sTrim, 0.085, 0, 0, 0.022, 0.055, r * 1.45)
      }
      if (st >= 3) {
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          lump(st >= 4 ? 0xffdf78 : 0xd7a1ff, 0.09, Math.cos(a) * (r - 0.07), Math.sin(a) * (r - 0.07), 0.032)
        }
      }
      if (sRune) {
        box(sRune, 0.095, 0, 0, 0.025, 0.56, 0.06)
        box(sRune, 0.095, 0, 0, 0.025, 0.06, 0.56)
      }
    })
  }
  if (hand && weaponRune) {
    const plate = runePlate(weaponRune, bow ? 0.32 : 0.42, 0.14)
    if (plate) {
      if (bow) {
        plate.position.set(0.05, -0.35, 0.04)
        plate.rotation.set(0, PI / 2, PI / 2)
      } else {
        plate.position.set(0, -0.635, weapon === 'axe' ? 1.06 : weapon === 'magic' ? 0.72 : 0.96)
        plate.rotation.set(-PI / 2, 0, PI / 2)
      }
      hand.add(plate)
    }
  }
  if (shield && shieldRune) {
    const plate = runePlate(shieldRune, 0.46, 0.18)
    if (plate) {
      plate.position.set(0.115, 0, 0)
      plate.rotation.set(0, PI / 2, 0)
      shield.add(plate)
    }
  }
  const maxWearTier = Math.max(
    armorTier || 0,
    shieldTier || 0,
    ...Object.values(pieceTiers),
    light ? 5 : 0,
  )
  let weaponWisp, bodyWisp
  if (hand && (weaponTier || 0) >= 4) {
    weaponWisp = dancingWisp((weaponTier || 0) >= 5 ? 0xff8fa8 : 0xffe478)
    hand.add(weaponWisp)
  }
  if (!npc && maxWearTier >= 4) {
    bodyWisp = dancingWisp(maxWearTier >= 5 ? 0xff8fa8 : 0xffe478)
    body.add(bodyWisp)
  }
  if (hand || weapon === 'wrestle' || weapon === 'gather') {
    const tip = bow
      ? new T.Vector3(0, -0.68, 0.083)
      : hand
        ? new T.Vector3(
            0,
            -0.69,
            ['axe', 'magic', 'crossbow'].includes(weapon)
              ? 1.22
              : weapon === 'mace'
                ? 1.1
                : weapon === 'fencing'
                  ? 1.73
                  : 1.6,
          )
        : new T.Vector3(0, -0.39, 0.071)
    if (weapon === 'rod') tip.set(0, -0.85, 2.97)
    root.weaponGrip = () =>
      parts[1].children[0].localToWorld(new T.Vector3(0, weapon === 'wrestle' ? -0.16 : -0.39, 0.071))
    root.weaponTip = () => (hand || parts[1].children[0]).localToWorld(tip.clone())
  }
  const torso = new T.Group()
  torso.position.y = 1.16
  for (const part of [...body.children]) {
    if (part === parts[0] || part === parts[2]) continue
    part.position.y -= 1.16
    torso.add(part)
  }
  body.add(torso)
  const perform = activityRig(body, torso, head, parts, knees, boots, cloak, !!(rider || vehicle || boating))
  const pose = attackRig(body, torso, head, cloak, parts, knees, hand, bow, !!rider)
  // A local conversation uses a short nod and one open-handed gesture.
  let start = 0,
    duration = 0
  if (npc)
    root.speak = (time, length) => {
      start = time
      duration = Math.min(3.6, 0.8 + length * 0.027)
    }
  // Pivot at chest level. The water surface occludes the submerged part of the mesh.
  root.animate = (
    t,
    k,
    hit,
    water = 0,
    stroke = 0,
    effort = 0,
    phase = t * 6,
    seat = 1,
    jump = 0,
    climb = false,
    run = 0,
    jumpPhase = 0,
  ) => {
    if (sigil) {
      sigil.rotation.y = t * 1.9
      sigil.scale.setScalar(1 + 0.12 * sin(4 * t))
    }
    if (weaponWisp) {
      // Periodic dancing light spiraling gracefully along the legendary/mythic weapon every ~4.6 s
      const cycle = (t % 4.6) / 4.6
      const pulse = cycle < 0.56 ? sin((cycle / 0.56) * PI) : 0
      const u = cycle / 0.56
      const { core, halo, trail, mat: wMat } = weaponWisp.userData
      weaponWisp.visible = pulse > 0.01
      if (weaponWisp.visible) {
        wMat.opacity = 0.85 * pulse
        const ang = u * PI * 4.5
        const zSpan = bow ? 0.1 : 0.45 + u * 0.98
        const rad = 0.16 + 0.05 * sin(u * PI * 2)
        core.position.set(cos(ang) * rad, -0.69 + sin(ang) * rad, zSpan)
        halo.position.copy(core.position)
        halo.rotation.set(t * 2.2, t * 1.7, 0)
        for (let i = 0; i < trail.length; i++) {
          const ta = ang - (i + 1) * 0.48
          const tz = bow ? 0.1 : Math.max(0.35, zSpan - (i + 1) * 0.09)
          trail[i].position.set(cos(ta) * rad * 0.92, -0.69 + sin(ta) * rad * 0.92, tz)
          trail[i].scale.setScalar(1 - i * 0.18)
        }
      }
    }
    if (bodyWisp) {
      // Subtle periodic dancing light orbiting legendary/mythic armor or relic ring every ~5.4 s
      const cycle = ((t + 1.9) % 5.4) / 5.4
      const pulse = cycle < 0.52 ? sin((cycle / 0.52) * PI) : 0
      const u = cycle / 0.52
      const { core, halo, trail, mat: bMat } = bodyWisp.userData
      bodyWisp.visible = pulse > 0.01
      if (bodyWisp.visible) {
        bMat.opacity = 0.72 * pulse
        const ang = u * PI * 3.2
        const yPos = 1.25 + 0.78 * sin(u * PI)
        const rad = 0.44 + 0.06 * sin(u * PI * 2)
        core.position.set(cos(ang) * rad, yPos, sin(ang) * rad)
        halo.position.copy(core.position)
        halo.rotation.set(t * 1.9, t * 2.4, 0)
        for (let i = 0; i < trail.length; i++) {
          const ta = ang - (i + 1) * 0.36
          trail[i].position.set(cos(ta) * rad, yPos - (i + 1) * 0.045, sin(ta) * rad)
          trail[i].scale.setScalar(1 - i * 0.2)
        }
      }
    }
    if (root.motion && (t - root.motion.began) * 1000 >= root.motion.ms) root.motion = null
    if (root.motion) hit = 0
    if (hand && !bow) {
      hand.position.set(0, 0.29, -0.012)
      hand.rotation.set(0, 0, 0)
    }
    parts[1].rotation.y = parts[3].rotation.y = 0
    parts[1].children[0].rotation.y = parts[3].children[0].rotation.y = 0
    if (flame) {
      flame.scale.y = 0.94 + 0.15 * sin(t * 11) + 0.09 * sin(t * 19)
      flame.rotation.x = -0.19 * effort + 0.095 * sin(t * 7)
      flame.rotation.z = 0.1 * cos(t * 13)
    }
    const bench = vehicle?.(t, k, effort, phase)
    if (vehicle || boating) {
      water = 0
      k = 0
      effort = 0
    }
    const approach = rider ? 1 - smoothStep(seat, 0, 0.31) : 0
    const rideRun = rider ? Math.max(0, Math.min(1, run)) * effort : 0
    if (rider) rider.travel = root.travel
    const saddle = rider?.animate(t, k, 0, 0, 0, effort + approach * 0.52, phase, run, jump, jumpPhase)
    if (rider) {
      rider.position.set(1.05 * (1 - smoothStep(seat, 0.32, 0.83)), 0, -1.65 * approach)
      body.position.x = 0
      body.rotation.z = 0
      k = 0
      water = 0
    }
    // The supporting boot sweeps backwards under the hip. The other knee
    // folds on the return stroke. Shoulders lead the hands by a small angle.
    const footRun =
      vehicle || boating || rider || climb
        ? 0
        : Math.max(0, Math.min(1, run)) * effort * (1 - water) * (1 - Math.min(1, jump * 2))
    const gait =
      vehicle || boating || rider || robe || climb
        ? 0
        : effort * (1 - water) * (1 - Math.min(1, jump * 2)) * (1 - 0.65 * footRun)
    const travel = Math.min(0.6, (root.travel ?? 0.53) / body.scale.z)
    const weight = k * k
    const sway = (rider ? 0 : effort) * cos(phase) * (1 - water) * (1 - 0.55 * footRun)
    const armSwing = (k * cos(0.17) - sway * sin(0.17)) * (1 + 0.72 * footRun)
    const pull = (1 - cos(stroke)) * 0.5
    const tilt = water * (0.14 + effort * (1.12 - 0.18 * pull))
    body.rotation.x = tilt + footRun * 0.21
    body.position.z = -1.35 * sin(tilt)
    body.position.y =
      (1 - water) *
        ((1 - gait) * (0.009 + 0.005 * sin(t * 2.7) - 0.02 * weight) +
          gait * hipDrop(sin(phase)) +
          footRun * (0.042 + 0.088 * Math.abs(sin(phase)))) +
      water * (-1.4 * cos(tilt) + 0.1 * effort + 0.05 * sin(stroke) + 0.04 * sin(t * 3))
    if (rider) {
      const mountJump = Math.min(1, jump / 0.5)
      body.position.y =
        saddle -
        0.453 +
        0.032 * effort * sin(phase * 2) * (1 - 0.5 * rideRun) +
        rideRun * (0.075 + 0.05 * sin(phase - 0.3)) +
        mountJump * 0.09
      body.position.z = -0.135 + rideRun * 0.08 + mountJump * 0.11
      body.rotation.x = effort * 0.094 + rideRun * 0.26 + mountJump * 0.32
    }
    if (vehicle) {
      body.position.y = bench
      body.position.z = 0
    }
    if (boating) {
      body.position.y = -0.34
      body.position.z = 0
    }
    const elapsed = t - start
    const talking =
      elapsed > 0 && elapsed < duration ? Math.sin((PI * elapsed) / duration) * (1 - effort) : 0
    body.position.x = 0.024 * sway
    body.rotation.y = k * 0.061 + hit * 0.22
    head.rotation.x =
      -0.033 -
      tilt * 0.85 -
      footRun * 0.25 -
      rideRun * 0.22 -
      (rider ? Math.min(1, jump / 0.5) * 0.24 : 0) +
      talking * (0.06 + 0.116 * sin(elapsed * 8))
    head.rotation.z = talking * 0.11
    head.rotation.y = 0.087 * sin(t * 1.6)
    cloak.rotation.x =
      0.021 * sin(t * 2.7) +
      0.094 * weight +
      footRun * (0.34 + 0.07 * sin(phase * 2)) +
      rideRun * (0.46 + 0.09 * sin(phase)) +
      (rider ? Math.min(1, jump / 0.5) * 0.52 : 0)
    cloak.visible = water < 0.4 && (npc || outfit !== 0 || !!pieces.cloak)
    const task = root.activity
    const busy = task && task.weight > 0.095 && task.kind !== 'draw'
    for (let i = 0; i < 2; i++) {
      const open = task ? task.weight * (i ? task.openL : task.openR) : 0
      fingers[i].rotation.z = (i ? -1 : 1) * (0.86 - 1.11 * open)
      fingers[i].scale.y = 0.84 + 0.26 * open
    }
    if (hand) hand.visible = !busy && !vehicle && water < 0.35
    if (shield) shield.visible = !busy && water < 0.35
    if (sigil) sigil.visible = !busy
    if (quiver) quiver.visible = water < 0.35
    for (let i = 0; i < 4; i++) {
      const arm = i % 2,
        side = i < 2 ? -1 : 1
      const step = side * (arm ? -0.438 * armSwing : k * (0.466 + 0.134 * weight) * (1 + 0.56 * footRun))
      const lift = arm ? 0 : Math.max(0, -side * cos(phase)) ** 2 * effort
      const heelKick = arm ? 0 : Math.max(0, side * cos(phase - 0.35)) ** 1.6 * footRun
      if (!arm) {
        knees[i / 2].rotation.x =
          vehicle || boating
            ? 1.39
            : rider
              ? 0.86
              : (0.083 + (robe ? 0.42 : 1.18) * lift + (robe ? 0.45 : 1.15) * heelKick + 0.28 * footRun * lift) *
                  (1 - water) +
                water * (0.14 + 0.525 * pull)
      }

      const landPitch =
        bow && arm
          ? side < 0
            ? -0.63 - 0.92 * hit + step * 0.24
            : -0.32 - 0.83 * hit + step * 0.3
          : arm
            ? step - 0.14 - 0.28 * footRun - (side < 0 ? hit * 1.36 : 0)
            : step - 0.055 - (0.635 + 0.42 * footRun) * lift
      const landSpread =
        bow && side < 0 && arm
          ? 0.59 - hit * 0.54
          : arm
            ? (0.097 + weight * 0.064) * (1 - 0.35 * footRun) + hit * 0.33
            : 0.046 * (1 - weight)
      // Breaststroke: extend, sweep, tuck the elbows, kick and glide.
      const sweep = 1.36 + 0.32 * sin(stroke) + effort * (1.61 - 1.89 * pull)
      const kick = 0.13 + 0.43 * Math.max(0, sin(stroke - 2.6))
      const pitch = arm ? 0.16 * cos(stroke) : -0.12 + 0.3 * sin(stroke - 1.9)
      parts[i].rotation.x = landPitch * (robe && !arm ? 0.419 : 1) * (1 - water) + water * pitch
      parts[i].rotation.z = side * (landSpread * (1 - water) + water * (arm ? sweep : kick))
      if (!arm) {
        const boot = boots[i / 2]
        boot.rotation.x = 0
        if (gait) plantFoot(parts[i], knees[i / 2], boot, phase + (side < 0 ? PI : 0), travel, gait)
      }
      if (vehicle) {
        parts[i].rotation.x = arm ? -0.49 : -1.43
        parts[i].rotation.z = side * 0.09
      }
      if (boating && !arm) {
        parts[i].rotation.x = -1.43
        parts[i].rotation.z = side * 0.12
      }
      if (rider && !arm) {
        parts[i].position.x = side * 0.482
        parts[i].rotation.z = side * 0.262
        parts[i].rotation.x = -0.87
      }
      if (rider && arm && !bow && side > 0) parts[i].rotation.x = -0.75
      if (arm)
        parts[i].children[0].rotation.x =
          -(0.13 + effort * 0.39 + footRun * 0.96 + side * armSwing * 0.11 + hit * 0.33) * (1 - water)
      if (npc && arm && side < 0) {
        parts[i].rotation.x -= talking * (0.53 + 0.12 * sin(5 * elapsed))
        parts[i].rotation.z -= talking * 0.24
        parts[i].children[0].rotation.x -= talking * 0.8
      }
      if (bow && arm) {
        parts[i].rotation.y = (side < 0 ? 0.29 : -0.62) * hit * (1 - water)
        if (side < 0) {
          // The bow pivots around the grip as the arm rises to fire.
          const angle = -landPitch
          hand.rotation.set(angle, -0.05 * (1 - hit), 1.36 * (1 - hit))
          hand.position.set(0, 0.68, -0.083).applyEuler(hand.rotation)
          hand.position.y -= 0.39
          hand.position.z += 0.071
        }
      }
      if (arm) parts[i].children[0].rotation.z = side * water * (0.28 + 1.54 * pull * effort)
    }
    if (weapon === 'rod') {
      parts[1].rotation.x -= 0.42 + 0.026 * sin(2 * t)
      parts[3].rotation.x -= 0.56
      parts[3].rotation.z += 0.24
    }
    if (!rider && (jump > 0 || climb)) {
      const amount = jump ? jump / 1.2 : effort
      const arc = jump && jumpPhase ? jumpGesture(jumpPhase) : null
      body.rotation.x += amount * (jump ? 0.19 : 0.37)
      head.rotation.x -= amount * 0.28
      for (const side of [0, 1]) {
        const pull = side ? 1 : -1
        const lift = jump ? (side ? 0.84 : 0.25) : 0.54 + 0.43 * pull * sin(phase)
        const leg = parts[side * 2],
          arm = parts[side * 2 + 1]
        leg.rotation.x -= lift * amount
        knees[side].rotation.x += amount * (lift + 0.24)
        if (!root.motion || t - root.motion.began > root.motion.ms / 1000) {
          if (arc) {
            arm.rotation.x = arm.rotation.x * (1 - arc.blend) + arc.pitch
            arm.rotation.z += pull * (0.29 * arc.lift + 0.12 * arc.wind)
            arm.children[0].rotation.x -= arc.blend * 0.24
          } else {
            arm.rotation.x -= amount * (jump ? 0.7 + pull * 0.59 : 2.1 - 0.57 * pull * sin(phase))
            arm.rotation.z += pull * amount * (jump ? 0.67 : 0.23)
            arm.children[0].rotation.x -= amount * 0.35
          }
        }
      }
    }
    pose(root.motion, t, water)
    // Add the gait to the combat pose without accumulating rotation.
    torso.rotation.y -= (0.144 + 0.14 * footRun) * k * (1 - water)
    torso.rotation.z -= 0.034 * sway
    torso.rotation.x += (0.069 * effort + 0.14 * footRun) * (rider ? 0 : 1 - water) + rideRun * 0.14
    head.rotation.y += 0.061 * k * (1 - water)
    head.rotation.z += 0.023 * sway
    perform(task, effort, root.rotation.y, root.sneak || 0)
    if (rider && seat < 1) {
      // Keep the near foot by the stirrup while the far leg clears the cantle.
      // Running the same pose backwards brings both boots back to the ground.
      const shift = smoothStep(seat, 0.32, 0.83)
      const reach = sin(PI * smoothStep(seat, 0.04, 0.98))
      const swing = sin(PI * smoothStep(seat, 0.35, 0.95))
      const step = sin(PI * smoothStep(seat, 0.06, 0.62))
      body.position.y = body.position.y * seatHeight(seat) - 0.07 * step
      body.position.z = -0.135 * shift + 0.12 * reach
      body.rotation.z = -0.24 * reach
      torso.rotation.x = 0.46 * reach
      torso.rotation.y = 0.33 * reach
      head.rotation.x += 0.12 * reach
      for (const i of [0, 2]) {
        const side = i === 0 ? -1 : 1
        const rise = i === 0 ? step : swing
        parts[i].position.x = side * (0.127 + 0.355 * shift)
        parts[i].rotation.x = -0.055 - 0.815 * shift + (i === 0 ? -0.97 : 1.04) * rise
        parts[i].rotation.z = side * (0.046 + 0.216 * shift + rise * (i === 0 ? 0.34 : 1.44))
        knees[i / 2].rotation.x = 0.083 + 0.777 * shift + 0.78 * rise
        const arm = parts[i + 1]
        arm.rotation.x = -0.14 - 1.02 * reach - (side > 0 ? 0.61 * shift : 0)
        arm.rotation.z = side * 0.1 + 0.37 * reach
        arm.children[0].rotation.x -= 0.5 * reach
      }
    }
  }
  return root
}
function tendon(c, x, y, z, X, Y, Z, r) {
  const dx = X - x,
    dy = Y - y,
    dz = Z - z
  cyl(
    c,
    (x + X) / 2,
    (y + Y) / 2,
    (z + Z) / 2,
    r * 0.584,
    Math.hypot(dx, dy, dz) + r * 0.26,
    0.706,
    9,
    Math.atan2(Math.hypot(dx, dz), dy),
    Math.atan2(dx, dz),
  )
}
export function animal(type, saddled = false) {
  if (foeReady(type)) {
    const foe = realisticFoe(type)
    if (foe) return foe
  }
  if (beastReady(type)) {
    const beast = realisticBeast(type, saddled)
    if (beast) return beast
  }
  return classicAnimal(type, saddled)
}

export function classicAnimal(type, saddled = false) {
  const root = new T.Group()
  const kit = {
    part,
    box,
    beam: tendon,
    lump: (c, x, y, z, w, h, d, a, n) => lump(c, x, y, z, w, h, d, a, n ?? (w > 0.129 ? 1 : 0)),
    cyl,
    oval,
    form,
    sweep,
    shape,
  }
  if (type === 'cow' || type === 'pig') return livestock(type, root, kit)
  if (species[type].pace) return horse(type, root, kit, saddled === true)
  if (['fox', 'wolf', 'bear', 'stag', 'boar', 'hare'].includes(type)) return quadruped(type, root, kit)
  if (['owl', 'harpy', 'wyrm', 'drake', 'dragon', 'bat'].includes(type)) return flying(type, root, kit)
  if (['orc', 'orcChief', 'skeleton', 'warden', 'golem', 'wraith'].includes(type))
    return sentinel(type, root, kit)
  return creature(type, root, kit)
}

// A single static mesh per dungeon. Floor seams, masonry and light fixtures
// follow exactly the same rectangles as server collision and the map.
export function vault(d, glow) {
  const m = cached('vault' + d.x, () => {
    const underground = (x, z) => floorAt(d, d.x + x, z)
    const theme = d.theme || (d.ice ? 'mine' : 'crypt')
    const ice = theme === 'mine',
      cavern = theme === 'cavern',
      astral = theme === 'astral'
    const dice = random(d.x)
    const palette = cavern
      ? [0x4c544e, 0x3f4a43, 0x545952, 0x3b453d]
      : astral
        ? [0x21183b, 0x2a1f4a, 0x1b1533, 0x312358]
        : ice
          ? [0x63809c, 0x59748e, 0x678794, 0x536d80]
          : [0x72667b, 0x857586, 0x7d7386, 0x847980]
    const wallA = cavern ? 0x454a46 : astral ? 0x271b48 : 0x4c485d
    const wallB = cavern ? 0x343a36 : astral ? 0x1a1233 : 0x393951
    const accent = cavern ? 0x38e59a : astral ? 0xc88cff : ice ? 0x62eeff : 0xffae41
    for (let x = -30; x < 30; x++)
      for (let z = -30; z < 30; z++) {
        const u = x + 0.5,
          v = z + 0.5
        if (!underground(u, v)) continue
        box(palette[Math.floor(dice() * 4)], u, -0.118, v, 0.978, 0.22, 0.978)
        if (dice() < 0.08)
          for (let i = 0; i < 5; i++)
            lump(
              cavern ? 0x3a6443 : astral ? 0x7f58c7 : 0x44354a,
              u + dice() - 0.5,
              0.015,
              v + dice() - 0.5,
              0.06 + dice() * 0.06,
              0.047,
              0.09,
            )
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
          if (cavern) {
            lump(
              (x + z) % 2 ? wallA : wallB,
              px,
              high * 0.28,
              pz,
              a ? 0.65 : 0.72,
              high * 0.34,
              b ? 0.65 : 0.72,
              0,
              1,
            )
            if ((x + z) % 5 === 0 && b !== 1) {
              cyl(accent, px, high * 0.52 + 0.35, pz, 0.14, 0.95, 0, 6)
              glow(d.tint, 3.6, px + d.x, high * 0.52 + 0.6, pz + 0.3)
            }
          } else if (astral) {
            if ((x + z) % 3 === 0) {
              box(wallA, px, high * 0.34 + 0.25, pz, 0.58, high * 0.55, 0.58)
              box(gold, px, high * 0.62 + 0.25, pz, 0.66, 0.1, 0.66)
            } else {
              box(wallB, px, 0.22, pz, a ? 0.45 : 0.96, 0.42, b ? 0.45 : 0.96)
            }
            if ((x + z) % 6 === 0 && b !== 1) {
              lump(accent, px, high * 0.65 + 0.5, pz, 0.22, 0.32, 0.22, 0, 1)
              glow(d.tint, 4.1, px + d.x, high * 0.65 + 0.6, pz + 0.3)
            }
          } else {
            for (let i = 0; i < high; i++) {
              box(
                i % 2 ? wallA : wallB,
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
// A small set of reusable interiors. The open south wall is the entrance.
function guildStone(index) {
  const { color, points } = crestParts(index)
  cyl(iron, 0, 0.12, 0, 0.8, 0.24, 0.92, 8)
  cyl(gold, 0, 0.26, 0, 0.73, 0.07, 1, 8)
  cyl(stone, 0, 0.44, 0, 0.72, 0.32, 0.78, 8)
  box(stone, 0, 1.22, 0, 1.16, 1.47, 0.56)
  box(iron, 0, 2, 0, 1.34, 0.16, 0.69)
  box(gold, 0, 2.1, 0, 1.22, 0.065, 0.63)
  for (const side of [-1, 1]) {
    cyl(pale, side * 0.54, 1.28, 0.27, 0.078, 1.38)
    cyl(gold, side * 0.54, 1.85, 0.27, 0.11, 0.14)
  }
  lump(0x64dbc8, 0, 2.32, 0, 0.16, 0.24, 0.16, 0, 1)
  const relief = (outline, ink, scale, z) => {
    const a = outline.map(([x, y]) => new T.Vector2((x - 20) / 40, (24 - y) / 40))
    shape(
      'arms/' + outline.join('/'),
      () => new T.ExtrudeGeometry(new T.Shape(a), { depth: 1, bevelEnabled: false }),
      ink,
      0,
      1.31,
      z,
      scale,
      scale,
      0.04,
    )
  }
  relief(shieldOutline, gold, 1, 0.29)
  relief(shieldOutline, color, 0.89, 0.34)
  relief(points, linen, 0.85, 0.39)
}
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
  if (room.venue) {
    const clerk = hero(
      'npc',
      1,
      undefined,
      {
        forge: 'jorik',
        post: 'brann',
        port: 'kuno',
        fish: 'nele',
        baker: 'tilda',
        herbs: 'mira',
        inn: 'hanne',
        jewels: 'lene',
        wood: 'senn',
      }[room.kind],
    )
    clerk.position.set(0, 0.04, -2.81)
    root.add(clerk)
    root.attendant = clerk
    part(root, 0, 0, -1.6, 'counter-' + room.kind, () => {
      box(timber, 0, 0.61, 0, 4.01, 1.19, 0.88)
      box(livery[room.kind], 0, 0.62, 0.456, 3.86, 0.88, 0.04)
      box(cut, 0, 1.24, 0, 4.24, 0.15, 1.09)
      for (const s of [-1, 1]) {
        box(gold, 0, 0.63 + s * 0.441, 0.48, 3.92, 0.06, 0.05)
        wares(room.kind, s * 1.04, 1.32, 0)
        lamp(s * 1.89, 1.49, 0)
        crate(-4 + s * 0.6, 0.04, -2.23)
      }
      barrel(-4, -2.9)
    })
  }
  root.pieces = new Map()
  for (const o of layout(room)) {
    if (!o.w || o.type === 'throne' || o.type === 'counter') continue
    if (o.type === 'guildstone') {
      const stone = part(root, o.x - room.x, 0, o.z, 'guildstone-' + room.stone.crest, () =>
        guildStone(room.stone.crest),
      )
      stone.rotation.y = -Math.PI * 0.32
      continue
    }
    const piece = new T.Group()
    piece.position.set(o.x - room.x, 0, o.z)
    piece.rotation.y = (-o.turn * Math.PI) / 2
    root.pieces.set(o.key, piece)
    root.add(piece)
    if (o.type === 'rug') {
      part(piece, 0, 0, 0, 'carpet', () => {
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
      continue
    }
    part(piece, 0, 0, 0, 'furnish-' + o.type, () => {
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
      light.position.set(0, 1.42, 1.58)
      piece.add(light)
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
