import * as T from './vendor/three.module.min.js'
import { woodAt, biome, bank } from './land.js'
import { ground } from './relief.js'

const { sin, cos, PI } = Math
const plumage = {
  jay: [0x38435c, 0x468fbe, 0xd19a75, 0xeee7d8],
  finch: [0x352d2b, 0xf7ba24, 0xbe4a2d, 0xf5dfaa],
  tit: [0x1c2d3b, 0x5586ae, 0xe6cc6e, 0xfffcde],
}
const material = new T.MeshLambertMaterial({ vertexColors: true })
const parts = new Map()
// Merge the ellipsoids in each moving part. Wings hinge at the shoulders,
// the longer primary feathers lag behind the shorter coverts.
function part(key, build) {
  if (!parts.has(key)) {
    const pos = [],
      rgb = [],
      normals = []
    build((color, x, y, z, w, h, d, pitch = 0, yaw = 0) => {
      const geo = new T.SphereGeometry(1, 9, 6)
      geo.scale(w, h, d).rotateX(pitch).rotateY(yaw).translate(x, y, z)
      const { position: p, normal } = geo.attributes,
        tone = new T.Color(color)
      for (const i of geo.index.array) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i))
        normals.push(normal.getX(i), normal.getY(i), normal.getZ(i))
        const light = 0.9 + 0.23 * normal.getY(i)
        rgb.push(tone.r * light, tone.g * light, tone.b * light)
      }
      geo.dispose()
    })
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    parts.set(key, geo)
  }
  return new T.Mesh(parts.get(key), material)
}

function songbird(type) {
  const [ink, blue, rust, cream] = plumage[type]
  const bird = part(type, (oval) => {
    oval(rust, 0, 0, 0, 0.068, 0.071, 0.149, -0.13)
    oval(cream, 0, -0.021, 0.003, 0.055, 0.061, 0.118, -0.18)
    oval(ink, 0, 0.033, -0.027, 0.058, 0.048, 0.119)
    oval(ink, 0, 0.058, 0.098, 0.064, 0.06, 0.073, -0.23)
    oval(rust, 0, 0.022, 0.104, 0.057, 0.046, 0.057)
    oval(0x362a23, 0, 0.047, 0.177, 0.019, 0.016, 0.047, 0.13)
    for (const s of [-1, 1]) {
      oval(cream, s * 0.046, 0.054, 0.096, 0.018, 0.024, 0.044, 0.18)
      oval(0x131320, s * 0.054, 0.063, 0.125, 0.011, 0.012, 0.013)
      oval(0xfffee2, s * 0.06, 0.068, 0.13, 0.004, 0.004, 0.004)
    }
    for (let i = -2; i <= 2; i++)
      oval(i === -2 || i === 2 ? cream : ink, 0.014 * i, 0.015, -0.174, 0.016, 0.008, 0.109, 0.04, -0.071 * i)
  })
  const wings = []
  for (const s of [-1, 1]) {
    const wing = part(type + '-wing', (oval) => {
      for (let j = 0; j < 7; j++)
        oval(j === 5 ? cream : ink, 0.017 + j * 0.024, 0, -0.045, 0.026, 0.008, 0.093 - j * 0.005, 0, -0.3)
      oval(blue, 0.085, 0.008, -0.004, 0.102, 0.018, 0.057, 0, 0.24)
      oval(blue, 0.076, 0.011, 0.019, 0.054, 0.022, 0.095, 0, 1.52)
      for (let j = 0; j < 4; j++) oval(ink, 0.11 + 0.011 * j, 0.024, -0.011, 0.003, 0.003, 0.029, 0, -0.06)
    })
    const tip = part(type + '-tip', (oval) => {
      for (let j = 0; j < 7; j++)
        oval(
          j === 4 ? cream : ink,
          0.103 - j * 0.009,
          0.002 - j * 0.001,
          0.023 - j * 0.019,
          0.015,
          0.006,
          0.136 - j * 0.006,
          0,
          1.83 + j * 0.077,
        )
      oval(blue, 0.048, 0.006, 0.008, 0.035, 0.01, 0.081, 0, 1.75)
    })
    wing.position.set(0.042 * s, 0.032, 0.03)
    wing.scale.x = s
    tip.position.set(0.147, 0, 0.001)
    wing.add(tip)
    bird.add(wing)
    wings.push({ s, wing, tip })
  }
  bird.name = type
  bird.scale.setScalar(type === 'jay' ? 1.25 : 1)
  bird.flap = (phase, effort) => {
    for (const { s, wing, tip } of wings) {
      wing.rotation.z = s * (0.11 + effort * 0.83 * sin(phase))
      tip.rotation.z = -0.12 + effort * 0.45 * sin(phase - 1.35)
    }
  }
  return bird
}

// Purely local scenery. Start near the player inside a named forest and fly
// continuous banked circuits. Follow the listener gradually, never the camera.
export function forestFlight(scene) {
  const birds = Object.keys(plumage).map(songbird)
  const flock = new T.Group()
  flock.visible = false
  flock.add(...birds)
  scene.add(flock)
  let center, wood, last
  return (p, t, hidden, weather, night, lite) => {
    const grove = !hidden && night < 0.58 && weather !== 'storm' && woodAt(p)
    flock.visible = !!grove
    if (!grove) {
      wood = null
      return
    }
    const dt = Math.max(0, Math.min(0.1, t - last || 0))
    last = t
    if (wood !== grove || Math.hypot(center.x - p.x, center.z - p.z) > 32) {
      center = { x: p.x, z: p.z }
      wood = grove
    }
    center.x += (p.x - center.x) * dt * 0.6
    center.z += (p.z - center.z) * dt * 0.6
    const snowy = biome(p.x, p.z) === 'frost'
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i],
        a = t * (0.51 + i * 0.086) + 2.25 * i
      const x = center.x + (8 + i) * sin(a),
        z = center.z + (5 + i) * cos(a)
      b.visible =
        (!lite || i !== 0) && (!snowy || b.name !== 'finch') && woodAt({ x, z }) === grove && bank(x, z) > 0
      if (!b.visible) continue
      const k = sin(2 * a + 0.6 * i)
      const height = 3.45 + 0.84 * i + 0.86 * k
      b.position.set(x, ground(x, z) + height, z)
      b.rotation.set(
        -0.21 * cos(2 * a + 0.6 * i),
        Math.atan2((8 + i) * cos(a), -(5 + i) * sin(a)),
        -0.25 - 0.19 * k,
        'YXZ',
      )
      const effort = T.MathUtils.smoothstep(cos(t * 2.7 + i * 2), -0.84, 0.17)
      b.flap(t * (29 + i * 2) + i, effort)
    }
    return birds
  }
}
