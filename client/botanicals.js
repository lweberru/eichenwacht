import * as T from './vendor/three.module.min.js'
import { herbs } from './arcana.js'

const { PI, sin, cos } = Math
// A blade runs from its stem at zero to the tip along +Z. Fold the two
// halves around a raised midrib, with a different margin for each family.
function blade(kind) {
  const flower = ['petal', 'star', 'cup', 'curl'].includes(kind)
  const rows = kind === 'nettle' ? 16 : 8
  const g = new T.PlaneGeometry(1, 1, 4, rows)
  const p = g.attributes.position
  const tones = []
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = 0.5 - p.getY(i)
    let w = 0.015 + sin(t * PI) ** 0.85
    if (kind === 'nettle') w *= (1.24 - 0.48 * t) * (i % 10 >= 5 ? 0.7 : 1)
    if (kind === 'star') w *= 1.5 - t
    if (kind === 'petal' || kind === 'curl') w = 0.012 + sin(PI * (t ** 1.56)) ** 0.46
    const fold = u * u * w * (flower ? 0.13 : -0.081)
    const curve = kind === 'cup' ? t * t * 0.6 : kind === 'curl' ? t ** 3 * 0.72 : sin(PI * t) * 0.164
    p.setXYZ(i, w * u, fold + curve, t)
    tones.push((flower ? 0.47 : 0.36) + 0.68 * t + (u === 0 ? 0.21 : 0) + u * 0.088)
  }
  g.setAttribute('tone', new T.Float32BufferAttribute(tones, 1))
  g.computeVertexNormals()
  return g
}

export function herbModel(id, { shape, cyl, profile, lump, oval, beam }) {
  const tint = herbs[id][1]
  const bladeAt = (kind, color, x, y, z, width, length, tilt, a) =>
    shape('flora-' + kind, () => blade(kind), color, x, y, z, width, length, length, -tilt, a)
  function flower(x, y, z, n, radius, kind, tilt, color, phase) {
    for (let j = 0; j < n; j++) {
      const a = j * 2 * PI / n + phase
      bladeAt(kind, color, x, y, z, radius * (kind === 'star' ? 0.29 : 0.56),
        radius, tilt + 0.086 * cos(a * 3), a)
    }
  }
  const shade = id === 'lily' ? 0x42958c : id === 'rose' ? 0x405923 : 0x376339
  for (let j = 0; j < 11; j++) {
    const a = 2.4 * j
    bladeAt(id === 'nettle' || id === 'ember' ? 'nettle' : 'leaf',
      j % 2 ? shade : 0x739743, 0, 0.032, 0, id === 'lotus' ? 0.224 : 0.08,
      0.37 + 0.091 * sin(j * 7), id === 'lotus' || id === 'moss' ? 0.03 : 0.38 + 0.27 * cos(j * 4), a)
  }
  if (id === 'moss') {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, r = 0.087 * Math.sqrt(i)
      const x = r * sin(a), z = r * cos(a), y = 0.16 + 0.054 * cos(a)
      lump(i % 3 ? 0x659430 : tint, x, 0.074, z, 0.17, y, 0.146, a, 1)
      beam(shade, x, y, z, x + 0.061, y + 0.22, z, 0.012)
      oval(0xcbe270, x + 0.063, y + 0.22, z, 0.026, 0.056, 0.026, 0, 0, -0.48)
    }
    return
  }
  const count = id === 'lotus' ? 1 : id === 'herb' ? 5 : 3
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + 0.23
    const r = i ? (count === 5 ? 0.278 : 0.26) : 0
    const x = sin(a) * r, z = cos(a) * r
    const h = id === 'lotus' ? 0.18 : (id === 'nettle' ? 0.92 : id === 'bell' ? 0.85 : 0.71) - 0.082 * i
    cyl(shade, x / 2, h / 2, z / 2, 0.021, Math.hypot(h, r), 0.57, 7, Math.atan2(r, h), a)
    for (let j = 0; j < (id === 'nettle' ? 7 : 3); j++) {
      const t = 0.31 + j * (id === 'nettle' ? 0.089 : 0.137)
      bladeAt(id === 'nettle' || id === 'ember' ? 'nettle' : 'leaf', j % 2 ? 0x71a444 : shade,
        x * t, h * t, z * t, 0.069, 0.22, 0.38, a + PI * j + 0.89)
    }
    if (id === 'bell') {
      for (let j = 0; j < 3; j++) {
        const X = x + sin(a + 2.4 * j) * 0.12, Z = z + cos(a + 2.4 * j) * 0.12, y = h - j * 0.128
        beam(shade, x * y / h, y, z * y / h, X, y + 0.023, Z, 0.014)
        profile('dewbell', tint, X, y, Z, [[-0.155, 0.092], [-0.101, 0.067], [-0.042, 0.055], [0.02, 0.011]])
        oval(0xbdeaff, X, y - 0.126, Z, 0.033, 0.069, 0.033)
      }
    } else if (id === 'nettle') {
      for (let j = 0; j < 12; j++) lump(tint, x + 0.028 * sin(j * 2.4), h - j * 0.015, z + 0.028 * cos(j * 2.4), 0.036)
    } else if (id === 'ember') {
      oval(shade, x, h - 0.047, z, 0.103, 0.112, 0.103)
      flower(x, h, z, 13, 0.16, 'star', 0.76, tint, a)
      flower(x, h, z, 9, 0.151, 'star', 1.29, 0xff9a27, a)
    } else if (id === 'rose' || id === 'lotus') {
      const size = id === 'lotus' ? 0.37 : 0.14
      for (let j = 0; j < 3; j++)
        flower(x, h + j * 0.017, z, 8 - j, size * (1 - 0.16 * j), id === 'lotus' ? 'cup' : 'curl',
          0.27 * j - 0.08, j ? tint : id === 'rose' ? 0xbc344c : 0x7131ad, a + j * 0.44)
      oval(0xffcc54, x, h + size * 0.56, z, size * 0.18, size * 0.21, size * 0.18)
    } else {
      const rays = id === 'sunleaf'
      const radius = rays ? 0.209 : id === 'lily' ? 0.237 : 0.145
      flower(x, h, z, rays ? 12 : id === 'lily' ? 6 : 5, radius,
        id === 'root' ? 'petal' : 'star', id === 'lily' ? 0.53 : 0.244, tint, a)
      const size = radius * (rays ? 0.39 : 0.23)
      oval(rays ? 0x85451b : 0xffcb54, x, h + 0.038, z, size, size * 0.71, size)
      if (id === 'lily') for (let j = -1; j <= 1; j++) {
        beam(0xfafbb8, x, h, z, x + j * 0.046, h + 0.18, z, 0.008)
        lump(0xffdf78, x + j * 0.046, h + 0.18, z, 0.021)
      }
    }
  }
}
