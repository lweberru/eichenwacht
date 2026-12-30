import { spareAnimal } from './taming.js'
import { weapons } from '../client/progression.js'

const melee = { cosine: Math.cos(80 * Math.PI / 180), reach: 1, still: 0.9, moving: 0.9, acquire: 0 }
const ranged = { cosine: Math.SQRT1_2, reach: 0.75, still: 0.75, moving: 0.5, acquire: 700 }

export function autoProfile(p) {
  return weapons[p.weapon].group === 'melee' ? melee : ranged
}

// An actual attack, even a miss, counts. Selection, proximity and healing
// someone else's target do not. Keys are live creatures or player sessions.
export function rememberEnemy(s, enemy, now) {
  if (!s || s.p.automated || !enemy || s === enemy) return
  s.autoFoes ??= new WeakMap()
  s.autoFoes.set(enemy, now + 12000)
}

export function autoTarget(g, p, q) {
  const s = g.online.get(p.id)
  if (!s || s.p !== p || spareAnimal(q, p, g.now)) return false
  if (q.name) {
    const other = g.online.get(q.id)
    if (!other || other.p !== q || other.away || other.match || !(s.autoFoes?.get(other) > g.now)) return false
  } else if (q.target !== p.id && !(s.autoFoes?.get(q) > g.now)) return false
  const dx = q.x - p.x, dz = q.z - p.z, a = p.a || 0
  return dx * Math.sin(a) + dz * Math.cos(a) >= autoProfile(p).cosine * Math.hypot(dx, dz) - 1e-7
}

// The normal weapon lock stays unchanged. Manual inputs can use it in full.
// Accumulate the automatic cooldown at the actual movement rate each tick.
export function startAutoRecovery(s, target, now) {
  if (s.p.automated) return
  s.autoPace = { at: now, left: s.next - now }
  if (target?.id) {
    s.autoLast = target
    delete s.autoAim
  }
}

export function autoRecovering(s, now) {
  const pace = s.autoPace
  if (!pace) return false
  const profile = autoProfile(s.p)
  pace.left -= Math.max(0, now - pace.at) * (s.movedAt === now ? profile.moving : profile.still)
  pace.at = now
  if (pace.left > 1e-6) return true
  delete s.autoPace
  return false
}

export function aiming(s, foe, now) {
  const delay = autoProfile(s.p).acquire
  if (!foe || !delay || !s.autoLast || s.autoLast === foe) {
    delete s.autoAim
    return false
  }
  if (s.autoAim?.foe !== foe) s.autoAim = { foe, until: now + delay }
  return now < s.autoAim.until
}
