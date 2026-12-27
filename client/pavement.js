import { winter } from './climate.js'
import * as T from './vendor/three.module.min.js'
import { detailMaterial } from './surfaces.js'
import { ground } from './relief.js'
import { lanes, plazas, pavingAt, margin } from './streets.js'

// Sandstone, slate, shell limestone, imperial red, basalt, clay, blue granite.
const stone = [0xbb9b7c, 0x899aa4, 0xc0ad93, 0xbb9483, 0x97857b, 0xae8867, 0x97a4ad]
const heraldry = [0x296a60, 0x33536d, 0x23727b, 0x834445, 0x54576e, 0x637039, 0x445583]
const material = detailMaterial()
export const blockSize = 18
const span = blockSize

// One indexed mesh per block. Intersections belong to the same stone bed,
// so no overlapping strips, depth flicker or grass sticking through the grout.
export function pavement(X, Z, cutout) {
  const pos = [],
    col = [],
    uv = [],
    normal = [],
    index = []
  const color = new T.Color(), snow = new T.Color(0xe4eff7)
  const corners = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ]
  const noise = (x, z) => {
    const n = Math.sin(23.5 * x + 47.7 * z) * 43758.5453
    return n - Math.floor(n)
  }
  for (let j = Z * 3; j < (Z + span) * 3; j++) {
    const z = (j + 0.5) / 3
    const joint = (i) => (i + 0.5 * (j & 1)) * 0.5 + 0.094 * (noise(i, j) - 0.5)
    for (let i = X * 2; i < (X + span) * 2; i++) {
      const left = joint(i),
        right = joint(i + 1),
        x = (left + right) * 0.5
      if (cutout && Math.hypot(x - cutout.x, z - cutout.z) > cutout.r - 0.24) continue
      const s = pavingAt(x, z, 0.36)
      if (!s) continue
      const edge = -margin(s, x, z)
      const tint = s.city % 7
      const f = noise(i + 19, j - 17)
      const fade = Math.min(1, Math.max(0, edge * 2.7))
      // Packed snow accumulates in shallow drifts along the kerb, leaving
      // main tracks, market mosaics and the centre of paths visible.
      const drift = edge < .87 && winter(x,z)
        ? T.MathUtils.smoothstep(.72 - edge + .14*Math.sin(x*1.63+z*.37) + .09*(f-.5), .1, .6)
        : 0
      const top = drift * .052 + 0.034 + f * 0.009 + (1 - fade) * 0.008
      // Cut stones against the actual boundary of the union, even on a
      // bend or where three alleys run into a single square.
      let points = corners.map(([a, b]) => [x + a * (right - left) * 0.5, z + b / 6])
      if (edge < 0.36) {
        const dist = points.map(([u, v]) => {
          const nearest = pavingAt(u, v, 0.8)
          return nearest ? margin(nearest, u, v) : 0.8
        })
        const clipped = []
        for (let k = 0; k < 4; k++) {
          const [a, b] = points[k],
            l = (k + 1) % 4,
            [u, v] = points[l]
          if (dist[k] <= 0) clipped.push([a, b])
          if (dist[k] <= 0 !== dist[l] <= 0) {
            const t = dist[k] / (dist[k] - dist[l])
            clipped.push([a + (u - a) * t, b + (v - b) * t])
          }
        }
        points = clipped
      }
      const n = points.length
      if (n < 3) continue
      const cx = points.reduce((sum, v) => sum + v[0], 0) / n
      const cz = points.reduce((sum, v) => sum + v[1], 0) / n
      const base = pos.length / 3
      color.set(stone[tint]).multiplyScalar((0.71 + 0.38 * f) * (s.length ? 0.94 : 1.04) * (0.65 + 0.35 * fade))
      if (drift) color.lerp(snow, drift * (0.78 + 0.22 * f))
      for (const inset of [false, true]) {
        for (const [a, b] of points) {
          const u = inset ? a * 0.93 + cx * 0.07 : a,
            v = inset ? b * 0.9 + cz * 0.1 : b
          const light = inset ? 1 : 0.47 + drift * 0.42
          pos.push(u, (cutout ? 0 : ground(u, v)) + (inset ? top : 0.008 + drift * 0.065), v)
          normal.push(inset ? 0 : (a - cx) * 1.5, inset ? 1 : 0.86, inset ? 0 : (b - cz) * 2)
          uv.push(u * 0.26, v * 0.26, 0)
          col.push(color.r * light, color.g * light, color.b * light)
        }
      }
      for (let k = 1; k < n - 1; k++) index.push(base + n, base + n + k, base + n + k + 1)
      for (let k = 0; k < n; k++) {
        const a = base + k,
          b = base + ((k + 1) % n)
        index.push(a, b, b + n, a, b + n, a + n)
      }
    }
  }
  // Individually cut tesserae form a wind rose at the market and a gilded
  // sun on the council square. Assign each mosaic to just one block.
  for (const s of plazas) {
    if (s.x < X || s.x >= X + span || s.z < Z || s.z >= Z + span) continue
    if (cutout && Math.hypot(s.x - cutout.x, s.z - cutout.z) > cutout.r - 2.5) continue
    const dye = heraldry[s.city],
      gold = 0xd4ad66,
      cream = 0xe6d7b4
    const market = s.kind === 'market'
    const scale = market ? 2.45 : 1.85
    function tile(c, y, polar) {
      const start = pos.length / 3
      color.set(c)
      for (const [a, r] of polar) {
        const u = s.x + scale * Math.sin(a) * r,
          v = s.z + scale * Math.cos(a) * r
        pos.push(u, (cutout ? 0 : ground(u, v)) + y, v)
        normal.push(0, 1, 0)
        uv.push(u * 0.45, v * 0.45, 0)
        col.push(color.r, color.g, color.b)
      }
      for (let i = 1; i < polar.length - 1; i++) index.push(start, start + i, start + i + 1)
    }
    const step = Math.PI / 32
    for (let i = 0; i < 64; i++) {
      const a = i * step,
        b = a + step
      tile(dye, 0.05, [
        [0, 0],
        [a, 1],
        [b, 1],
      ])
      tile(i % 4 === 0 ? gold : cream, 0.052, [
        [a, 0.87],
        [a, 0.97],
        [b - 0.007, 0.97],
        [b - 0.007, 0.87],
      ])
      tile(cream, 0.054, [
        [a, 0.69],
        [a, 0.71],
        [b, 0.71],
        [b, 0.69],
      ])
    }
    for (let i = 0; i < 16; i++) {
      const a = i * 4 * step,
        r = market ? (i % 4 ? (i % 2 ? 0.44 : 0.67) : 0.84) : i % 2 ? 0.6 : 0.83
      tile(i % 2 ? cream : gold, 0.056, [
        [0, 0],
        [a - 1.95 * step, 0.31],
        [a, r],
      ])
      tile(i % 2 ? 0x917156 : cream, 0.056, [
        [0, 0],
        [a, r],
        [a + 1.95 * step, 0.31],
      ])
      tile(dye, 0.058, [
        [0, 0],
        [a, 0.18],
        [a + 4 * step, 0.18],
      ])
      tile(gold, 0.06, [
        [0, 0],
        [a, 0.13],
        [a + 4 * step, 0.13],
      ])
    }
  }
  if (!pos.length) return null
  const g = new T.BufferGeometry()
  for (const [key, data] of Object.entries({ position: pos, color: col, normal, surface: uv }))
    g.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  g.setIndex(index)
  const m = new T.Mesh(g, material)
  m.receiveShadow = true
  return m
}

export function streetscape(scene) {
  const blocks = new Map()
  for (const s of [...lanes, ...plazas]) {
    for (
      let i = Math.floor((Math.min(s.x, s.u) - s.r - 0.5) / span);
      i <= Math.floor((Math.max(s.x, s.u) + s.r + 0.5) / span);
      i++
    )
      for (
        let j = Math.floor((Math.min(s.z, s.v) - s.r) / span);
        j <= Math.floor((Math.max(s.z, s.v) + s.r) / span);
        j++
      )
        blocks.set(i * 256 + j, { x: i * span, z: j * span })
  }
  return (p) => {
    for (const b of blocks.values()) {
      const d = Math.hypot(p.x - b.x - span / 2, p.z - b.z - span / 2)
      if (d < 80 && b.mesh === undefined) {
        b.mesh = pavement(b.x, b.z)
        if (b.mesh) scene.add(b.mesh)
      } else if (d > 105 && b.mesh) {
        scene.remove(b.mesh)
        b.mesh.geometry.dispose()
        delete b.mesh
      }
    }
  }
}
