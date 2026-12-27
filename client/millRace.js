import * as T from './vendor/three.module.min.js'
import { study } from './architectureKit.js'
import { brookGeometry, brookMaterial } from './brooks.js'
import { grain } from './surfaces.js'

// Only scenery. Lichtfurt's level west quarter has a piped crossing beneath the coach road.
// Positive Z follows the paddles at the bottom of the wheel.
const wheelX = -19.04,
  wheelZ = -5.15
const reaches = [
  [-16.87, -1.69],
  [3.1, 10.43],
]
function centre(z) {
  const u = Math.max(0, Math.min(1, (-9 - z) / 6))
  if (u) return wheelX + 0.91 * u * u * (3 - 2 * u)
  return z <= 3.1 ? wheelX : wheelX + 0.48 * Math.sin(((z - 3.1) * Math.PI) / 7.33) ** 2
}
const level = (z) => 0.136 - 0.004 * (z - wheelZ)

export function atMillRace(x, z) {
  return (
    x > -20.2 && x < -17 && reaches.some(([a, b]) => z >= a - 0.4 && z <= b + 0.4) && Math.abs(x - centre(z)) < 0.96
  )
}

function channel(start, end) {
  return {
    length: end - start,
    fall: wheelZ - start,
    point: (d, offset = 0) => ({ x: centre(start + d) + offset, z: start + d }),
    height: level,
    speed: (d) => 0.91 + 0.58 * Math.exp(-0.32 * (start + d - wheelZ) ** 2),
    width: () => 0.65,
  }
}

function masonry({ box, turn }, sections) {
  const stone = [0x887e6b, 0x776b5a, 0x948b78, 0x787965, 0x726958]
  for (const [a, b] of sections) {
    const n = Math.ceil((b - a) / 0.57)
    for (let i = 0; i < n; i++) {
      const p = a + (i * (b - a)) / n,
        q = a + ((i + 1) * (b - a)) / n
      const dx = centre(q) - centre(p),
        z = (q + p) * 0.5,
        x = (centre(p) + centre(q)) * 0.5
      const angle = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(dx, q - p))
      const len = Math.hypot(dx, q - p)
      const h = level(z)
      // Dark stream bed under the translucent surface, with capped stone banks.
      box(x, (h - 0.079) * 0.5, z, 1.22, h + 0.015, len + 0.05, 0x343930, 2, angle)
      for (const s of [-1, 1]) {
        const top = h + 0.067 + 0.011 * Math.sin(i * 37 + s)
        box(x + s * 0.645, top * 0.5 - 0.04, z, 0.176, top + 0.08, len + 0.015, stone[(i * 3 + s + 5) % 5], 2, angle)
      }
    }
    for (const z of [a, b]) {
      const x = centre(z),
        y = level(z),
        sign = z === a ? 1 : -1
      if (z === reaches[0][0]) {
        // Stone spring under the north wall. Recess the iron bars behind the arch.
        for (let i = -6; i <= 6; i++) {
          const r = (i * Math.PI) / 13
          box(
            x + 0.65 * Math.sin(r),
            y + 0.12 + 0.65 * Math.cos(r),
            z,
            0.306,
            0.24,
            0.64,
            stone[(i + 6) % 5],
            2,
            turn(-r),
          )
        }
        for (const s of [-1, 1]) box(x + s * 0.65, y * 0.5, z, 0.24, y + 0.28, 0.64, stone[1], 2)
        for (let i = -6; i <= 6; i++) {
          const h = y + 0.14 + Math.sqrt(0.6 ** 2 - (i * 0.09) ** 2)
          box(x + i * 0.09, h / 2, z - 0.05, 0.095, h, 0.16, 0x0d1315)
          if (i % 2 === 0) box(x + i * 0.09, h / 2, z + 0.09, 0.035, h, 0.036, 0x463831)
        }
      } else {
        // Low stone lintels with an iron grate at each mouth. No geometry on the carriageway.
        box(x, y * 0.5, z, 1.27, y + 0.16, 0.17, 0x121819)
        box(x, y + 0.109, z, 1.56, 0.084, 0.38, stone[2], 2)
        // The grate extends over the water so the buried passage reads from above too.
        for (const dz of [0.2, 0.65]) box(x, y + 0.057, z + sign * dz, 1.34, 0.056, 0.055, 0x392f29)
        for (let i = -5; i <= 5; i++) box(x + 0.107 * i, y + 0.047, z + sign * 0.423, 0.037, 0.046, 0.452, 0x514139)
        for (let i = -4; i <= 4; i++) box(x + 0.12 * i, y * 0.5, z + sign * 0.115, 0.035, y + 0.16, 0.046, 0x49382c)
        for (const s of [-1, 1]) box(x + s * 0.65, y * 0.5, z, 0.225, y + 0.16, 0.45, stone[1], 2)
      }
    }
  }
}

export function millRace(shared, miniature = false) {
  // The standalone building on the gallery plinth only shows its own part of the canal.
  const sections = miniature ? [[wheelZ - 3.32, wheelZ + 3.32]] : reaches
  const uniforms = shared || { grain: { value: grain() }, time: { value: 0 }, daylight: { value: 1 } }
  const root = study((kit) => masonry(kit, sections), true)
  const material = brookMaterial(uniforms)
  for (const reach of sections) root.add(new T.Mesh(brookGeometry(channel(...reach), []), material))
  if (!shared)
    root.updateTown = (time, night = 0) => {
      uniforms.time.value = time
      uniforms.daylight.value = 1 - 0.7 * night
    }
  root.disposeTown = () => {
    for (const m of root.children) m.geometry.dispose()
    material.dispose()
  }
  return root
}
