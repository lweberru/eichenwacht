import { rank } from './progression.js'
import { town, dist, safe } from './world.js'
import { swimming } from './land.js'
import { depthAt } from './depths.js'

export const recovery = {
  wheat: 15 * 60000,
  tree: 15 * 60000,
  rock: 25 * 60000,
  herb: 6 * 60000,
  cache: 12 * 60000,
}
export const campChance = (p, weather) =>
  Math.min(
    100,
    { sun: 85, wind: 65, rain: 40, storm: 15 }[weather] + Math.floor(rank(p, 'firemaking') * 0.65),
  )
export const atFire = (p, now) => p.fire?.until > now && dist(p, p.fire) <= 3
export function canHide(p, now) {
  if (p.hidden > now || p.invisibleUntil > now || p.cloakUntil > now ||
      p.hideBlockedUntil > now || now - (p.lastHit || 0) < 6000) return false
  return !safe(p) || (p.karma < 0 && !p.mount && !p.boat && !p.room && !p.trip &&
    !(p.watchUntil > now) && !!town(p))
}
export function combatTime(p, now) {
  if (p.death || p.jail) return 0
  if (p.leagueFighter && now >= p.leagueStart) return Math.max(1, p.leagueEnd - now)
  if (town(p)) return Math.max(0, (p.watchUntil || 0) - now)
  return Math.max(
    0,
    (p.lastHit || 0) + 12000 - now,
    (p.lastAttack || 0) + 12000 - now,
    (p.engagedUntil || 0) - now,
  )
}
export function restProblem(p, now) {
  if (town(p)) return ''
  if (depthAt(p)) return 'Verlasse das Verlies, um ein Lager aufzuschlagen.'
  if (p.boat) return 'Steige zuerst an Land aus.'
  if (swimming(p)) return 'Suche festen Boden für dein Lager.'
  if (p.mount) return 'Steige zuerst ab.'
  if (combatTime(p, now))
    return 'Im Kampf sind Lager und Schlaf gesperrt. Warte zwölf Sekunden ohne Gefahr.'
  return ''
}
