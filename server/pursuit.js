import { road } from '../client/land.js'
import { dist, safe, clear, nearby } from '../client/world.js'
import { species, sight } from '../client/depths.js'
import { maxima } from '../client/progression.js'

// Sound a short local alarm. Ordinary wildlife only defends its own species.
export function rally(g, m, p) {
  if (m.alertAt > g.now) return
  m.alertAt = g.now + 5000
  for (const ally of g.mobs) {
    if (
      ally === m ||
      ally.hp <= 0 ||
      ally.target ||
      ally.peace > g.now ||
      m.eventId !== ally.eventId ||
      !species[ally.type].dmg
    )
      continue
    if (!m.eventId && m.type !== ally.type) continue
    if (dist(ally, m) < (m.eventId ? 14 : 8) && sight(m, ally)) {
      ally.warned = p.id
      ally.warnUntil = g.now + 4000
    }
  }
}
export function chooseTarget(g, m, visible, valid) {
  if (!species[m.type].dmg) return
  const plan = m.eventId ? g.events.data.active?.tactic : null
  const hunter = plan === 'jagd' || m.type === 'wraith'
  let target,
    best = -Infinity
  for (const q of visible) {
    const d = dist(q, m),
      current = q.id === m.target
    const warned = m.warnUntil > g.now && m.warned === q.id
    if (!valid(q) || (!current && !warned && d >= (m.eventId ? 12 : hunter ? 11 : 7.8))) continue
    if (m.eventId && !g.events.inRange(m, q)) continue
    const wound = 1 - q.hp / maxima(q).hp
    const healing = q.aidedAt > g.now - 6000
    const value =
      (current ? 2.6 : 0) +
      (warned ? 1.5 : 0) +
      wound * (hunter ? 9 : 3) +
      (healing ? (hunter ? 10 : 2) : 0) -
      d
    if (value > best) {
      best = value
      target = q
    }
  }
  return target
}
// Prefer a direct line, then slide around the obstruction on a consistent side.
// Try short arcs only. A blocked creature cannot step through a wall or out of a dungeon.
export function pursue(g, m, dest, q, step, retreat = false) {
  const obstacles = nearby(m, g.db.homes)
  const base = Math.atan2(dest.x - m.x, dest.z - m.z) + (retreat ? Math.PI : 0)
  const tactical = m.eventId && g.events.data.active?.tactic === 'zange' && q && dist(m, q) > 3
  const bias = tactical ? (m.slot % 2 ? 1 : -1) * 0.52 : 0
  const side = m.detour || 1
  // Let the front rank fight. Arriving raiders fan out around a defender.
  const pack =
    m.eventId && q
      ? g.events.data.active.members.filter((a) => a !== m && a.hp > 0 && dist(m, a) < 1.5)
      : []
  for (const offset of [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.63, -1.63]) {
    const angle = base + bias + offset * side
    const next = { x: m.x + Math.sin(angle) * step, z: m.z + Math.cos(angle) * step }
    if (
      (m.type === 'guard'
        ? dist(m.town, next) >= m.town.r
        : (species[m.type].dmg || m.anger) && safe(next)) ||
      ((m.rangeId || m.elite) && species[m.type].dmg && road(next.x, next.z) < 1.4) ||
      !clear(next, obstacles)
    )
      continue
    if (pack.some((a) => dist(a, next) < Math.min(0.95, dist(a, m)))) continue
    if (m.eventId) m.track.push({ x: m.x, z: m.z })
    m.detour = offset ? Math.sign(offset) * side : 0
    m.a = retreat ? base - Math.PI : angle
    m.x = next.x
    m.z = next.z
    return
  }
  m.roamUntil = 0
}
