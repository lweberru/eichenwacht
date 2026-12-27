import { rank, speedBonus, weaponBonus, weapons } from './progression.js'
import { potionPower } from './vitals.js'

import { equipped, gear, qualities, bonuses } from './gear.js'
export * from './gear.js'

export function armament(p, now = 0) {
  const mode = p.weapon
  const weapon = equipped(p, mode)
  const armor = equipped(p, 'armor')
  const shield = equipped(p, 'shield')
  const melee = weapons[mode].group === 'melee',
    magic = mode === 'magic'
  const extra = bonuses(p)
  const bonus =
    Math.floor(rank(p, mode) / 5) +
    Math.floor(rank(p, 'tactics') / 10) +
    weaponBonus(magic ? p.stats.int : p.stats.str) +
    (melee ? Math.floor(rank(p, 'anatomy') / 12) : 0) +
    (mode === 'wrestle'
      ? 0
      : Math.floor(rank(p, magic ? 'inscription' : melee ? 'smith' : 'fletcher') / 10))
  return {
    weapon,
    armor,
    shield,
    name: weapon?.name || weapons[mode].name,
    extra,
    damage: Math.round(
      ((weapon?.damage || weapons[mode].d) +
        Math.round(
          bonus *
            {
              axe: 1.19,
              crossbow: 1.25,
              magic: 0.72,
              blade: 0.74,
              mace: 1.26,
              fencing: 0.43,
              archery: 0.93,
              wrestle: 0.78,
            }[mode],
        ) +
        (p.might > now ? potionPower(p, 'might') : 0)) *
        (1 + extra.attack / 100),
    ),
    delay: Math.round(
      weapons[mode].delay *
        (1 - speedBonus(p.stats.dex) - rank(p, mode) * 0.001 - (weapon?.tier || 0) * 0.02),
    ),
    guard:
      (p.ironhide > now ? potionPower(p, 'ironhide') : 0) +
      extra.guard +
      (shield ? Math.floor(rank(p, 'parry') / 15) : 0),
  }
}
export function craftingQuantity(p, r) {
  const level = rank(p, r.skill)
  const tier = level >= 90 ? 3 : level >= 60 ? 2 : level >= 25 ? 1 : 0
  if (r.batches) return r.batches[tier]
  if (r.martial) return Math.max(4, r.qty + tier)
  if (r.single || r.skill === 'smith') return 1
  return (r.qty || 1) * (1 + (level >= 10 ? 1 : 0) + (level >= 45 ? 1 : 0))
}
export function addEquipment(names, recipes, price) {
  for (const v of Object.values(gear)) {
    if (!v.tier && names[v.id]) continue
    names[v.id] = v.name
    const level = qualities[v.tier].rank
    if (level === undefined) continue
    const trade = ['ring', 'amulet'].includes(v.slot)
      ? 'tinker'
      : ['cloak', 'legs', 'boots'].includes(v.slot)
        ? 'tailoring'
        : 'smith'
    if (!v.tier) {
      price[v.id] = trade === 'tinker' ? 35 : 24
      recipes[v.id] = {
        skill: trade,
        single: true,
        cost:
          trade === 'tinker'
            ? { ore: 2, shard: 3 }
            : trade === 'tailoring'
              ? { herb: 3, resin: 2 }
              : { ore: 3, wood: 1 },
      }
      continue
    }
    const wood = ['magic', 'ranged'].includes(weapons[v.slot]?.group)
    const n = v.tier
    recipes[v.id] = {
      skill: v.slot === 'magic' ? 'inscription' : wood ? 'fletcher' : trade,
      level,
      single: true,
      cost: {
        [wood ? 'wood' : trade === 'tailoring' ? 'herb' : 'ore']: 4 + n * 2,
        [wood || trade === 'tailoring' ? 'resin' : 'wood']: 2 * n,
        shard: n * 2,
        ...(n >= 2 ? { ruby: n - 1 } : {}),
        ...(n === 3 ? { core: 2 } : {}),
      },
    }
  }
}
