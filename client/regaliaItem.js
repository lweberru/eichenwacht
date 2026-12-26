import * as T from './vendor/three.module.min.js'
import { ornament, regaliaMesh } from './avatarRegalia.js'
import { finishes } from './plates.js'
import { weaponTemplate } from './realisticHero.js'
import { combatModels, gradedWeapon } from './weaponGrades.js'

const dimensions = {
  armor: [1, 2.24, 0.71],
  bracers: [0.55, 1.92, 0.59],
  boots: [0.46, 1.75, 0.51],
  legs: [0.55, 2.2, 0.63],
  shoulders: [1, 1.28, 1.02],
  gorget: [1, 0.79, 0.92],
  helm: [1, 1, 1.12],
  amulet: [1, 1.19, 1],
  ring: [1, 1, 1],
}
const { sin, cos, PI } = Math

// The inspection meshes share no geometry or materials with animated cloth.
// A continuous parameterisation keeps the embroidery on the pleats.
function mantle(tier) {
  const [base, trim, dark, gem] = finishes[tier]
  const parts = []
  function cloth(u, t, lift = 0) {
    const fold = sin(u * PI * (3 + tier / 2) + 0.5 * t)
    const hem = [0, 0.13, 0.19, 0.35, 0.46][tier]
    const edge = (0.5 + 0.5 * cos(u * PI * tier)) ** 2
    return new T.Vector3(
      u * (0.49 + 0.6 * t + 0.064 * tier * sin(t * PI)),
      1.48 - t * 2.8 - edge * hem * t ** 4 - 0.13 * u ** 2 * (1 - t),
      fold * (0.062 + 0.075 * t) + 0.21 * (1 - u ** 2) + 0.26 * t * t + lift,
    )
  }
  function panel(top, bottom, lift, dye) {
    const g = new T.PlaneGeometry(1, 1, 72, 22)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = 2 * p.getX(i)
      const t = top + (bottom(u) - top) * (0.5 - p.getY(i))
      p.setXYZ(i, ...cloth(u, t, lift).toArray())
    }
    g.computeVertexNormals()
    parts.push([g, dye])
  }
  function lace(fn, width, dye) {
    const path = Array.from({ length: 65 }, (_, i) => fn(i / 64))
    parts.push([new T.TubeGeometry(new T.CatmullRomCurve3(path), 80, width, 5), dye])
  }
  panel(0, () => 1, 0, [0x43523d, 0x206249, 0x244979, 0x442669, 0x831624][tier])
  for (const sign of [-1, 1]) lace((t) => cloth(sign, t), 0.025, trim)
  lace((t) => cloth(2 * t - 1, 1), 0.028, trim)
  if (tier) {
    const cut = (u) => 0.14 + (1 - Math.abs(u)) * (0.11 + 0.055 * tier)
    panel(0, cut, 0.068, dark)
    lace((t) => cloth(2 * t - 1, cut(2 * t - 1), 0.074), 0.035, trim)
    for (const sign of [-1, 1]) {
      const p = cloth(sign * 0.61, 0.08, 0.14)
      parts.push([new T.TorusGeometry(0.126, 0.035, 6, 18).translate(...p.toArray()), trim])
      parts.push([new T.IcosahedronGeometry(0.115).translate(...p.toArray()), gem])
    }
  }
  if (tier >= 2) {
    for (const sign of [-1, 1]) lace((t) => cloth(sign * (0.86 + 0.04 * sin(t * 27)), t, 0.041), 0.014, trim)
    for (let i = -tier; i <= tier; i++) {
      const p = cloth(i / tier, 1)
      parts.push([
        new T.OctahedronGeometry(1).scale(0.068, 0.15, 0.068).translate(p.x, p.y - 0.12, p.z),
        trim,
      ])
    }
  }
  if (tier >= 3) {
    const n = tier === 4 ? 8 : 5
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * PI) / n
      const length = i % 2 ? 0.11 : 0.21
      const p = cloth(0, 0.56, 0.15)
      parts.push([
        new T.OctahedronGeometry(1)
          .scale(0.065, length, 0.046)
          .translate(0, length, 0)
          .rotateZ(a)
          .translate(...p.toArray()),
        i % 2 ? base : trim,
      ])
    }
    parts.push([new T.IcosahedronGeometry(0.12).translate(...cloth(0, 0.56, 0.19).toArray()), gem])
  }
  return parts
}

// Extra stone settings belong to the close-up only. The existing base
// mesh remains shared with the finger or neck fitting in the world.
function setting({ slot, tier, boss, glow }) {
  const ring = slot === 'ring'
  const [, trim, dark, stone] = finishes[Math.min(tier, 4)]
  const parts = []
  const radius = ring ? 0.68 : 0.95
  const depth = ring ? 0.88 : 0.06
  const rays = { dragon: 7, golem: 4, troll: 3, wyrm: 9, orcChief: 5, drake: 6, bear: 8, treant: 12 }
  const n = rays[boss] || [0, 3, 4, 6, 8][tier]
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n + PI
    const l = (i % 2 ? 0.16 : 0.24) + tier * 0.03
    for (const [k, dye] of [
      [1, trim],
      [0.72, dark],
      [0.45, glow || stone],
    ]) {
      const g = new T.OctahedronGeometry(1)
        .scale(k * 0.153, l * k, 0.083)
        .translate(0, radius + l * 0.48, depth + 0.16 * (1 - k))
        .rotateZ(a)
      parts.push([g, dye])
    }
    if (tier >= 3) {
      const loop = new T.TorusGeometry(l * 0.46, 0.031, 6, 16)
        .translate(0, radius + l * 0.41, depth - 0.042)
        .rotateZ(a + PI / n)
      parts.push([loop, trim])
    }
  }
  if (ring && tier >= 2)
    for (const sign of [-1, 1])
      parts.push([new T.TorusGeometry(0.84, 0.059, 6, 32).rotateX(PI / 2).translate(0, 0.17 * sign, 0), trim])
  return parts
}

export async function regaliaItem(v) {
  const { slot, tier } = v
  if (Object.hasOwn(combatModels, slot)) {
    const tpl = await weaponTemplate(slot)
    if (!tpl) throw Error('Missing template ' + slot)
    return gradedWeapon(tpl, slot, tier)
  }
  if (slot === 'cloak') {
    const group = new T.Group()
    group.add(ornament('mantle' + tier, () => mantle(tier)))
    return group
  }
  const part = regaliaMesh(v),
    group = new T.Group()
  part.scale.set(...dimensions[slot])
  if (tier && (slot === 'ring' || slot === 'amulet'))
    part.add(ornament('setting' + slot + tier + (v.boss || ''), () => setting(v)))
  group.add(part)
  if (['legs', 'boots', 'bracers'].includes(slot)) {
    // Wing tips and horns must clear the matching piece even at the widest grade.
    const bounds = new T.Box3().setFromObject(part, true)
    part.position.x = 0.035 - bounds.min.x
    const other = part.clone()
    other.position.x *= -1
    group.add(other)
  }
  return group
}
