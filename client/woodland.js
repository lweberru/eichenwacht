import * as T from './vendor/three.module.min.js'
import { random } from './world.js'

const { sin, cos, PI } = Math
const foliage = new Map(),
  materials = new Map()

// Draw a spray once per species. Fine leaves share a single cutout, including
// in the shadow pass. The cards themselves curve in three dimensions.
function leafMaterial(type) {
  if (materials.has(type)) return materials.get(type)
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, alphaTest: 0.39 })
  materials.set(type, mat)
  if (typeof document === 'undefined') return mat
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 768
  const g = sheet.getContext('2d'),
    r = random(1737 + type)
  const fir = type === 1,
    willow = type === 2,
    oak = type === 3
  g.scale(2, 2)
  g.translate(192, 370)
  g.lineCap = 'round'
  function leaf(x, y, angle, l, w) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    const light = 97 + r() * 158
    g.fillStyle = 'rgb(' + light + ',' + light + ',' + light * 0.92 + ')'
    g.beginPath()
    g.moveTo(0, 0)
    if (oak) {
      for (const sign of [-1, 1]) for (let i = 0; i <= 20; i++) {
        const t = sign < 0 ? i / 20 : 1 - i / 20
        g.lineTo(sign * w * (0.48 - 0.15 * cos(PI * 8 * t)) * sin(PI * t) ** 0.55, -l * t)
      }
    } else {
      g.bezierCurveTo(-w, -l * 0.28, -w * 0.61, -l * 0.7, 0, -l)
      g.bezierCurveTo(w, -l * 0.68, w * 0.61, -l * 0.33, 0, 0)
    }
    g.fill()
    if (!fir) {
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(-w, -l * 0.28, -w * 0.61, -l * 0.7, 0, -l)
      g.fillStyle = 'rgba(255,255,215,.24)'
      g.closePath()
      g.fill()
      g.strokeStyle = 'rgba(61,62,47,.35)'
      g.lineWidth = 1
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -l * 0.78)
      for (const sign of [-1, 1]) for (const h of [0.22, 0.39, 0.56]) {
        g.moveTo(0, -l * h)
        g.lineTo(w * sign * 0.39, -l * (h + 0.13))
      }
      g.stroke()
    }
    g.restore()
  }
  function sprig(x, y, a, l, s) {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    const bend = (r() - 0.5) * 0.24
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(0, -l * 0.5, l * bend, -l)
    g.strokeStyle = 'rgb(98,86,74)'
    g.lineWidth = s === 2 ? 5 : 2.5
    g.stroke()
    const count = s === 2 ? 10 : s === 1 ? 6 : fir ? 14 : 5
    for (let i = 0; i < count; i++) {
      const v = (i + r() * 0.7) / count,
        j = i % 2 ? 1 : -1
      const angle = j * (0.34 + 0.87 * (1 - v) + r() * 0.25)
      if (s > 0)
        sprig(v * v * bend * l, -l * v, angle * 0.78, l * (0.19 + (1 - v) * 0.28 + r() * 0.08), s - 1)
      else
        leaf(
          v * v * bend * l,
          -l * v,
          angle,
          (fir ? 20 : willow ? 46 : 37) * (0.65 + 0.6 * r()),
          fir ? 3.5 : willow ? 6 : 8 + r() * 10,
        )
    }
    g.restore()
  }
  sprig(0, 0, 0, 292, 2)
  const mask = new T.CanvasTexture(sheet)
  mask.anisotropy = 2
  mat.map = mask
  // The upper face of a spray and its translucent underside share skylight.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#undef DOUBLE_SIDED\n#include <normal_fragment_begin>',
    )
  }
  return mat
}

export function crown(kind) {
  return foliage.get(kind).clone()
}

// A continuous tapered trunk. The buttresses meet the roots, the upper
// rings twist towards the crown and each longitudinal furrow catches light.
function bole(kind, height, elder) {
  const sides = 20, rows = 12
  const geo = new T.PlaneGeometry(1, 1, sides, rows)
  const { position: p, uv } = geo.attributes
  const tones = []
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), t = uv.getY(i), y = t * height
    const a = u * 2 * PI + 0.14 * sin(2 * t + kind)
    const furrow = sin(7 * a + y * 0.44) + 0.36 * sin(a * 3 - y * 2)
    const width = (kind === 8 ? 0.53 : kind === 4 ? 0.33 : 0.41) * (elder ? 1.24 : 1)
    const radius = (width * (1 - 0.92 * t) + 0.19 * (1 - t) ** 14) * (1 + (elder ? 0.17 : 0.104) * furrow)
    const lean = kind === 8 ? 0.23 : 0.085
    const dx = -0.142 * sin(t * PI) + lean * sin(2.07 * y) * (1 - t)
    p.setXYZ(i, dx + sin(a) * radius, y - 0.058, cos(a) * radius + 0.083 * sin(PI * t) * sin(kind + 2))
    uv.setXY(i, u * 2, y * 0.27 + 0.066 * sin(5 * a))
    tones.push((0.71 + furrow * 0.24) * (0.59 + 0.41 * Math.min(y, 1)))
  }
  geo.setAttribute('tone', new T.Float32BufferAttribute(tones, 1))
  geo.computeVertexNormals()
  return geo
}

export function woodland(form, cyl, shape) {
  const { kind, key, fir, elder, width, stretch, lift } = form
  const willow = kind === 8
  const crownY = y => lift + y * stretch
  const r = random(541 + kind * 113)
  const shades = [
    [0x355935, 0xa3cc57],
    [0x286045, 0x88b850],
    [0xc34718, 0xffc249],
    [0x963824, 0xf98c37],
    [0x3f6931, 0xcac046],
    [0xaa3e1f, 0xf49236],
    [0x174440, 0x5ca074],
    [0x3f6172, 0xeaf7ff],
    [0x437852, 0xa7c55e],
  ][kind]
  const points = [],
    normals = [],
    colors = [],
    coords = []
  const low = new T.Color(shades[0]),
    high = new T.Color(shades[1])
  function branch(x, y, z, X, Y, Z, radius, tip) {
    const dx = X - x,
      dy = Y - y,
      dz = Z - z
    cyl(
      kind === 4 ? 0xb9ad91 : kind === 8 ? 0x544330 : 0x674029,
      (x + X) * 0.5,
      (y + Y) * 0.5,
      (z + Z) * 0.5,
      radius,
      Math.hypot(dx, dy, dz) + radius * 0.42,
      tip / radius,
      radius < 0.1 ? 5 : 8,
      Math.atan2(Math.hypot(dx, dz), dy),
      Math.atan2(dx, dz),
    )
  }
  function spray(x, y, z, a, w, l, slope, shade) {
    const col = low.clone().lerp(high, shade)
    const tilt = (r() - 0.5) * 0.64
    // Bend the tips and turn the two sides down, like a shallow saddle.
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        for (const [u, v] of [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0],
        ]) {
          const s = i + u - 1,
            t = (j + v) * 0.5
          const across = s * w * 0.5,
            along = t * l
          points.push(
            width * (x + across * cos(a) + along * sin(a)),
            crownY(y + along * slope + l * (0.37 * t * (1 - t) - 0.115 * s * s + tilt * s)),
            width * (z - across * sin(a) + along * cos(a)),
          )
          const n = new T.Vector3(
            sin(a) * 0.5 + s * 0.46 * cos(a),
            (1.1 - 0.42 * t) * width / stretch,
            cos(a) * 0.5 - s * 0.46 * sin(a),
          ).normalize()
          normals.push(n.x, n.y, n.z)
          coords.push((s + 1) * 0.5, t)
          const f = (0.53 + 0.99 * t) * (1.08 - 0.24 * Math.abs(s))
          colors.push(col.r * f, col.g * f, col.b * f)
        }
      }
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    branch(
      0.05,
      elder ? 1.08 : 0.63,
      0,
      sin(a) * (0.72 + r() * 0.35),
      -0.05,
      cos(a) * (0.72 + r() * 0.35),
      elder ? 0.265 : 0.211,
      0.035,
    )
  }
  // A few weathered, broken limbs on the older boles, below the living crown.
  if (elder) for (let i = 0; i < 3; i++) {
    const a = i * 2.4 + kind, x = sin(a), z = cos(a)
    const y = crownY(fir ? 1.48 : 2.61) * (0.48 + i * 0.15)
    branch(-0.1, y, 0, x * 0.68, y + 0.32, z * 0.68, 0.155, 0.105)
    branch(x * 0.68, y + 0.32, z * 0.68, x * 1.08 + z * 0.18, y + 0.77, z * 1.08, 0.109, 0.055)
  }
  shape('bole-' + key, () => bole(kind, crownY(fir ? 6.86 : 4.95), elder),
    kind === 4 ? 0xe7d7b6 : kind === 8 ? 0x674e38 : 0x674029, 0, 0, 0, 1, 1, 1)
  if (fir) {
    for (let i = 0; i < 57; i++) {
      const t = i / 57,
        a = i * 2.4,
        y = 1.48 + t * 5.31 + r() * 0.38
      const l = (2.18 - t * 1.67) * (0.82 + r() * 0.28),
        s = t * 0.78 - 0.34 + r() * 0.2
      const x = -0.16 * sin(t * PI)
      branch(x * width, crownY(y), 0, (x + sin(a) * l * 0.72) * width,
        crownY(y + s * l * 0.72), cos(a) * l * 0.72 * width, 0.072, 0.015)
      spray(x, y, 0, a, l * 1.25, l, s, 0.12 + t * 0.61 + r() * 0.27)
      if (kind === 7) spray(x, y + 0.13, 0, a, l * 1.17, l * 0.91, s, 0.96)
    }
  } else {
    for (let i = 0; i < 15; i++) {
      const t = i / 14,
        a = i * 2.4 + r() * 0.45,
        length = (1.34 + 0.47 * r()) * (1 - t * t) * (kind === 4 ? 0.7 : willow ? 1.19 : 1)
      const x = sin(a) * length,
        z = cos(a) * length,
        y = 2.61 + t * (kind === 4 ? 3.59 : kind === 3 ? 1.76 : 2.55) + r() * 0.37
      const X = x * 0.56 + 0.1,
        Z = z * 0.63,
        Y = y - 0.87
      branch(-0.09, crownY(1.4 + t * 1.5), 0, X * width, crownY(Y), Z * width, elder ? 0.23 : 0.18, 0.12)
      branch(X * width, crownY(Y), Z * width, x * width, crownY(y), z * width, 0.12, 0.036)
      for (let j = 0; j < 7; j++) {
        const b = (j * 2 * PI) / 7 + a,
          width = 1.65 + r() * 0.58
        spray(
          x,
          y,
          z,
          b,
          width,
          1.1 + r() * 0.7,
          r() * 1.14 - 0.35 + t * 0.29,
          Math.min(1, 0.03 + t * 0.49 + r() * 0.47),
        )
      }
      if (willow && i < 10)
        for (let k = -1; k <= 1; k++) {
          const b = a + k * 0.41
          spray(x + sin(b) * 0.69, y + 0.36, z + cos(b) * 0.69, b, 0.95, 0.6, -3.3 - r() * 1.37, 0.66)
        }
    }
  }
  const g = new T.BufferGeometry()
  for (const [key, data] of Object.entries({
    position: points,
    normal: normals,
    color: colors,
    uv: coords,
  }))
    g.setAttribute(key, new T.Float32BufferAttribute(data, key === 'uv' ? 2 : 3))
  const m = new T.Mesh(g, leafMaterial(fir ? 1 : willow ? 2 : kind === 0 || kind === 5 ? 3 : 0))
  m.castShadow = m.receiveShadow = true
  g.computeBoundingBox()
  let radius = 0
  for (let i = 0; i < points.length; i += 3)
    radius = Math.max(radius, Math.hypot(points[i], points[i + 2]))
  g.userData.radius = radius
  foliage.set(key, m)
}
