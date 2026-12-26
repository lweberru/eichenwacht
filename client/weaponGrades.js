import * as T from './vendor/three.module.min.js'
import { weaponOrnaments } from './weaponOrnaments.js'

export const combatModels = Object.freeze({
  archery: 'bow-ranger',
  blade: 'sword-knight',
  magic: 'staff-mage',
  axe: 'battle-axe',
  mace: 'war-mace',
  fencing: 'rapier',
  crossbow: 'crossbow',
  shield: 'shield-knight',
})

// Base textures still supply grain, wear and engraving. The two metal finishes
// tint different parts of the existing mesh, without an overlay or extra pass.
const finishes = [
  null,
  [0x73dd92, 0xffc674], // verdigris and brass
  [0x60baff, 0xd5f3ff], // blued steel and silver
  [0xc97bff, 0xffdb94], // amethyst and pale gold
  [0xff9a32, 0xffec94], // amber and gold
  [0xff4262, 0xffddbc], // ruby and rose gold
]
const { smoothstep } = T.MathUtils
const cache = new WeakMap()
const combatKeys = new Set(Object.values(combatModels))
const sweeps = [0, -0.024, 0.044, -0.06, 0.085, 0.115]
const highlight = 1.75

// Shape in prop-space metres, before hand placement. Keep the grip, projectile
// anchors and rune beds intact. Tint the inlaid areas in linear space.
function forge(p, key, tier, color, inlay, trim) {
  const { x, y, z } = p
  const strength = tier / 5
  const sweep = sweeps[tier]
  let jewel = 0,
    edge = 0
  switch (key) {
    case 'sword-knight':
    case 'rapier': {
      const rapier = key === 'rapier'
      const dx = x - (rapier ? 0.054 : 0)
      const wing = smoothstep(Math.abs(dx), 0.052, rapier ? 0.21 : 0.156)
      const blade = smoothstep(y, 0.22, 0.3) * (1 - smoothstep(y, 0.72, 0.95))
      // Swept quillons and a leaf-shaped blade with a coloured fuller.
      p.y += sweep * wing
      p.x += dx * strength * (0.32 * wing + blade * (rapier ? 0.18 : 0.42))
      jewel = Math.max(wing, blade * (1 - smoothstep(Math.abs(dx), 0.006, rapier ? 0.02 : 0.035)))
      edge = Math.max(
        1 - smoothstep(y, -0.12, -0.08),
        smoothstep(y, 0.055, 0.08) * (1 - smoothstep(y, 0.14, 0.2)),
      )
      break
    }
    case 'battle-axe': {
      const bit = smoothstep(x, 0.054, 0.17)
      const poll = smoothstep(-x, 0.045, 0.135)
      p.y -= bit * strength * 0.146 * (1 - smoothstep(y, 0.54, 0.68))
      p.x -= poll * strength * 0.075
      p.y += sweep * poll
      jewel = Math.max(bit, poll)
      edge = Math.max(smoothstep(x, 0.17, 0.205), smoothstep(-x, 0.094, 0.124))
      break
    }
    case 'bow-ranger': {
      // Recurve the limbs, leaving the string and both nocks in place.
      const h = Math.abs(y)
      const limb = smoothstep(x, -0.1, -0.066) * smoothstep(h, 0.28, 0.37) * (1 - smoothstep(h, 0.4, 0.54))
      p.x += limb * 0.5 * sweep
      p.z *= 1 + strength * 0.5 * limb
      jewel = limb
      edge = smoothstep(h, 0.13, 0.2) * (1 - limb)
      break
    }
    case 'crossbow': {
      const limb = smoothstep(Math.abs(x), 0.062, 0.18) * (1 - smoothstep(z, 0.026, 0.045))
      const bend = limb * (1 - smoothstep(Math.abs(x), 0.18, 0.3))
      p.y += bend * 0.48 * sweep
      p.z *= 1 + bend * strength * 0.25
      jewel = bend
      edge = limb * (1 - bend)
      break
    }
    case 'staff-mage':
    case 'war-mace': {
      const staff = key === 'staff-mage'
      const crown = smoothstep(y, 0.53, 0.66) * (1 - smoothstep(y, 0.7, staff ? 0.885 : 0.802))
      const dx = x + (staff ? 0.016 : 0)
      const rib = Math.cos((staff ? 4 : 6) * Math.atan2(z, dx))
      const flute = crown * strength * (0.33 + 0.18 * rib)
      p.x += dx * flute
      p.z += z * flute
      jewel = smoothstep(y, 0.51, 0.65)
      edge = Math.max(crown * smoothstep(rib, -0.4, 0.7), smoothstep(y, 0.73, 0.79))
      break
    }
    case 'shield-knight': {
      const radius = Math.hypot(x / 0.26, y / 0.33)
      const rim = smoothstep(radius, 0.7, 0.99)
      const crest = Math.cos(4 * Math.atan2(y, x))
      const flare = strength * rim * (0.1 + 0.13 * crest)
      p.x += x * flare
      p.y += y * flare
      jewel = Math.max(smoothstep(radius, 0.45, 0.72), 1 - smoothstep(radius, 0.13, 0.31))
      edge = Math.max(rim, smoothstep(z, 0.062, 0.086))
      break
    }
  }
  color
    .setScalar(1 / highlight)
    .lerp(inlay, jewel)
    .lerp(trim, edge)
}

function gradeMesh(mesh, key, tier) {
  const original = mesh.geometry
  const source = original.attributes.position
  const geometry = new T.BufferGeometry()
  // Only positions and tints are unique. Preserve the authored split normals,
  // UV islands, index buffer and compressed texture across every grade.
  geometry.setIndex(original.index)
  for (const [name, attr] of Object.entries(original.attributes)) geometry.setAttribute(name, attr)
  const positions = new T.BufferAttribute(new Float32Array(source.count * 3), 3)
  // The constant highlight gain lives on the material, so each tint fits
  // in three normalized bytes even on the most reflective metalwork.
  const colors = new T.BufferAttribute(new Uint8Array(source.count * 3), 3, true)
  const [inlay, trim] = finishes[tier].map((hex) => new T.Color(hex))
  const p = new T.Vector3(),
    color = new T.Color()
  // The GLBs encode quantized coordinates by translating/scaling their sole mesh.
  for (let i = 0; i < source.count; i++) {
    p.fromBufferAttribute(source, i).multiply(mesh.scale).add(mesh.position)
    forge(p, key, tier, color, inlay, trim)
    p.sub(mesh.position).divide(mesh.scale)
    positions.setXYZ(i, p.x, p.y, p.z)
    colors.setXYZ(i, color.r, color.g, color.b)
  }
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  mesh.geometry = geometry
  mesh.material = mesh.material.clone()
  mesh.material.vertexColors = true
  mesh.material.color.multiplyScalar(highlight)
  mesh.material.metalness = 0.16 + tier * 0.04
  mesh.material.roughness = 0.62 - tier * 0.055
}

// Return a fresh object tree, sharing immutable resources with all other
// avatars and previews. Add runes or animation anchors only to the result.
export function gradedWeapon(template, mode, tier = 0) {
  const key = combatModels[mode] || mode
  if (!Number.isInteger(tier) || !finishes[tier] || !combatKeys.has(key)) return template.clone(true)
  let grades = cache.get(template)
  if (!grades) {
    grades = new Map()
    cache.set(template, grades)
  }
  const id = key + ':' + tier
  if (!grades.has(id)) {
    const model = template.clone(true)
    model.traverse((node) => {
      if (node.isMesh) gradeMesh(node, key, tier)
    })
    model.add(weaponOrnaments(key, tier, finishes[tier], sweeps[tier]))
    grades.set(id, model)
  }
  return grades.get(id).clone(true)
}
