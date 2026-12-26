import * as T from './vendor/three.module.min.js'

// Unit patterns. Each piece runs from hem (0) to rim (1) with its front at +Z.
// Wearers scale individual patterns to their own proportions.
const patterns = {
  armor: [
    [0.82, 0],
    [0.88, 0.06],
    [0.72, 0.21],
    [0.81, 0.38],
    [0.99, 0.64],
    [1, 0.77],
    [0.91, 0.91],
    [0.59, 0.99],
    [0.48, 1],
  ],
  gorget: [
    [1, 0],
    [0.99, 0.1],
    [0.77, 0.27],
    [0.58, 0.46],
    [0.54, 0.9],
    [0.58, 1],
  ],
  legs: [
    [0.7, 0],
    [0.79, 0.19],
    [0.94, 0.72],
    [1, 0.96],
    [0.98, 1],
  ],
  boots: [
    [0.94, 0],
    [1, 0.12],
    [0.72, 0.29],
    [0.72, 0.41],
    [0.93, 0.7],
    [1, 1],
  ],
  bracers: [
    [0.69, 0],
    [0.75, 0.12],
    [0.7, 0.21],
    [0.87, 0.55],
    [1, 0.93],
    [0.96, 1],
  ],
  shoulders: [
    [1, 0],
    [0.99, 0.32],
    [0.92, 0.56],
    [0.78, 0.74],
    [0.51, 0.91],
    [0.28, 0.97],
    [0, 1],
  ],
}
export const finishes = [
  [0x62402f, 0xc09366, 0x443329, 0xf5b24a],
  [0x244d44, 0xd49951, 0x172b32, 0x72ffd6],
  [0x376795, 0xcdeafe, 0x1e344c, 0x51deff],
  [0x513b69, 0xecc17e, 0x271c36, 0xdf71ff],
  [0xa86527, 0xffdf8e, 0x66221d, 0xff5026],
]
const { sin, cos, PI } = Math
export function plates(slot, tier, low = false) {
  const rows = patterns[slot],
    [base, trim, dark, stone] = finishes[tier]
  const parts = [],
    cap = slot === 'shoulders',
    bib = slot === 'armor',
    shoe = slot === 'boots',
    collar = slot === 'gorget'
  const sides = low ? 12 : 40
  const radius = (h) => {
    const j = Math.max(
      1,
      rows.findIndex(([, y]) => y >= h),
    )
    const [a, y] = rows[j - 1],
      [b, z] = rows[j]
    return a + ((b - a) * (h - y)) / (z - y)
  }
  function point(a, h, extra = 0) {
    const flute = Math.pow(Math.max(0, cos(a * (bib ? 10 : 6))), 6) * tier * 0.016 * sin(h * PI)
    const r = radius(h) + extra + flute,
      front = Math.max(0, cos(a))
    const toe = shoe ? 1.06 * Math.max(0, 1 - Math.max(0, h - 0.12) * 5) * front ** 2 : 0
    const drape = (collar ? 0.43 : bib ? 0.11 : cap ? 0.09 : 0.04) * cos(a * 2) * (1 - h)
    return [sin(a) * r, h - drape, cos(a) * r + toe]
  }
  const add = (g, c) => parts.push([g, c])
  function strip(levels, color) {
    const verts = [],
      indices = [],
      g = new T.BufferGeometry()
    for (const [j, [h, e]] of levels.entries())
      for (let i = 0; i < sides; i++) {
        verts.push(...point((i * PI * 2) / sides, h, e))
        if (j) {
          const l = (j - 1) * sides + i,
            r = (j - 1) * sides + ((i + 1) % sides)
          indices.push(l, r, r + sides, l, r + sides, l + sides)
        }
      }
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    add(g, color)
  }
  strip(
    rows.map(([, y]) => [y, 0]),
    shoe || slot === 'legs' ? dark : base,
  )
  const band = (h, w, c) =>
    strip(
      [
        [h, 0],
        [h, 0.052],
        [h + w, 0.046],
        [h + w, 0.002],
      ],
      c,
    )
  band(0, 0.054, shoe ? dark : trim)
  if (!cap) band(0.94, 0.06, trim)
  if (bib || shoe || slot === 'legs') band(0.18, 0.087, dark)
  const count = tier + (cap ? 1 : 0)
  for (let i = 0; i < count; i++) {
    const h = 0.29 + i * 0.117
    strip(
      [
        [h, 0.09],
        [h + 0.024, 0.092],
        [h + 0.139, 0.008],
      ],
      base,
    )
    band(h - 0.019, 0.02, trim)
  }
  if (!low)
    for (let j = 0; j < 12; j++) {
      const p = point((j * PI) / 6, cap ? 0.17 : 0.85, 0.032)
      add(new T.IcosahedronGeometry(1).scale(0.042, 0.022, 0.042).translate(...p), trim)
    }
  const y = cap ? 0.44 : collar ? 0.22 : 0.56
  const [x, h, z] = point(0, y, 0.102)
  const jewel = (scale, c, d) =>
    add(
      new T.OctahedronGeometry(1).scale(0.23 * scale, 0.152 * scale, 0.13 * scale).translate(x, h, z + d),
      c,
    )
  jewel(1.22, trim, 0)
  jewel(0.82, tier ? stone : dark, 0.083)
  if (tier >= 2)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < tier - 1; i++) {
        const height = 0.18 + i * 0.068
        const p = point(sign * (0.37 + i * 0.165), y + 0.061, 0.067)
        add(
          new T.OctahedronGeometry(1)
            .scale(0.098, height, 0.089)
            .rotateZ(-sign * 0.62)
            .translate(...p),
          trim,
        )
      }
      if (cap && tier >= 3)
        add(
          new T.ConeGeometry(0.145, 0.36 + (tier - 3) * 0.21, 6)
            .rotateZ(-sign * 0.47)
            .translate(sign * 0.49, 1.04, 0),
          trim,
        )
    }
  return parts
}
