import { teamRole } from './teamRoles.js'
import { maxima, rank, weapons } from '../client/progression.js'
import { dist, spells } from '../client/world.js'
import { bosses } from '../client/finds.js'
import { depthAt } from '../client/depths.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'

// A public boss appearance has a unique ID. Keep one setback per boss species,
// independent of the short list of ordinary deaths and the AI sleep schedule.
export function lostHunt(g, p, m) {
  if (!p.automated || g.arena || m?.elite !== 'boss' || !m.id || !Object.hasOwn(bosses, m.type)) return
  const r = g.agents.active.get(p.id)
  if (!r) return
  const losses = r.profile.bossLosses ??= {}
  losses[m.type] = m.id
  r.returnHunt = null
  r.mission = null
  r.companion = null
}

export function sameDefeat(g, p, boss) {
  const a = g.agents.active.get(p.id)?.profile
  if (!a || !boss?.id) return false
  if (a.bossLosses?.[boss.type] === boss.id) return true
  // Older saves have no appearance ID. Only honour a still active warning.
  return a.lessons?.some(h => h.elite === 'boss' && !h.bossId &&
    h.type === boss.type && h.until > g.now) || false
}

// Count recent combatants, including healers and independent teams. Merely
// passing the clearing or a now-dead group must never invite another pull.
export function huntHasChance(g,p,m) {
  if (!m || m.hp <= 0 || m.hp > m.max * .9 || m.until <= g.now + 15000 ||
      !(m.hurtAt > g.now - 18000) || dist(p,m.base) > 64) return false
  // Two survivors can hold the fight while a third is waiting to return.
  let needed = !p.death || m.hp <= m.max * .35 ? 1 : 2
  for (const [id,row] of g.teams.contributions.fights.get(m) || []) {
    if (id === p.id || row.last < g.now - 20000) continue
    const s = g.online.get(id), q = s?.p
    if (q && !s.away && !s.match && !q.death && q.hp > 0 && !q.jail && !q.trip &&
        !q.room && !q.boat && !q.instance && dist(q,m.base) <= 46 && --needed === 0) return true
  }
  return false
}

export function huntReady(q) {
  return rank(q,q.weapon) >= 60 && q.hp >= maxima(q).hp * 0.8 &&
    (q.weapon === 'magic' ? q.mp >= 32 : q.sp >= 20) &&
    (weapons[q.weapon].group !== 'ranged' || q.bag.arrow >= 10)
}

// Only the AI's own initiative is subject to this estimate. A person can
// choose to pull or explicitly call for help under the normal game rules.
export function bossConcern(g, p, party, humanCall = false) {
  const m = g.hunts.boss
  if (!m || m.hp <= 0 || m.until <= g.now) return
  if (g.agents.active.get(p.id)?.bossWarning === m.id) return 'Warnung vor diesem Weltboss'
  party ??= g.teams.members(p)
  const returning = g.agents.active.get(p.id)?.returnHunt === m.id
  if (sameDefeat(g,p,m) && !returning) return 'Schon gegen diesen Weltboss gefallen'
  if (party.some(q => g.agents.active.get(q.id)?.bossWarning === m.id)) return 'Team wurde vor diesem Boss gewarnt'
  if ((returning || g.teams.contributions.fights.get(m)?.get(p.id)?.last > g.now - 20000) &&
      huntHasChance(g,p,m)) return
  if (returning) return 'Keine Aussicht auf Verstärkung'
  if (!humanCall && party.some(q => !q.automated)) return 'Spieler entscheiden über den Angriff'
  if (party.length < 4) return 'Gruppe kleiner als vier'
  if (party.some(q => sameDefeat(g,q,m))) return 'Teammitglied bereits an diesem Boss gescheitert'
  const leader = party[0]
  const together = party.filter(q => {
    const s = g.online.get(q.id)
    return s && !s.away && !s.match && !q.death && q.hp > 0 && !q.jail && !q.trip &&
      !q.room && !q.mount && !q.boat && !depthAt(q) && dist(leader,q) <= 24
  })
  if (together.length < 4 || !together.includes(p)) return 'Gruppe noch nicht versammelt'
  // Damage taken and spells spent during a fight are not a new pull.
  if (m.hurtAt && m.hurtAt + 18000 > g.now && together.some(q => q.id === m.target) &&
      together.some(q => g.teams.contributions.fights.get(m)?.has(q.id))) return
  const ready = together.filter(huntReady)
  if (ready.length < 4 || !ready.includes(p)) return 'Zu wenig Kampferfahrung oder Vorräte'
  if (!ready.some(q => teamRole(g,q) !== 'damage' && weapons[q.weapon].group === 'melee')) return 'Keine Front für den Weltboss'
  if (!ready.some(q => teamRole(g,q) !== 'damage' && q.weapon === 'magic' && q.book.includes('heal') &&
      q.bag.herb >= 3 && q.mp >= 3 * spellMana(spells.heal, activeEnchants(q))))
    return 'Keine einsatzbereite Heilung'
  const learned = ready.some(q => g.agents.active.get(q.id)?.profile.bossLosses?.[m.type])
  const need = learned && ready.length === 4 ? 85 : 75
  if (ready.reduce((sum,q) => sum + rank(q,q.weapon), 0) < need * ready.length)
    return learned && need === 85 ? 'Nach Niederlage stärkeres Team oder fünften Kämpfer suchen' : 'Gruppe noch unter Kampfrang 75'
}
