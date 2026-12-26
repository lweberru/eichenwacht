import * as T from './vendor/three.module.min.js'
import { regaliaMesh } from './avatarRegalia.js'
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
const cloaks = new Map()
export async function regaliaItem(v) {
  const { slot, tier } = v
  if (Object.hasOwn(combatModels, slot) || slot === 'cloak') {
    const tpl = await weaponTemplate(slot)
    if (!tpl) throw Error('Missing template ' + slot)
    if (slot !== 'cloak') return gradedWeapon(tpl, slot, tier)
    if (!cloaks.has(tier)) {
      const m = tpl.clone()
      m.traverse((o) => {
        if (o.isMesh) {
          o.material = o.material.clone()
          o.material.color.setHex([0x4c6044, 0x457d5e, 0x3b6fa3, 0x5c3e84, 0x9c2832][tier])
          o.material.side = T.DoubleSide
        }
      })
      cloaks.set(tier, m)
    }
    return cloaks.get(tier).clone()
  }
  const part = regaliaMesh(v),
    group = new T.Group()
  part.scale.set(...dimensions[slot])
  group.add(part)
  if (['legs', 'boots', 'bracers'].includes(slot)) {
    part.position.x = part.scale.x * 1.07
    const other = part.clone()
    other.position.x *= -1
    group.add(other)
  }
  return group
}
