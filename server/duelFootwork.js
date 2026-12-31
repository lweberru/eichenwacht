import { singleReach } from '../client/arcana.js'
import { dist } from '../client/world.js'
import { weapons, maxima } from '../client/progression.js'
import { clearShot } from '../client/cover.js'
import { crosses, fits } from '../client/arenaRooms.js'
import { insideField } from '../client/elements.js'
import { halt } from './navigation.js'

// Bounded local steps only. Check both the full path and the destination.
// A field can continue working while the caster breaks the archer's line of fire.
export function duelStep(g, r, enemy, foes, party) {
  const { s } = r,
    { p } = s,
    { leagueRoom: room, now } = g
  if (!room || weapons[p.weapon].group === 'melee' || p.rootUntil > now) return false
  const melee = weapons[enemy.weapon].group === 'melee',
    d = dist(p, enemy)
  const open = clearShot(g, p, enemy)
  if (!melee && !open && r.coverUntil > now && r.coverFrom === enemy.id) {
    halt(g, r)
    return true
  }
  if (!open || r.hazards?.length || (melee ? d >= 10 : p.weapon !== 'magic' || enemy.weapon === 'magic'))
    return false
  if (r.stepUntil > now && s.goal) return true
  if (r.stepAt > now) return false
  const fields = g.fields.active.filter(
    (f) => f.owner === p && f.area.until > now && !f.area.blast && f.area.key !== 'trap',
  )
  const recover = p.mp < 45 || p.hp < maxima(p).hp * 0.68
  const strafe = !melee && d >= 7 && d <= 18
  const angle = Math.atan2(enemy.x - p.x, enemy.z - p.z)
  const ally = party.find((q) => q !== p && dist(q, p) <= singleReach && q.hp < maxima(q).hp * 0.65)
  const threats = foes.filter((q) => weapons[q.weapon].group === 'melee' && clearShot(g, p, q))
  let best,
    high = 0
  for (const length of melee ? [3.6, 1.8] : [2.4, 4.8]) {
    for (let i = 0; i < 12; i++) {
      const a = angle + (i * Math.PI) / 6
      const q = { x: p.x + length * Math.sin(a), z: p.z + length * Math.cos(a) }
      if (!fits(room, q) || room.blocks.some((b) => crosses(b, p, q, 0.319))) continue
      if (ally && (dist(ally, q) > singleReach || !clearShot(g, q, ally))) continue
      const gap = dist(q, enemy),
        cover = !clearShot(g, q, enemy)
      if (gap > 21 || threats.some((t) => dist(t, q) < Math.min(5, dist(t, p)))) continue
      const screen = fields.some((f) =>
        insideField(f.area, { x: q.x * 0.35 + enemy.x * 0.65, z: q.z * 0.35 + enemy.z * 0.65 }),
      )
      const lateral = strafe ? 2 * Math.abs(Math.sin(a - angle)) : 0
      const score = melee
        ? gap - d - (cover ? 1 : 0)
        : (cover && (fields.length || recover) ? 10 : 0) +
          (screen ? 4 : 0) +
          lateral -
          Math.abs(gap - 14) * 0.3
      if (score > high) {
        high = score
        best = { q, cover }
      }
    }
  }
  r.stepAt = now + (melee ? 1250 : 3100)
  if (!best) return false
  if (best.cover && !melee) {
    r.coverUntil = now + 1950
    r.coverFrom = enemy.id
  }
  r.stepUntil = now + 1050
  const { q } = best
  g.handle(s, {
    op: 'move',
    facing: angle,
    dx: q.x - p.x,
    dz: q.z - p.z,
    x: q.x,
    z: q.z,
    stop: 0.1,
    run: p.sp > 35,
  })
  return true
}
