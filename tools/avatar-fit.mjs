// Bake the actual surface landmarks once. The browser only reads a compact
// row of millimetres, even when ten different heroes arrive in the same frame.
import { readFileSync, writeFileSync } from 'node:fs'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { Vector3, Box3 } from '../client/vendor/three.module.min.js'
import { bodyVariant } from '../client/portrait.js'

const loader = new GLTFLoader().register((parser) => ({
  name: 'geometry-only',
  beforeRoot() {
    for (const mat of parser.json.materials) delete mat.pbrMetallicRoughness?.baseColorTexture
  },
}))

const center = (points) => {
  if (!points.length) throw Error('Empty section')
  return new Box3().setFromPoints(points).getCenter(new Vector3())
}
const max = (points, axis) => Math.max(...points.map((p) => p[axis]))
const min = (points, axis) => Math.min(...points.map((p) => p[axis]))

function measure(scene, key, variant, race) {
  const female = key.endsWith('-f')
  const height = female ? 2300 : 2400
  const joint = (name) => scene.getObjectByName(name).getWorldPosition(new Vector3()).multiplyScalar(1000)
  const points = []
  scene.traverse((m) => {
    if (!m.isSkinnedMesh) return
    const { position, skinIndex } = (variant ? bodyVariant(m.geometry) : m.geometry).attributes
    const names = m.skeleton.bones.map((b) => b.name)
    for (let i = 0; i < position.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i)
      p.y++
      p.multiplyScalar(height / 2)
      p.bone = names[skinIndex.getX(i)]
      points.push(p)
    }
  })
  // Fingers and sleeves do not always follow the centres of the donor bones.
  // Intersect each glove independently, excluding nearby belts and pouches.
  const arm = points.filter((p) => /arm|hand|index|middle|pinky|ring|thumb/.test(p.bone))
  const hands = [],
    cuffs = [],
    boots = []
  let ring
  const shoulder = joint('upperarm_l').y
  const elbow = joint('lowerarm_l').y
  const knee = joint('calf_l').y
  const wrist = []
  for (const side of [-1, 1]) {
    const glove = arm.filter((p) => p.x * side > height * 0.155 && !p.bone.includes('arm'))
    const top = max(glove, 'y'),
      bottom = min(glove, 'y')
    const section = (t) => glove.filter((p) => Math.abs(p.y - (bottom + (top - bottom) * t)) < 22)
    const palm = center(section(0.53))
    hands.push(...palm.toArray())
    wrist.push(top)
    if (side > 0) {
      const fingers = section(0.23)
      ring = center(fingers)
      ring.x = max(fingers, 'x') - (race >= 2 ? 19 : 14)
    }
    const cuff = arm.filter(
      (p) => p.x * side > height * 0.12 && Math.abs(p.y - (0.4 * elbow + 0.6 * top)) < 27,
    )
    const shin = points.filter(
      (p) => p.x * side > 0 && Math.abs(p.y - knee * 0.36) < 28 && /foot|calf/.test(p.bone),
    )
    for (const [section, list] of [
      [cuff, cuffs],
      [shin, boots],
    ]) {
      const anchor = center(section)
      anchor.z = max(section, 'z') + 13
      list.push(...anchor.toArray())
    }
  }
  const brow = height * [0.047, 0.047, 0.061, 0.055][race]
  const scalp = points.filter((p) => Math.abs(p.y - height + brow) < height * 0.014)
  const forehead = scalp.filter((p) => Math.abs(p.x) < height * 0.033)
  const front = max(forehead, 'z'),
    back = min(forehead, 'z')
  const mid = (front + back) / 2
  // Exclude ears, but leave room over hoods and the rear of the skull.
  const temples = scalp.filter(
    (p) =>
      Math.abs(p.z - mid) < height * 0.027 && Math.abs(p.x) < height * [0.079, 0.066, 0.099, 0.071][race],
  )
  const width = Math.max(max(temples, 'x'), -min(temples, 'x')) + 9
  const mantle = points.filter((p) => Math.abs(p.y - shoulder) < 110)
  const across = (max(mantle, 'x') - min(mantle, 'x')) * 0.5
  const spine = min(
    mantle.filter((p) => Math.abs(p.x) < across * 0.54),
    'z',
  )
  const chest = points.filter(
    (p) => Math.abs(p.x) < height * 0.124 && height - p.y > height * 0.124 && height - p.y < height * 0.43,
  )
  function surface(x, y, margin = 16) {
    let z = 0
    for (const p of chest) {
      const d = Math.hypot(p.x - x, p.y - y)
      z = Math.max(z, p.z - 0.85 * Math.max(0, d - margin))
    }
    return z
  }
  const fall = height * (1 - [0.245, 0.245, 0.316, 0.264][race])
  const span = height * [0.072, 0.072, 0.1, 0.085][race]
  const chain = []
  for (let i = -6; i <= 6; i++) {
    const x = (span * i) / 6
    const y = fall + (shoulder + height * 0.03 - fall) * Math.abs(i / 6) ** 1.32
    chain.push(...[x, y, surface(x, y) + height * 0.008])
  }
  const runeY = fall - height * 0.074
  const row = [
    brow,
    width,
    mid,
    (front - back) / 2 + height * 0.009,
    shoulder,
    across,
    spine,
    elbow,
    (wrist[0] + wrist[1]) / 2,
    knee,
    ...hands,
    ...cuffs,
    ...boots,
    ...ring.toArray(),
    runeY,
    surface(0, runeY, 60) + 24,
    ...chain,
  ]
  if (!row.every(Number.isFinite)) throw Error('Invalid landmarks ' + key)
  return row.map(Math.round)
}

const rows = []
for (const [race, prefix] of ['', 'elf-', 'dwarf-', 'orc-'].entries())
  for (const role of ['knight', 'mage', 'ranger'])
    for (const suffix of ['', '-f']) {
      const key = prefix + role + suffix
      const data = readFileSync(new URL('../client/art/avatars/hero-' + key + '.glb', import.meta.url))
      const { scene } = await loader.parseAsync(Uint8Array.from(data).buffer, '')
      scene.updateMatrixWorld(true)
      for (const variant of suffix ? [false] : [false, true]) {
        const name = key + (variant ? '-alt' : '')
        rows.push(
          '  ' + JSON.stringify(name) + ': ' + JSON.stringify(measure(scene, key, variant, race)) + ',',
        )
      }
    }
const result =
  '// Generated by node tools/avatar-fit.mjs · bind pose, millimetres\nexport const measurements = {\n' +
  rows.join('\n') +
  '\n}\n'
const dest = new URL('../client/avatarMeasurements.js', import.meta.url)
if (process.argv.includes('--check')) {
  if (readFileSync(dest, 'utf8') !== result)
    throw Error('Run node tools/avatar-fit.mjs after changing the body models')
} else writeFileSync(dest, result)
