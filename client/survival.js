import { rank } from './progression.js'
import { town, dist } from './world.js'
import { swimming } from './land.js'
import { depthAt } from './depths.js'

export const recovery = { tree: 15 * 60000, rock: 25 * 60000, herb: 6 * 60000, cache: 12 * 60000 }
export const campChance = (p, weather) =>
  Math.min(
    100,
    { sun: 85, wind: 65, rain: 40, storm: 15 }[weather] + Math.floor(rank(p, 'firemaking') * 0.65),
  )
export const atFire = (p, now) => p.fire?.until > now && dist(p, p.fire) <= 3
export function restProblem(p, now) {
  if (town(p)) return ''
  if (depthAt(p)) return 'Verlasse das Verlies, um ein Lager aufzuschlagen.'
  if (swimming(p)) return 'Suche festen Boden für dein Lager.'
  if (p.mount) return 'Steige zuerst ab.'
  if (Math.max(p.lastHit || 0, p.lastAttack || 0) > now - 12000)
    return 'Warte nach einem Kampf 12 Sekunden.'
  return ''
}
