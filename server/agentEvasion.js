import { clearShot } from '../client/cover.js'
import { insideField, zonesOfMagic } from '../client/elements.js'
import { clear, dist, nearby, safe } from '../client/world.js'
import { sight } from '../client/depths.js'
import { swimming } from '../client/land.js'
import { samePlane } from './instances.js'
import { halt } from './navigation.js'

// Use only fields that can actually hit this player. In particular a visible
// spell is not a PvP invitation, and AI cannot see an untriggered trap.
function hazards(g, p) {
  const fields = []
  for (const { area, owner, duel } of g.fields.active) {
    if (
      (!g.arena && duel !== p.id) ||
      area.until <= g.now ||
      area.start > g.now ||
      area.rune || area.blast ||
      zonesOfMagic[area.key].trigger ||
      dist(area, p) > 12
    )
      continue
    const s = g.online.get(owner.id)
    if (
      s?.p !== owner ||
      s.away ||
      owner.trip ||
      owner.room ||
      !samePlane(owner, area) ||
      !g.canPvP(owner, p, true) ||
      !clearShot(g, area, p)
    )
      continue
    fields.push(area)
  }
  for (const f of g.hunterFields?.active || []) {
    if (
      !['F18', 'F21', 'F24'].includes(f.id) ||
      f.armed ||
      dist(f, p) > 12 ||
      !g.hunterFields.live(f) ||
      !g.hunterFields.hostile(f, p)
    )
      continue
    fields.push(f)
  }
  return fields
}
function danger(fields, point, margin = 0) {
  return fields.some((f) =>
    f.radius !== undefined ? dist(point, f) <= f.radius + margin : insideField(f, point, undefined, margin),
  )
}

// Look just ahead when pursuing an enemy. Try a tangent around the hazard
// rather than immediately charging back through the edge we just crossed.
export function skirt(g, r, enemy, stop) {
  const p = r.s.p
  if (!r.hazards?.length || dist(p, enemy) <= stop) return false
  const heading = Math.atan2(enemy.x - p.x, enemy.z - p.z)
  const length = Math.min(2.6, dist(p, enemy) - stop)
  const step = (a, d) => ({ x: p.x + d * Math.sin(a), z: p.z + d * Math.cos(a) })
  if (!danger(r.hazards, step(heading, Math.min(length, 1))) && !danger(r.hazards, step(heading, length)))
    return false
  const obstacles = nearby(p, g.db.homes)
  const side = r.skirtSide || 1
  for (const angle of [0.85, 1.35, 1.76])
    for (const sign of [side, -side]) {
      const a = heading + sign * angle
      const end = step(a, 1.8)
      if (
        [step(a, 0.5), step(a, 1), end].some(
          (q) => danger(r.hazards, q, 0.15) || !clear(q, obstacles) || !sight(p, q),
        )
      )
        continue
      r.skirtSide = sign
      walk(g, r, end, heading)
      return true
    }
  halt(g, r)
  return true
}
export function combatStep(g, r, foe) {
  const { p } = r.s
  const facing = Math.atan2(foe.x - p.x, foe.z - p.z)
  const side = r.skirtSide || 1
  const blocks = nearby(p, g.db.homes, 6)
  for (const turn of [Math.PI, side * Math.PI / 2, -side * Math.PI / 2]) {
    const a = facing + turn
    const step = d => ({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d })
    const end = step(1.7)
    if ([step(0.45), step(0.9), step(1.35), end].some(q =>
        !clear(q, blocks) || !sight(p, q) || swimming(q, g.elements.ice) || safe(q))) continue
    r.stepAt = g.now + 2200
    walk(g, r, end, facing)
    return true
  }
  return false
}
function walk(g, r, to, facing) {
  const p = r.s.p
  r.path = r.via = r.check = null
  g.handle(r.s, { op: 'move', facing, dx: to.x - p.x, dz: to.z - p.z, x: to.x, z: to.z, stop: 0.1 })
}

export function evade(g, r) {
  const p = r.s.p
  const previous = r.avoid
  r.avoid = null
  r.hazards = null
  if (g.fields.active.length || g.hunterFields?.active.length) r.hazards = hazards(g, p)
  const fields = r.hazards
  if (!fields?.length || !danger(fields, p)) {
    if (previous) halt(g, r)
    if (!fields?.length) r.skirtSide = 0
    return false
  }
  if (p.rootUntil > g.now || p.stunnedUntil > g.now || p.boat) return false
  // Reuse a reachable exit between decisions. A push, new spell or blocked
  // route invalidates it. No path search per simulation tick.
  let best =
    previous &&
    previous.until > g.now &&
    !danger(fields, previous, 0.25) &&
    dist(previous, p) < previous.distance - 0.12
      ? previous
      : null
  if (!best) {
    let score = Infinity
    const obstacles = nearby(p, g.db.homes, 9)
    const foe = r.revenge?.player
    const angle = foe ? Math.atan2(foe.x - p.x, foe.z - p.z) : p.a || 0
    for (let i = 0; i < 16; i++) {
      const a = angle + (i * Math.PI) / 8,
        dx = Math.sin(a),
        dz = Math.cos(a)
      for (let d = 0.4; d <= 8.41 && d < score; d += 0.4) {
        const q = { x: p.x + d * dx, z: p.z + d * dz }
        if (!clear(q, obstacles, 0.33, true) || swimming(q, g.elements.ice) || !sight(p, q) || safe(q)) break
        if (danger(fields, q, 0.55)) continue
        const cost = d + (foe ? dist(q, foe) * 0.13 : 0)
        if (cost < score) {
          score = cost
          best = { ...q, until: g.now + 2400 }
        }
        break
      }
    }
  }
  if (!best) return false
  r.avoid = best
  best.distance = dist(best, p)
  r.task = 'Kampf · Weicht Flächenschaden aus'
  walk(g, r, best)
  return true
}
