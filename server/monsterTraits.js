import { species } from '../client/depths.js'

// Aggression, intelligence, cooperation, survival, persistence, agility,
// anticipation, territory, risk tolerance. Family labels never enter the net.
const families = {
  pack: [75, 45, 95, 65, 80, 90, 70, 60, 50],
  solitary: [90, 30, 5, 40, 55, 45, 35, 95, 85],
  ambush: [58, 51, 24, 76, 45, 84, 66, 79, 36],
  heavy: [65, 20, 5, 0, 100, 10, 20, 100, 100],
  fighter: [80, 70, 80, 55, 75, 60, 65, 70, 65],
  marksman: [64, 78, 62, 81, 62, 83, 77, 43, 33],
  caster: [55, 95, 40, 90, 60, 50, 95, 45, 25],
  swarm: [89, 25, 90, 23, 49, 98, 36, 35, 74],
  water: [83, 49, 16, 50, 80, 71, 81, 89, 58],
}
// Only traits that cannot be read from combat stats require a hint.
const hints = {
  pack: ['wolf'],
  ambush: ['mimic', 'spider', 'cobra', 'scorpion'],
  fighter: ['orc', 'orcChief', 'skeleton', 'drowBlade', 'dreadKnight', 'warden'],
  swarm: ['beetle', 'bat'],
  marksman: ['harpy', 'drake'],
  solitary: ['bear', 'boar', 'wyrm', 'manticore'],
}
const secondary = {
  harpy: 'swarm',
  drake: 'solitary',
  dragon: 'heavy',
  croc: 'ambush',
  hydra: 'ambush',
  mammoth: 'solitary',
  troll: 'solitary',
  orcChief: 'heavy',
  drowScout: 'fighter',
  warden: 'heavy',
  crab: 'heavy',
}

export function familyOf(type, kind = species[type]) {
  if (!kind?.dmg) return
  if (kind.aquatic || kind.amphibious) return 'water'
  for (const [family, list] of Object.entries(hints)) if (list.includes(type)) return family
  if (kind.range) return kind.magic ? 'caster' : 'marksman'
  if (kind.giant || ((kind.speed || 3.5) <= 2.4 && kind.hp >= 100)) return 'heavy'
  if (kind.hp < 60 && kind.speed >= 4) return 'swarm'
  return 'solitary'
}

export function temperament(type, id, rank = 0) {
  const group = familyOf(type)
  if (!group) return
  const hybrid = families[secondary[type]]
  let seed = 2166136261
  for (const c of type + '/' + id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619)
  const side = seed & 1 ? 1 : -1
  const traits = families[group].map((v, i) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    const base = hybrid ? v * 0.72 + hybrid[i] * 0.28 : v
    const training = [1, 6].includes(i) ? rank * 6 : 0
    return Math.min(1, Math.max(0, (base + training + ((seed >>> 0) / 4294967296) * 10 - 5) / 100))
  })
  return { group, traits, side }
}

export const moves = ['close', 'lead', 'flank', 'avoid', 'back', 'guard', 'wait', 'attack', 'circle']
export function observation(profile, o) {
  const { hp, range, d, ready, moving, wing, inside, ahead, exposure, ally, home, opening, rank, pressure } =
    o
  const striking = d <= (range || 1.52)
  const x = [
    ...profile.traits,
    hp,
    range / 9,
    Math.min(1, d / 12),
    +striking,
    +ready,
    +moving,
    +wing,
    +inside,
    +ahead,
    exposure,
    +ally,
    Math.min(1, home / 22),
    +opening,
    rank / 2,
    Math.min(1, pressure / 4),
  ]
  const mask = [
    true,
    moving && !striking,
    wing && !striking && d > 3,
    inside || ahead,
    !ready && d < (range || 3),
    ally && !striking && d > 2.6,
    opening && !striking,
    striking && ready,
    !ready && striking,
  ]
  return { x, mask }
}
