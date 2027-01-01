import { bossAimScale } from '../client/combat.js'
import { clearShot } from '../client/cover.js'
import { inFront } from '../client/facing.js'
import { dist } from '../client/world.js'
import { autoTarget } from './autoAttack.js'
import { spareAnimal } from './taming.js'
import { samePlane } from './instances.js'

// Only damage received, never a miss or our own outgoing attack. Keep identities
// local to this fight so a reconnect cannot inherit another session's hit.
export function rememberHit(g, s, foe) {
  if (!s || !foe?.id || s.p === foe) return
  const session = foe.name ? g.online.get(foe.id) : undefined
  if (foe.name && session?.p !== foe) return
  const hits = (s.areaHits ??= new Map())
  for (const [q, hit] of hits) if (hit.until <= g.now || q === foe) hits.delete(q)
  hits.set(foe, { session, until: g.now + 12000 })
}

// Same narrow ray as a directed weapon attack, not the whole front half-plane.
export function onRay(p, q, sin, cos, scale = 1) {
  const dx = q.x - p.x, dz = q.z - p.z
  const along = dx * sin + dz * cos
  return along >= 0 && Math.abs(dx * cos - dz * sin) < 0.62 * scale + along * 0.14
}

function problem(g, p, id, range) {
  const q = g.online.get(id)?.p || g.mobs.find(o => o.id === id)
  // Never disclose the position of a hidden or protected player.
  if (!q || q.hp <= 0 || q.death || !samePlane(p, q) || (q.name && !g.canPvP(p, q))) return 'Ziel nicht verfügbar'
  if (!inFront(p, q)) return 'Ziel außerhalb des Blickwinkels'
  if (dist(p, q) > range) return 'Außer Reichweite'
  if (dist(p, q) >= g.viewRange(p) || !g.inWeather(p, q) || !clearShot(g, p, q)) return 'Sichtlinie blockiert'
  return 'Ziel nicht verfügbar'
}

function areaNotice(s, message) {
  s.send({ log: message, tone: 'bad', areaAim: true })
}

// Resolve once at the start of the cast. Normal enemy validation still runs at
// release, without switching opponents or acquiring a new target mid-windup.
export function areaAim(g, s, id, range, heading, releasing) {
  const { p } = s
  const valid = q => q && !q.pet && dist(p, q) <= range && g.hunts.canHit(p, q)
  const eligible = q => valid(q) && !spareAnimal(q, p, g.now) &&
    g.enemy(p, q.id, range, undefined, q) === q
  const chosen = id && g.enemy(p, id, range)
  if (valid(chosen)) return chosen
  if (releasing) {
    if (id) areaNotice(s, problem(g, p, id, range) + ' · Zauber abgebrochen')
    return
  }
  const fallback = (q, message) => {
    if (id) areaNotice(s, problem(g, p, id, range) + ' · ' + message)
    return q
  }
  if (s.areaHits) {
    for (const [q, hit] of [...s.areaHits].reverse()) {
      if (hit.until <= g.now || (hit.session && (hit.session.away || g.online.get(q.id) !== hit.session))) {
        s.areaHits.delete(q)
        continue
      }
      if (eligible(q)) return fallback(q, 'Angreifer anvisiert')
    }
  }
  const auto = s.autoAim?.foe || s.autoLast
  if (auto && s.autoUntil > g.now && autoTarget(g, p, auto) && eligible(auto))
    return fallback(auto, 'Ziel des automatischen Angriffs')

  // Looking past another player must never open PvP in the shared world.
  const a = heading ?? p.a ?? 0
  const sin = Math.sin(a), cos = Math.cos(a)
  let best, nearest = Infinity
  for (const q of g.arena ? g.players : g.mobs) {
    if (q.hp <= 0 || q === p || !onRay(p, q, sin, cos, bossAimScale(q))) continue
    const d = dist(p, q)
    if (d >= nearest || d > range || !eligible(q)) continue
    nearest = d
    best = q
  }
  if (!best && !id && !g.arena) {
    const boss = g.hunts.boss
    if (boss?.hp > 0 && samePlane(p, boss) && inFront(p, boss) &&
        onRay(p, boss, sin, cos, bossAimScale(boss)) && dist(p, boss) < g.viewRange(p) && g.inWeather(p, boss))
      areaNotice(s, problem(g, p, boss.id, range) + ' · Fläche vor dir')
  }
  return fallback(best, best ? 'Gegner in Blickrichtung' : 'Fläche vor dir')
}
