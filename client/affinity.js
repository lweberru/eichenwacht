// Four-element affinity system: fire, ice, earth, air.
// Balanced across melee (earth bonus + bleed), ranged (air bonus + stagger) and magic (all four elements).
export const elementNames = {
  fire: 'Feuer',
  ice: 'Eis',
  earth: 'Erde',
  air: 'Luft',
}

// Per-species elemental resistances (-20% / -15%) and weaknesses (+20% / +15%).
// Neutral baseline creatures (wolf, orc, skeleton, peaceful fauna) stay 1.0 across all elements.
export const monsterAffinities = {
  // Fire creatures: resist fire, weak to ice
  dragon: { resist: ['fire'], weak: ['ice'] },
  wyrm: { resist: ['fire'], weak: ['ice'] },
  spider: { resist: ['fire'], weak: ['ice'] },
  cultist: { resist: ['fire'], weak: ['ice'] },
  slime: { resist: ['fire'], weak: ['ice'] },
  obsidianGolem: { resist: ['fire', 'air'], weak: ['ice', 'earth'] },

  // Ice creatures: resist ice, weak to fire
  drake: { resist: ['ice', 'earth'], weak: ['fire', 'air'] },
  troll: { resist: ['ice'], weak: ['fire'] },
  mammoth: { resist: ['ice', 'air'], weak: ['fire', 'earth'] },
  lich: { resist: ['ice'], weak: ['fire'] },
  bat: { resist: ['ice', 'earth'], weak: ['fire', 'air'] },
  wraith: { resist: ['ice', 'earth'], weak: ['fire', 'air'] },
  serpent: { resist: ['ice'], weak: ['fire'] },
  shark: { resist: ['ice'], weak: ['fire'] },

  // Earth creatures: resist air, weak to earth / heavy melee
  golem: { resist: ['air'], weak: ['earth'] },
  colossus: { resist: ['air'], weak: ['earth'] },
  beetle: { resist: ['air'], weak: ['earth'] },
  treant: { resist: ['air'], weak: ['fire', 'earth'] },
  bear: { resist: ['air'], weak: ['earth'] },
  boar: { resist: ['air'], weak: ['earth'] },
  crab: { resist: ['air'], weak: ['earth'] },
  mimic: { resist: ['air'], weak: ['earth'] },
  scorpion: { resist: ['air'], weak: ['earth'] },
  toad: { resist: ['air'], weak: ['earth'] },
  hydra: { resist: ['air'], weak: ['fire', 'earth'] },
  croc: { resist: ['air'], weak: ['earth'] },

  // Air creatures: resist earth, weak to air / ranged archery
  harpy: { resist: ['earth'], weak: ['air'] },
  manticore: { resist: ['earth'], weak: ['air'] },
  astralLord: { resist: ['earth'], weak: ['air'] },
}

export const spellElement = {
  arcspark:'air', sting:'earth', splinter:'ice', bloodreap:'earth',
  fire: 'fire',
  burst: 'fire',
  firewall: 'fire',
  meteor: 'fire',
  meteors: 'fire',
  trap: 'fire',
  ice: 'ice',
  blizzard: 'ice',
  frostfield: 'ice',
  hail: 'ice',
  bolt: 'air',
  chain: 'air',
  vortex: 'air',
  drain: 'earth',
}

export function weaponAttackElement(mode, techEffect, runeId) {
  if (runeId === 'ember') return { element: 'fire', weaponBonus: false }
  if (runeId === 'frost') return { element: 'ice', weaponBonus: false }
  if (techEffect === 'quake') return { element: 'earth', weaponBonus: false }
  if (techEffect === 'freeze') return { element: 'ice', weaponBonus: false }
  if (techEffect === 'beam') return { element: 'air', weaponBonus: false }
  if (['archery', 'crossbow'].includes(mode)) return { element: 'air', weaponBonus: true }
  if (['blade', 'axe', 'mace', 'fencing', 'wrestle'].includes(mode))
    return { element: 'earth', weaponBonus: true }
  return { element: null, weaponBonus: false }
}

// Compute damage multiplier for an elemental attack against a monster species.
// Spells & elemental runes use +-20%; physical weapon earth/air affinity uses a balanced +-10%.
export function elementMultiplier(mobType, element, weaponBonus = false) {
  if (!element || !mobType) return 1
  const aff = monsterAffinities[mobType]
  if (!aff) return 1
  const strong = weaponBonus ? 0.1 : 0.2
  const weak = weaponBonus ? 0.1 : 0.2
  let mult = 1
  if (aff.weak.includes(element)) mult += strong
  if (aff.resist.includes(element)) mult -= weak
  return mult
}

// Apply balanced PvE elemental status effects on hit:
// - fire  -> burn (4s DoT, 1 tick/s)
// - ice   -> slow (2.5s movement chill)
// - earth -> bleed (4s DoT, 1 tick/s)
// - air   -> winded / stagger (+650 ms attack delay & +8 accuracy against mob for 3s)
export function applyElementStatus(g, attacker, target, element, dealt, roll) {
  if (!element || !target || target.name || target.hp <= 0) return null
  const now = g.now
  const mult = elementMultiplier(target.aspect || target.type, element, false)
  // Resistant monsters resist the status more often; weak monsters are slightly more susceptible.
  const baseChance = element === 'ice' ? 0.3 : element === 'fire' ? 0.28 : 0.25
  const chance = Math.min(0.45, Math.max(0.1, baseChance * mult))
  if (roll >= chance) return null

  if (element === 'fire') {
    const tickDmg = Math.max(3, Math.min(14, Math.round(dealt * 0.08)))
    target.burn = {
      dmg: tickDmg,
      by: attacker?.id,
      next: now + 1000,
      until: now + 4000,
    }
    return 'burn'
  }
  if (element === 'ice') {
    const dur = target.elite ? 1500 : 2500
    target.frostUntil = Math.max(target.frostUntil || 0, now + dur)
    target.slow = Math.max(target.slow || 0, now + dur)
    return 'ice'
  }
  if (element === 'earth') {
    const tickDmg = Math.max(3, Math.min(14, Math.round(dealt * 0.08)))
    target.bleed = {
      dmg: tickDmg,
      by: attacker?.id,
      next: now + 1000,
      until: now + 4000,
    }
    return 'bleed'
  }
  if (element === 'air') {
    target.windedUntil = Math.max(target.windedUntil || 0, now + 3000)
    if (!target.elite && !(target.windupUntil > now)) {
      target.attackAt = Math.max(target.attackAt || now, now) + 650
    }
    return 'winded'
  }
  return null
}

export function affinitySummary(mobType) {
  const aff = monsterAffinities[mobType]
  if (!aff) return 'Neutral'
  const parts = []
  if (aff.weak.length) parts.push('Empfindlich: ' + aff.weak.map((e) => elementNames[e]).join(', '))
  if (aff.resist.length) parts.push('Schutz: ' + aff.resist.map((e) => elementNames[e]).join(', '))
  return parts.join(' · ')
}
