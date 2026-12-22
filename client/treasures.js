import * as T from './vendor/three.module.min.js'

// The lid follows a barrel vault. The hoops run along the same curve as
// the lid so there are no gaps between the riveted fittings and the oak.
export function strongbox(cache, { shape, box, cyl, beam }) {
  const brass = cache ? 0xf2bc60 : 0xb88245, steel = 0x38414a
  const oak = cache ? 0x92502a : 0x674029
  box(0x291e1a, 0, 0.32, 0, 1.16, 0.54, 0.71)
  for (let i = 0; i < 4; i++) {
    box(i % 2 ? oak : 0x663925, 0, 0.15 + i * 0.126, 0, 1.19, 0.12, 0.74)
  }
  cyl(oak, 0, 0.55, 0, 0.36, 1.18, 1, 24, 0, 0, Math.PI / 2)
  for (const y of [0.09, 0.55]) {
    box(steel, 0, y, 0, 1.25, 0.086, 0.78)
    box(brass, 0, y + 0.024, 0, 1.258, 0.018, 0.788)
  }
  for (let j = 0; j < 12; j++) {
    const a = (j + 0.5) * Math.PI / 12
    box(j % 2 ? 0xa95e31 : oak, 0, 0.55 + Math.sin(a) * 0.36, Math.cos(a) * 0.36,
      1.19, 0.095, 0.027, -a)
  }
  for (const sign of [-1, 1]) {
    for (const x of [0.537, 0.33]) {
      const px = sign * x
      cyl(steel, px, 0.55, 0, 0.389, 0.078, 1, 24, 0, 0, Math.PI / 2)
      box(steel, px, 0.32, 0, 0.078, 0.51, 0.788)
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 9
        cyl(brass, px, 0.55 + 0.39 * Math.sin(a), 0.39 * Math.cos(a), 0.02, 0.02, 0.77, 7, Math.PI / 2 - a)
      }
      for (const z of [-0.4, 0.4]) for (const y of [0.13, 0.42])
        cyl(brass, px, y, z, 0.022, 0.017, 1, 7, Math.PI / 2)
    }
    const x = sign * 0.62
    for (const z of [-0.121, 0.121]) beam(steel, x, 0.39, z, x * 1.067, 0.27, z, 0.039)
    beam(brass, x * 1.067, 0.27, -0.13, x * 1.067, 0.27, 0.13, 0.048)
  }
  box(brass, 0, 0.51, 0.4, 0.237, 0.24, 0.04, 0, 0, Math.PI / 4)
  box(steel, 0, 0.51, 0.424, 0.18, 0.18, 0.029, 0, 0, Math.PI / 4)
  shape('hasp', () => new T.TorusGeometry(1, 0.24, 6, 16), brass, 0, 0.53, 0.452, 0.061, 0.073, 0.061)
  box(brass, 0, 0.424, 0.456, 0.154, 0.141, 0.069)
  cyl(0x241d19, 0, 0.441, 0.494, 0.024, 0.01, 1, 8, Math.PI / 2)
  box(0x241d19, 0, 0.41, 0.494, 0.023, 0.046, 0.011)
}

// Mineral seams follow the actual strata of each outcrop. Keep the same
// fractured surface when depleted, with the bright inclusions removed.
export function ironVein(variant, depleted, { shape, lump, random }) {
  const stone = [0x515362, 0x454451, 0x645c5a, 0x353841]
  for (let i = 0; i < 5; i++) {
    const a = i * 1.77 + variant
    const x = i ? Math.cos(a) * 0.64 : 0, z = i ? Math.sin(a) * 0.54 : 0
    const w = i ? 0.38 + random() * 0.17 : 0.75
    const h = (i ? 0.41 + random() * 0.47 : 1.16) * (depleted ? 0.24 : 1)
    const surface = (u, v) => {
      const angle = u * Math.PI * 2, t = v * 1.98 - 0.41
      const r = Math.pow(Math.max(0, Math.cos(t)), 0.69) *
        (0.95 + 0.08 * Math.cos(5 * angle + i) + 0.068 * Math.sin(3 * angle - v * 9 + variant))
      return [r * Math.sin(angle) + 0.18 * v, Math.sin(t) + r * Math.cos(angle + a) * 0.23, r * Math.cos(angle)]
    }
    shape('strata-' + variant + '-' + i, () => {
      const geo = new T.PlaneGeometry(1, 1, 16, 8).toNonIndexed()
      const { position, uv } = geo.attributes
      const tone = []
      for (let j = 0; j < position.count; j++) {
        const u = uv.getX(j), v = uv.getY(j)
        position.setXYZ(j, ...surface(u, v))
        tone.push(0.55 + 0.56 * v + 0.09 * Math.sin(v * 26 + Math.cos(u * 18)))
      }
      geo.setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
      geo.computeVertexNormals()
      return geo
    }, stone[(i + variant) % 4], x, 0, z, w, h, w * 0.84)
    if (depleted || i > 2) continue
    // Branching seams of hematite and oxidised edges, embedded into the rock.
    for (let band = 0; band < 3; band++) {
      const oxide = band === 0, seam = band === 2
      shape('hematite-' + [variant, i, band].join('/'), () => {
        const geo = new T.PlaneGeometry(1, 1, 64, 3).toNonIndexed()
        const { position, uv } = geo.attributes
        const tone = []
        for (let j = 0; j < position.count; j++) {
          const u = uv.getX(j), v = uv.getY(j), a = u * 2 * Math.PI
          const line = 0.62 + 0.12 * Math.sin(2 * a + i) + 0.028 * Math.cos(7 * a + variant) + 0.017 * Math.cos(25 * a)
          const wide = (oxide ? 0.092 : seam ? 0.032 : 0.057) * (1.1 + 0.51 * Math.sin(9 * a) + 0.31 * Math.cos(17 * a))
          const [sx, sy, sz] = surface(u, line + wide * (v - 0.5) + (seam ? Math.sin(a * 3) * 0.096 : 0))
          const relief = 1.002 + 0.013 * band + Math.sin(v * Math.PI) * (0.023 + 0.015 * Math.sin(23 * a))
          position.setXYZ(j, sx * relief, sy * relief, sz * relief)
          tone.push(0.52 + 0.46 * v + 0.38 * Math.sin(a * 21))
        }
        geo.setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
        geo.computeVertexNormals()
        return geo
      }, oxide ? 0x994827 : seam ? 0xe9c392 : 0xacbdcd, x, 0, z, w, h, w * 0.84)
    }
  }
  for (let j = 0; j < 28; j++) {
    const a = j * 2.4, r = 0.082 + random() * 0.105
    lump(stone[j % 4], Math.sin(a) * (0.85 + random() * 0.32), 0.026, Math.cos(a) * 0.94, r, r * 0.8, r, a)
  }
}
