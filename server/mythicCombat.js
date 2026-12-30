import { spareAnimal } from './taming.js'
import { record as battleNote } from './battleNotes.js'
import { clearShot } from '../client/cover.js'
import { activeMyth } from '../client/gear.js'
import { maxima } from '../client/progression.js'
import { species } from '../client/depths.js'
import { dist, safe } from '../client/world.js'
import { combatTime } from '../client/survival.js'
import { concealed } from './karma.js'
import { samePlane } from './instances.js'

// A weapon swap or death clears the effect, but cannot reset a cooldown.
const transient = new WeakMap()
export const mythTimers = ['vineUntil', 'oathUntil', 'veilUntil', 'stoneUntil']
export function clearMyth(p) {
  transient.delete(p)
  for (const key of mythTimers) delete p[key]
  delete p.mythPower
}
export function syncMyth(p) {
  const boss = activeMyth(p)?.boss
  if (p.mythPower !== boss) {
    clearMyth(p)
    if (boss) p.mythPower = boss
  }
  return boss
}
function ready(g, p, boss, seconds) {
  const clocks = (p.mythReady ??= {})
  if (clocks[boss] > g.now) return false
  clocks[boss] = g.now + seconds * 1000
  return true
}
function state(p) {
  if (!transient.has(p)) transient.set(p, {})
  return transient.get(p)
}

export function mythTick(g, p) {
  const key = p.mythPower
  if (!key || p.death || p.hp <= 0) return
  const now = g.now
  if (key === 'treant' && p.vineUntil >= now - 500) {
    const s = state(p)
    if (s.left && s.next <= now) {
      const amount = Math.min(maxima(p).hp - p.hp, g.healing(p, s.amount))
      if (amount > 0) {
        battleNote(g,p,'healed',amount)
        p.hp += amount
        g.event(p, 'heal', p, Math.ceil(amount))
      }
      s.next += 1000
      s.left--
    }
  }
  if (key === 'wyrm') {
    const s = state(p),
      hidden = concealed(g, p)
    if (!hidden && s.hidden && ready(g, p, key, 30)) {
      p.veilUntil = now + 4000
      g.event(p, 'aegis', p)
    }
    s.hidden = hidden
  }
  if (key === 'golem') {
    const s = state(p)
    if (s.x !== p.x || s.z !== p.z || !combatTime(p, now)) {
      s.x = p.x
      s.z = p.z
      s.start = now
      delete p.stoneUntil
    } else if (now - s.start >= 1000 && !(p.stoneUntil > now + 500)) p.stoneUntil = now + 1200
  }
}

export function mythDefense(g, p, d, killer) {
  if (!p.mythPower || !(d > 0)) return d
  const key = syncMyth(p),
    now = g.now
  const scale = killer?.name ? 0.5 : 1
  let shield = 0
  if (key === 'golem' && p.stoneUntil > now) {
    const s = state(p)
    if (p.x === s.x && p.z === s.z && combatTime(p, now))
      shield = Math.min(5, Math.floor((now - s.start) / 1000)) * 0.02
  }
  if (key === 'wyrm' && p.veilUntil > now) shield = 0.18
  if (key === 'troll' && p.oathUntil > now) shield = 0.2
  if (key === 'treant' && p.vineUntil > now) shield = 0.15
  const damage = shield ? Math.max(1, Math.round(d * (1 - shield * scale))) : d
  if (p.hp <= damage || (key !== 'treant' && key !== 'troll')) return damage
  const hp = maxima(p).hp
  if (key === 'treant' && p.hp - damage < hp * 0.3 && ready(g, p, key, 60)) {
    p.vineUntil = now + 5000
    Object.assign(state(p), { next: now + 1000, amount: hp * 0.02 * scale, left: 5 })
    g.event(p, 'aegis', p)
  }
  if (key === 'troll' && damage >= hp * 0.15 && ready(g, p, key, 30)) {
    p.oathUntil = now + 4000
    g.event(p, 'aegis', p)
  }
  return damage
}

export function mythBlow(g, p, m, d) {
  if (d <= 0 || p.mythPower !== 'bear' || p.hp >= maxima(p).hp * 0.35 || syncMyth(p) !== 'bear') return d
  // Keep the existing PvP cap intact.
  if (m.name || !ready(g, p, 'bear', 20)) return d
  g.event(p, 'crit', m)
  return Math.round(d * 1.25)
}

export function mythStrike(g, p, m, dealt, stone, contact) {
  if (!p.mythPower || !(dealt > 0) || p.death || p.hp <= 0) return
  const key = syncMyth(p)
  if (key === 'orcChief' && contact?.crit && p.team) {
    const mates = g.teams
      .members(p)
      .filter(
        (q) =>
          q !== p &&
          g.online.get(q.id)?.p === q &&
          !g.online.get(q.id).away &&
          !g.online.get(q.id).match &&
          q.hp > 0 &&
          !q.death &&
          !q.room &&
          !q.trip &&
          !q.jail &&
          samePlane(p, q) &&
          dist(p, q) <= 10 &&
          clearShot(g, p, q) &&
          q.sp < maxima(q).sp,
      )
    if (mates.length && ready(g, p, key, 10))
      for (const q of mates) {
        q.sp = Math.min(maxima(q).sp, q.sp + (m.name ? 3 : 6))
        g.event(p, 'aegis', q)
      }
    return
  }
  if (
    m.name ||
    !species[m.type]?.dmg ||
    m.pet ||
    safe(m) ||
    !samePlane(p, m) ||
    !clearShot(g, p, m) ||
    activeMyth(p)?.id !== stone
  )
    return
  if (key === 'drake' && ready(g, p, key, 18)) g.fields.winter(p, m)
  if (key === 'dragon' && ready(g, p, key, 12)) {
    const targets = g.mobs
      .filter(
        (q) =>
          q !== m &&
          q.hp > 0 &&
          species[q.type]?.dmg &&
          !q.pet &&
          !spareAnimal(q, p, g.now) &&
          !safe(q) &&
          dist(m, q) <= 3 &&
          samePlane(p, q) &&
          clearShot(g, m, q) &&
          clearShot(g, p, q) &&
          g.hunts.canHit(p, q),
      )
      .sort((a, b) => dist(a, m) - dist(b, m))
      .slice(0, 3)
    const damage = Math.min(30, Math.max(1, Math.round(dealt * 0.2)))
    for (const q of targets) {
      g.event(m, 'burn', q)
      g.hit(p, q, damage, true, true, true, p.weapon)
    }
  }
}
