import { rank, weapons } from '../client/progression.js'
import { dist, spells } from '../client/world.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
import { samePlane } from './instances.js'
import { concealed } from './karma.js'

// A promise belongs to this session and this party, never to the character save.
export function teamRole(g, p) {
  if (!p.team) return
  const role = g.online.get(p.id)?.teamRole
  return role?.team === p.team ? role?.key : undefined
}

export function canHeal(p, casts = 1) {
  return p.weapon === 'magic' && p.book.includes('heal') && rank(p,'magic') >= spells.heal.level &&
    p.mp >= casts * spellMana(spells.heal, activeEnchants(p)) &&
    Object.entries(spells.heal.cost).every(([k,n]) => p.bag[k] >= casts*n)
}

export function qualified(p, key) {
  if (key === 'heal') return canHeal(p)
  if (key === 'tank') return weapons[p.weapon]?.group === 'melee'
  return key === 'damage'
}

// A human volunteer can hold a slot too. If the volunteer is unavailable,
// unassigned companions can cover, while an explicit damage role stays DPS.
export function specialist(g, party, key, near, range) {
  return party.find(p => {
    if (teamRole(g,p) !== key || !qualified(p,key)) return false
    const s = g.online.get(p.id)
    return !s.away && !s.match && p.hp > 0 && !p.death && !p.jail && !p.trip && !p.room &&
      !p.mount && !p.boat && !(p.stunnedUntil > g.now) && !(p.silencedUntil > g.now) &&
      !concealed(g,p) && samePlane(p,near) && dist(p,near) <= range
  })
}

export function mayTank(g, p, party, enemy) {
  if (teamRole(g,p) === 'damage') return false
  const tank = specialist(g,party,'tank',enemy,8)
  return !tank || tank === p
}
