import { plates } from './plates.js'
import * as T from './vendor/three.module.min.js'
import { hairpiece } from './portrait.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'

const { sin, cos, PI } = Math
const circle = PI * 2
const vector = (x, y, z) => new T.Vector3(x, y, z)
const trim = [0xce9253, 0xd4a15b, 0xe6f7ff, 0xb9a7cd, 0xffdb82, 0xdfb07c]
const metal = [0x67533f, 0x455b67, 0x5d829d, 0x463750, 0xb47731, 0x58372d]
const jewel = [0xffa43e, 0x41ce93, 0x4edfff, 0xcb75ff, 0xff6146, 0xff708d]
const alloy = new T.MeshStandardMaterial({
  vertexColors: true, metalness: 0.46, roughness: 0.37, side: T.DoubleSide,
})
const designs = new Map()
const fittings = new WeakMap()

// Keep the fluting, inlay and rivets in the same mesh. The five designs can
// share geometry across all bodies, and only the transform varies per head.
function craft(parts) {
  const surfaces = []
  for (const [source, color] of parts) {
    const shape = source.index ? source.toNonIndexed() : source
    shape.deleteAttribute('uv')
    const p = shape.getAttribute('position')
    const rgb = new Float32Array(p.count * 3)
    const dye = new T.Color(color)
    for (let i = 0; i < p.count; i++) {
      const patina = 0.95 + 0.05 * sin(p.getY(i) * 92 + p.getX(i) * 53 + p.getZ(i) * 24)
      rgb.set([patina * dye.r, patina * dye.g, patina * dye.b], i * 3)
    }
    shape.setAttribute('color', new T.BufferAttribute(rgb, 3))
    surfaces.push(shape)
  }
  return mergeGeometries(surfaces)
}

export function ornament(key, build) {
  if (!designs.has(key)) designs.set(key, craft(build()))
  return new T.Mesh(designs.get(key), alloy)
}

// Sweep a curved profile around the brow. The last row may form a scalloped
// edge, a ridge at the crown or a short skirt over the back of the head.
export function profile(rows, contour, sides = 48) {
  const surface = new T.BufferGeometry(), vertices = [], faces = []
  for (const [j, [radius, y]] of rows.entries()) {
    for (let i = 0; i < sides; i++) {
      const a = circle * i / sides
      vertices.push(...contour(a, radius, y))
      if (!j) continue
      const first = (j - 1) * sides
      const l = first + i, r = first + (i + 1) % sides
      faces.push(l, r, r + sides, l, r + sides, l + sides)
    }
  }
  surface.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  surface.setIndex(faces)
  surface.computeVertexNormals()
  return surface
}

const bead = (size, x, y, z) => new T.SphereGeometry(size, 8, 5).translate(x, y, z)
const gem = (x, y, z) => new T.OctahedronGeometry(1).scale(0.098, 0.167, 0.068).translate(x, y, z)
const tube = (points, width) => new T.TubeGeometry(new T.CatmullRomCurve3(points), points.length * 3, width, 6)

function headgear(tier) {
  const crown = tier === 4, cowl = tier === 0, frost = tier === 2, ash = tier === 3
  const gold = trim[tier], base = metal[tier]
  const arc = (a) => -0.15 * sin(a) ** 2 + 0.05 * cos(a)
  const rim = (a, r, y) => [sin(a) * r, y + arc(a), cos(a) * r]
  const parts = [
    [profile([[0.95, -0.04], [1, -0.04], [1.01, 0.15], [0.96, 0.16]], rim), base],
    [profile([[0.99, -0.06], [1.026, -0.04], [1.025, 0], [1, 0.014]], rim), gold],
    [profile([[1.005, 0.12], [1.03, 0.15], [1, 0.18], [0.96, 0.18]], rim), gold],
  ]
  if (crown) {
    const points = (a, r, y) => {
      const peak = (0.5 + 0.5 * cos(a * 10)) ** 4
      return rim(a, r, y + peak * (0.44 + 0.18 * cos(a)))
    }
    parts.push(
      [profile([[0.99, 0.16], [1.015, 0.27]], (a, r, y) => y < 0.2 ? rim(a, r, y) : points(a, r, y), 120), base],
      [profile([[1.015, 0.255], [1.032, 0.29], [0.97, 0.29]], points, 120), gold],
    )
    for (let i = 0; i < 10; i++) {
      const a = i * circle / 10
      parts.push([bead(0.058, sin(a), arc(a) + 0.28, cos(a)), i % 2 ? 0x8be4c2 : 0xffe6a3])
    }
  } else {
    // Keep the temples open for the elf ears. The guard helmets have a
    // swept back, with cheek pieces set well outside the eyes and jaw.
    const shell = (a, r, y) => {
      const ridge = (frost ? 0.045 : 0.018) * cos(12 * a) * sin(y * PI)
      return [sin(a) * (r + ridge), y + arc(a) * r, cos(a) * (r + ridge) - y * y * 0.17]
    }
    parts.push([profile([[1, 0], [1, 0.22], [0.94, 0.5], [0.79, 0.74], [0.48, 0.93], [0.18, 1.02], [0, 1.04]], shell),
      cowl ? 0x777e81 : base])
    const skirt = (a, r, y) => {
      const cover = Math.max(0, -cos(a)) ** 0.7
      const temple = Math.exp(-((Math.abs(cos(a) - 0.49) * 5) ** 2))
      const depth = 1 + (r - 1) * (cover - temple * 0.34)
      return [sin(a) * depth, arc(a) + y * (0.04 + cover * (cowl ? 2 : 1.1) +
        temple * (cowl ? 0.87 : frost ? 0.63 : 1.04)), cos(a) * depth]
    }
    parts.push(
      [profile([[1.15, -1], [1.04, -0.68], [1.01, -0.35], [0.99, 0.04]], skirt, 80), cowl ? 0x334638 : base],
      [profile([[1.15, -1], [1.17, -0.98], [1.14, -0.93]], (a, r, y) => {
        const [x, h, z] = skirt(a, r, y)
        return [x * 1.018, h, z * 1.018]
      }, 80), cowl ? 0x8b643f : gold],
    )
    if (!cowl) {
      parts.push([tube([
        vector(0, 0.16, 1.02), vector(0, 0.63, 0.86), vector(0, 0.99, 0.34), vector(0, 1.06, -0.24),
        vector(0, 0.84, -0.83), vector(0, 0.14, -1),
      ], 0.04), gold])
    }
    if (ash || frost) {
      for (const sign of [-1, 1]) {
        const height = ash ? 1.08 : 0.8
        parts.push([profile([[0.16, 0], [0.19, 0.09], [0.14, 0.26], [0.1, 0.53], [0.06, 0.76], [0, 1]],
          (a, r, u) => [
            sign * (0.86 + 0.56 * sin(u * 1.96)) + sin(a) * r * (ash ? 1 : 0.52),
            0.25 + u * height, cos(a) * r * (ash ? 1 : 1.8) - u * u * 0.75,
          ], 14), gold])
      }
    }
  }
  for (let i = 1; i < 20; i++) {
    const a = i * circle / 20
    parts.push([bead(0.036, ...rim(a, 1.016, 0.062)), gold])
  }
  if (!cowl) {
    parts.push([gem(0, 0.11, 1.025).scale(1.38, 1.38, 1), gold], [gem(0, 0.15, 1.066), jewel[tier]])
  }
  return parts
}

function pendant(tier) {
  const edge = new T.TorusGeometry(0.89, 0.115, 6, 24)
  const stone = new T.IcosahedronGeometry(0.78, 1).scale(1, 1, 0.56)
  const loop = new T.TorusGeometry(0.22, 0.084, 6, 12).translate(0, 1.14, 0)
  const cuts = 4 + tier * 2
  const parts = [[edge, trim[tier]], [stone, jewel[tier]], [loop, trim[tier]]]
  for (let i = 0; i < cuts; i++) {
    const a = i * circle / cuts
    parts.push([bead(0.137, cos(a) * 0.78, sin(a) * 0.78, 0.16), trim[tier]])
  }
  return parts
}

function signet(tier, glow) {
  const band = new T.TorusGeometry(0.78, 0.22, 8, 20).rotateX(PI / 2)
  const bezel = new T.CylinderGeometry(0.62, 0.8, 0.37, 8).rotateX(PI / 2).translate(0, 0, 0.75)
  const stone = new T.IcosahedronGeometry(0.55).scale(1, 1, 0.62).translate(0, 0, 1)
  const parts = [[band, metal[tier]], [bezel, trim[tier]], [stone, glow || jewel[tier]]]
  if (tier > 0) {
    const points = glow ? 5 + glow % 8 : 3 + tier
    const radius = 0.53 + tier * 0.024
    parts.push([new T.TorusGeometry(radius, 0.055, 5, points * 2).translate(0, 0, 0.96), trim[tier]])
    for (let i=0; i<points; i++) {
      const a=i*circle/points
      parts.push([new T.OctahedronGeometry(0.055+0.021*tier).translate(radius*sin(a),radius*cos(a),1), i%2 ? trim[tier] : glow || jewel[tier]])
    }
  }
  return parts
}

export function regaliaMesh({slot, tier, glow = 0}) {
  if (slot === 'ring') return ornament('ring' + tier + ':' + glow, () => signet(tier, glow))
  if (slot === 'amulet') return ornament('amulet' + tier, () => pendant(tier))
  if (slot === 'helm') return ornament('helm' + tier, () => headgear(tier))
  return ornament(slot + tier, () => plates(slot, tier))
}

// The rig exporter stores the A pose in [-1, 1] from sole to crown. Sample
// it once per shared GLB in thousandths of body height, before animation.
// The donor finger bones alone can be several centimetres off the glove.
function measure(model, race) {
  const skin = []
  model.traverse((part) => {
    if (part.isSkinnedMesh) skin.push(part.geometry)
  })
  if (!skin.length) return
  const key = skin[0]
  if (fittings.has(key)) return fittings.get(key)
  const dwarf = race === 2
  const brow = dwarf ? 61 : race === 3 ? 55 : 47
  const hand = [], chest = []
  let front = 0, back = 0
  for (const geometry of skin) {
    const attr = geometry.getAttribute('position')
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i) * 500, y = 500 - attr.getY(i) * 500, z = attr.getZ(i) * 500
      if (Math.abs(y - brow) < 14 && Math.abs(x) < 33) {
        front = Math.max(front, z)
        back = Math.min(back, z)
      }
      if (y > 130 && y < 410 && Math.abs(x) < 126) chest.push({ x, y, z })
      if (x > (dwarf ? 212 : 177) && y > 460 && y < 710) hand.push({ x, y, z })
    }
  }
  const surface = (x, y) => {
    let z = 0
    for (const p of chest) {
      const d = Math.hypot(p.x - x, p.y - y)
      z = Math.max(z, p.z - 0.8 * Math.max(0, d - 9))
    }
    return z
  }
  const chain = []
  const fall = dwarf ? 316 : race === 3 ? 264 : 245
  const width = dwarf ? 100 : race === 3 ? 85 : 72
  for (let i = -6; i <= 6; i++) {
    const u = Math.abs(i / 6), x = width * i / 6
    const y = fall - (dwarf ? 102 : 80) * u ** 1.32
    chain.push(vector(x, -y, surface(x, y) + 6))
  }
  const left = chain[0], right = chain.at(-1)
  chain.unshift(vector(-width, left.y - 20, -23), vector(-width, left.y + 9, left.z * 0.6))
  chain.push(vector(width, right.y + 9, right.z * 0.6), vector(width, right.y - 20, -23))
  const finger = new T.Box3()
  const tip = hand.reduce((best, p) => Math.max(best, p.y), 0)
  for (const p of hand) if (Math.abs(tip - 24 - p.y) < 9) finger.expandByPoint(vector(p.x, -p.y, p.z))
  const ring = finger.getCenter(vector())
  ring.x = finger.max.x - 7
  const runeY = fall + 74
  const fit = {
    brow, center: (front + back) / 2, depth: (front - back) / 2 + 10,
    ring, chain, chains: new Map(), rune: vector(0, -runeY, surface(0, runeY) + 8),
  }
  fittings.set(key, fit)
  return fit
}

export function attachRegalia({ model, race, female, tiers, relicGlow, bones, joint, attachWorld, inscription, hat, cut, hood }) {
  if (tiers.helm == null && tiers.amulet == null && tiers.ring == null && !inscription && !hat && !cut) return
  const fit = measure(model, race)
  if (!fit) return
  const unit = (female ? 2.3 : 2.4) / 1000
  function wear(name, bone, item, point, turn = 0) {
    const offset = point.clone().add(vector(0, 1000, 0)).multiplyScalar(unit).sub(joint(bone))
    item.name = name
    attachWorld(bones.get(bone), item, ...offset.toArray(), 0, turn)
  }
  if (hat || tiers.helm != null) {
    const cap = hat || ornament('helm' + tiers.helm, () => headgear(tiers.helm))
    cap.scale.set([66, 61, 90, 58][race], fit.brow + 17, fit.depth).multiplyScalar(unit)
    cap.castShadow = true
    wear(hat ? 'headdress' : 'helm', 'head', cap, vector(0, -fit.brow, fit.center))
  }
  if ([1, 2, 3].includes(cut) && (cut === 3 || (!hat && tiers.helm == null))) {
    wear('hairpiece', 'head', hairpiece(cut, fit, unit, race, hood), vector(0, hood && cut === 3 ? -18 : 0, fit.center))
  }
  if (tiers.amulet != null) {
    const tier = tiers.amulet
    const amulet = ornament('amulet' + tier, () => pendant(tier))
    const size = 14 + tier * 1.45
    amulet.scale.set(size, size * 1.19, size).multiplyScalar(unit)
    if (!fit.chains.has(tier)) fit.chains.set(tier, craft([[tube(fit.chain, 1.95), trim[tier]]]))
    const chain = new T.Mesh(fit.chains.get(tier), alloy)
    chain.scale.setScalar(unit)
    wear('chain', 'spine_03', chain, vector(0, 0, 0))
    wear('amulet', 'spine_03', amulet, fit.chain[8].clone().add(vector(0, -size * 1.35, 3)))
  }
  if (tiers.ring != null && Number.isFinite(fit.ring.x)) {
    const ring = ornament('ring' + tiers.ring + ':' + relicGlow, () => signet(tiers.ring, relicGlow))
    ring.scale.setScalar(unit * (race >= 2 ? 14 : 11))
    wear('ring', 'ring_01_l', ring, fit.ring, PI * 0.43)
  }
  if (inscription) wear('armorRune', 'spine_03', inscription, fit.rune)
}

// Draw the rune strokes directly. A missing Runic font otherwise produces
// an empty texture on some devices, even with working canvas support.
const paths = {
  ᚲ: [[12, -22, -13, 0, 12, 22]],
  ᚱ: [[-12, 22, -12, -22, 12, -9, -12, 2, 12, 22]],
  ᛁ: [[0, -22, 0, 22]],
  ᛇ: [[15, -10, 0, -22, 0, 22, -15, 10]],
  ᛉ: [[0, -22, 0, 22], [-16, -16, 0, 0, 16, -16]],
  ᛟ: [[-15, 22, 15, -5, 0, -22, -15, -5, 15, 22]],
  ᚨ: [[-13, 22, -13, -22, 13, -8], [-13, -5, 13, 9]],
  ᛜ: [[0, -22, 17, 0, 0, 22, -17, 0, 0, -22]],
}
export function drawInscription(ctx, [text, glow, ink]) {
  ctx.beginPath()
  for (const [index, rune] of text.split(' ').entries()) {
    const x = 128 + (index - 1) * 62
    for (const path of paths[rune]) {
      ctx.moveTo(x + path[0], 48 + path[1])
      for (let k = 2; k < path.length; k += 2) ctx.lineTo(x + path[k], 48 + path[k + 1])
    }
  }
  ctx.lineJoin = 'round'
  ctx.shadowColor = glow
  ctx.shadowBlur = 17
  ctx.strokeStyle = glow
  ctx.lineWidth = 9
  ctx.stroke()
  ctx.shadowBlur = 4
  ctx.strokeStyle = ink
  ctx.lineWidth = 4
  ctx.stroke()
}
