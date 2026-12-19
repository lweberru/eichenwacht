import { clear, dist, localObjects } from '../client/world.js'
import { swimming, fishing } from '../client/land.js'

// Receding horizon, limited search. Only produces waypoints. The normal
// player movement code still resolves collisions, stamina, slope and water.
export function route(g, p, target, radius, avoid = []) {
  const blocks = localObjects(p, 26)
    .filter((o) => o.r && o.type !== 'peak')
    .concat(g.db.homes)
  const start = { x: p.x, z: p.z, i: 0, j: 0, cost: 0, score: 0 }
  const queue = [start],
    seen = new Set([0])
  let best = start
  for (let count = 0; queue.length && count < 360; count++) {
    let index = 0
    for (let k = 1; k < queue.length; k++) if (queue[k].score < queue[index].score) index = k
    const parent = queue[index]
    queue[index] = queue.at(-1)
    queue.pop()
    const distance = dist(parent, target)
    if (distance < dist(best, target)) best = parent
    if (distance <= radius || dist(p, parent) > 17) break
    for (let i = parent.i - 1; i <= parent.i + 1; i++)
      for (let j = parent.j - 1; j <= parent.j + 1; j++) {
        const key = i * 512 + j
        if (seen.has(key)) continue
        const x = p.x + i * 0.98,
          z = p.z + j * 0.98
        if (!clear({ x, z }, blocks, 0.365, true)) {
          seen.add(key)
          continue
        }
        if (!clear({ x: (parent.x + x) / 2, z: (parent.z + z) / 2 }, blocks, 0.33, true)) continue
        seen.add(key)
        // Prefer a detour around remembered danger, but keep narrow roads passable.
        const risk = avoid.some((h) => dist(h, { x, z }) < 14) ? 3 : 1
        const cost = parent.cost + dist(parent, { x, z }) * (swimming({ x, z }) ? 1.42 : 1) * risk
        queue.push({ x, z, i, j, cost, score: cost + 1.24 * dist({ x, z }, target), parent })
      }
  }
  const points = []
  for (let n = best; n.parent; n = n.parent) points.unshift({ x: n.x, z: n.z })
  return points
}
export function approach(g, r, target, stop = 1.84) {
  const s = r.s,
    p = s.p,
    now = g.now
  if (dist(p, target) <= stop) {
    halt(g, r)
    return true
  }
  if (!r.path?.length || dist(target, r.dest) > 2.5 || r.fresh < now) {
    const avoid =
      r.onMission || r.escorted
        ? []
        : r.profile?.lessons?.filter((h) => h.until > now && dist(p, h) < 34 && dist(target, h) > 14)
    r.path = route(g, p, target, stop, avoid)
    r.dest = { x: target.x, z: target.z }
    r.fresh = now + 6500
  }
  while (r.path.length && dist(p, r.path[0]) < 0.24) r.path.shift()
  const goal = r.path[0] || target
  if (!r.check || dist(p, r.check) > 1) {
    r.check = { x: p.x, z: p.z, at: now }
  } else if (now - r.check.at > 4000) {
    if (target.id) r.blocked.set(target.id, now + 30000)
    r.path = null
    r.check = null
    r.intent = null
    r.rethink = 0
    r.detour = now + 1100
    const angle = Math.atan2(target.x - p.x, target.z - p.z) + Math.PI * 0.61
    return g.handle(s, { op: 'move', dx: Math.sin(angle), dz: Math.cos(angle) })
  }
  g.handle(s, {
    op: 'move',
    dx: goal.x - p.x,
    dz: goal.z - p.z,
    x: goal.x,
    z: goal.z,
    stop: goal === target ? stop * 0.8 : 0.01,
    run: dist(target, p) > 12 && p.sp > 58,
  })
  return false
}
export function halt(g, r) {
  if (r.s.dx || r.s.dz) g.handle(r.s, { op: 'move', dx: 0, dz: 0 })
  r.path = null
  r.check = null
}
export function shore(g, p) {
  for (let d = 0; d < 150; d += 1.8)
    for (let i = 0; i < 32; i++) {
      const t = (i * Math.PI) / 16,
        h = { x: p.x + Math.sin(t) * d, z: p.z + Math.cos(t) * d }
      if (
        fishing(h) &&
        clear(
          h,
          localObjects(h, 6)
            .filter((o) => o.r)
            .concat(g.db.homes),
          0.55,
        )
      )
        return h
    }
}
