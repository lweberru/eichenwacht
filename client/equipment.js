import { rank, speedBonus, weaponBonus, weapons } from './progression.js'
import { potionPower } from './vitals.js'

export const qualities = [
  { name: 'Gewöhnlich', color: '#e4dfcb', rank: 0 },
  { name: 'Ungewöhnlich', color: '#8cde96', rank: 10 },
  { name: 'Selten', color: '#77ccff', rank: 30 },
  { name: 'Episch', color: '#d7a1ff', rank: 60 },
  { name: 'Legendär', color: '#ffbe59' },
]
const families = [
  ['axe', 'axe', ['Streitaxt', 'Bartaxt', 'Spalter', 'Donnerbeil', 'Weltenkeil']],
  ['crossbow', 'crossbow', ['Armbrust', 'Stahlarmbrust', 'Turmwache', 'Schattensporn', 'Zorn der Jagd']],
  ['wand', 'magic', ['Eschenstab', 'Runenstab', 'Sternenast', 'Stab der Gezeiten', 'Erstes Licht']],
  ['sword', 'blade', ['Stahlklinge', 'Wachschwert', 'Falkenschneide', 'Mondstahl', 'Lichtbrecher']],
  ['bow', 'archery', ['Bogen', 'Eibenbogen', 'Regenläufer', 'Sternensehne', 'Flüstern des Nordens']],
  ['rapier', 'fencing', ['Rapier', 'Silberdegen', 'Dorn von Goldhain', 'Nebelnadel', 'Letzter Tanz']],
  ['mace', 'mace', ['Streitkolben', 'Eisenhammer', 'Sturmkolben', 'Basaltstern', 'Glockenschlag']],
  [
    'armor',
    'armor',
    ['Kettenhemd', 'Schuppenpanzer', 'Frostwacht-Harnisch', 'Gewand der Asche', 'Kronenpanzer'],
  ],
  [
    'shield',
    'shield',
    ['Rundschild', 'Eichenwehr', 'Flutschild', 'Spiegelwall', 'Siegel des Fährbunds'],
  ],
]
export const gear = {}
export const slots = {}
for (const [base, slot, titles] of families) {
  slots[slot] = titles.map((name, tier) => {
    const id = base + (tier || '')
    const damage = weapons[slot]
      ? weapons[slot].d + (slot === 'blade' ? 12 : slot === 'magic' ? 5 : 0) + [0, 4, 9, 15, 23][tier]
      : 0
    const guard =
      slot === 'armor' ? [4, 6, 9, 12, 16][tier] : slot === 'shield' ? [2, 3, 4, 6, 8][tier] : 0
    gear[id] = { id, base, slot, tier, name, damage, guard }
    return id
  })
}
export function required(v) {
  return v.damage ? [0, 10, 25, 45, 70][v.tier] : 0
}
export function usable(p, v) {
  return rank(p, v.slot) >= required(v)
}
export function equipped(p, slot) {
  const chosen = p.equipment?.[slot]
  if (chosen && p.bag[chosen] && gear[chosen]?.slot === slot && usable(p, gear[chosen]))
    return gear[chosen]
  const best = slots[slot]?.findLast((id) => p.bag[id] > 0 && usable(p, gear[id]))
  return gear[best]
}
export function reconcile(p) {
  for (const [slot, id] of Object.entries(p.equipment || {})) if (!p.bag[id]) delete p.equipment[slot]
  if (weapons[p.weapon].item && !equipped(p, p.weapon)) p.weapon = 'blade'
}
export function armament(p, now = 0) {
  const mode = p.weapon
  const weapon = equipped(p, mode)
  const armor = equipped(p, 'armor')
  const shield = equipped(p, 'shield')
  const melee = weapons[mode].group === 'melee',
    magic = mode === 'magic'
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
    damage:
      (weapon?.damage || weapons[mode].d) +
      Math.round(
        bonus *
          {
            axe: 1.19,
            crossbow: 1.25,
            magic: 0.91,
            blade: 0.74,
            mace: 1.26,
            fencing: 0.43,
            archery: 0.93,
            wrestle: 0.78,
          }[mode],
      ) +
      (p.might > now ? potionPower(p, 'might') : 0),
    delay: Math.round(
      weapons[mode].delay *
        (1 - speedBonus(p.stats.dex) - rank(p, mode) * 0.001 - (weapon?.tier || 0) * 0.02),
    ),
    guard:
      (p.ironhide > now ? potionPower(p, 'ironhide') : 0) +
      (armor?.guard || 0) +
      (shield ? shield.guard + Math.floor(rank(p, 'parry') / 15) : 0),
  }
}
export function craftingQuantity(p, r) {
  if (r.single || r.skill === 'smith') return 1
  const level = rank(p, r.skill)
  return (
    (r.qty || 1) * (1 + Math.min(3, Math.floor(level / 10)) + Math.floor(Math.max(0, level - 30) / 35))
  )
}
export function addEquipment(names, recipes) {
  for (const v of Object.values(gear)) {
    if (!v.tier) continue
    names[v.id] = v.name
    const level = qualities[v.tier].rank
    if (!level) continue
    const wood = ['magic', 'ranged'].includes(weapons[v.slot]?.group)
    const n = v.tier
    recipes[v.id] = {
      skill: v.slot === 'magic' ? 'inscription' : wood ? 'fletcher' : 'smith',
      level,
      single: true,
      cost: {
        [wood ? 'wood' : 'ore']: 4 + n * 2,
        [wood ? 'resin' : 'wood']: 2 * n,
        shard: n * 2,
        ...(n >= 2 ? { ruby: n - 1 } : {}),
        ...(n === 3 ? { core: 2 } : {}),
      },
    }
  }
}
