import { airTime, mountAirTime, slope } from '../client/relief.js'
import { combatTime } from '../client/survival.js'
import { clear, dist, localObjects, nearby, travelSpeed, town } from '../client/world.js'
import { road, swimming, fishing, lakeEdge, bank, faceWater } from '../client/land.js'

// A short search handles trees, rocks and houses. Only if a lake cuts
// across the route do we also plan a longer series of shore waypoints.
function acrossLake(p, target, ice) {
  const length = dist(p, target)
  for (let d = 1; d < Math.min(75, length); d += 2) {
    const x = p.x + ((target.x - p.x) * d) / length,
      z = p.z + ((target.z - p.z) * d) / length
    if (lakeEdge(x, z) < 0 && swimming({ x, z }, ice)) return true
  }
  return false
}

export function route(g, p, target, radius, avoid = [], coarse = false, allowLake = false) {
  const ice = g.elements.ice
  const forbidden = (q) => !allowLake && lakeEdge(q.x, q.z) < 0 && swimming(q, ice)
  const stride = coarse ? 6 : 0.98
  const blocks = coarse
    ? []
    : localObjects(p, 26)
        .filter((o) => o.r && o.type !== 'peak')
        .concat(g.db.homes)
  const start = { x: p.x, z: p.z, i: 0, j: 0, cost: 0, score: 0 }
  const queue = [start],
    seen = new Set([0])
  let best = start
  for (let count = 0; queue.length && count < (coarse ? 1800 : 360); count++) {
    let index = 0
    for (let k = 1; k < queue.length; k++) if (queue[k].score < queue[index].score) index = k
    const parent = queue[index]
    queue[index] = queue.at(-1)
    queue.pop()
    const distance = dist(parent, target)
    if (distance < dist(best, target)) best = parent
    if (distance <= radius || dist(p, parent) > (coarse ? 190 : 17)) break
    for (let i = parent.i - 1; i <= parent.i + 1; i++)
      for (let j = parent.j - 1; j <= parent.j + 1; j++) {
        const key = i * 512 + j
        if (seen.has(key)) continue
        const x = p.x + i * stride,
          z = p.z + j * stride
        const end = { x, z },
          mid = { x: (parent.x + x) / 2, z: (parent.z + z) / 2 }
        if (forbidden(end) || !clear(end, blocks, 0.365, true)) {
          seen.add(key)
          continue
        }
        if (forbidden(mid) || !clear(mid, blocks, 0.33, true)) continue
        seen.add(key)
        // Prefer a detour around remembered danger, but keep narrow roads passable.
        let risk = 1
        for (const h of avoid)
          if (dist(h,end) < (h.radius || 14)) risk = Math.max(risk,h.cost ?? 3)
        const wet = swimming(end, ice) || (coarse && swimming(mid, ice))
        const paved = !coarse && !wet && !allowLake && road(x,z) < 0
        const cost = parent.cost + dist(parent, end) * (wet && !allowLake ? 3 : paved ? 0.88 : 1) * risk
        queue.push({ x, z, i, j, cost, score: cost + 1.24 * dist({ x, z }, target), parent })
      }
  }
  const points = []
  for (let n = best; n.parent; n = n.parent) points.unshift({ x: n.x, z: n.z })
  return points
}
// Skip the wet waypoints only when one normal jump can reach a clear, dry bank.
function jumpStream(g, r, goal) {
  const { s } = r, { p } = s, { now } = g, ice = g.elements.ice
  if (r.allowLake || r.crossingCheck > now || p.boat || p.room || s.saddle || s.art ||
      p.sp < 14 || p.cooldowns?.leap > now || p.rootUntil > now || p.stunnedUntil > now ||
      !swimming(goal, ice) || swimming(p, ice) || lakeEdge(goal.x, goal.z) < 0) return false
  r.crossingCheck = now + 2500
  const landing = r.path.find(q => !swimming(q, ice))
  if (!landing) return false
  const dx = landing.x - p.x, dz = landing.z - p.z, distance = dist(p, landing)
  const duration = p.mount ? mountAirTime : airTime
  const run = !(p.hidden > now || p.cloakUntil > now)
  if (distance > (duration - 80) * travelSpeed(p, false, run, now) / 1000) return false
  const obstacles = nearby(p, g.db.homes, Math.max(6, distance))
  for (let d = 0; d < distance; d += 0.3) {
    const q = { x: p.x + dx * d / distance, z: p.z + dz * d / distance }
    if (!clear(q, obstacles, 0.36, true) || slope(q, dx, dz) > 0.7 || lakeEdge(q.x, q.z) < 0) return false
  }
  if (g.crossingRoll() >= (p.litUntil > now ? 0.9 : 0.65)) return false
  g.handle(s, { op: 'leap' })
  if (!(p.cooldowns?.leap > now)) return false
  g.handle(s, { op: 'move', dx, dz, x: landing.x, z: landing.z, stop: 0, run })
  r.crossingUntil = now + duration
  r.path = null
  r.check = null
  return true
}

// A plan lasts several ticks. Continue along its checked segments without asking
// the decision engine for a new plan every time a short waypoint is reached.
export function followRoute(g,r) {
  const {s,path} = r, {p,goal} = s
  if (!goal || !path || path.length < 2 || goal.x !== path[0].x || goal.z !== path[0].z ||
      p.death || p.jail || p.trip || p.room || s.art || s.saddle || s.match || s.away ||
      p.stunnedUntil > g.now || p.rootUntil > g.now || dist(p,goal) > 0.24) return
  path.shift()
  const next = path[0]
  if (jumpStream(g,r,next)) return
  const pace = s.cruise
  g.handle(s,{op:'move',dx:next.x-p.x,dz:next.z-p.z,...next,stop:0.01,
    run:s.run && !(p.hidden > g.now || p.cloakUntil > g.now)})
  s.cruise = pace
}

export function travelPlan(g,r,target) {
  const p = r.s.p, traits = r.profile?.traits
  const drive = (traits?.ambition ?? 3) - (traits?.patience ?? 3)
  const urgent = !!(r.escape || r.onMission || p.team || combatTime(p,g.now))
  const stroll = !urgent && !p.mount && !!town(p)
  const sprint = !stroll && dist(target,p) > (urgent ? 12 : 16-drive) &&
    p.sp > (urgent ? 58 : 66-drive*3) && !(p.hidden > g.now || p.cloakUntil > g.now)
  return {sprint,pace:urgent || sprint || p.mount ? 1 :
    stroll ? 0.62+drive*0.035 : 0.91+drive*0.02}
}

export function approach(g, r, target, stop = 1.84) {
  const s = r.s,
    p = s.p,
    now = g.now
  if (r.crossingUntil > now) return false
  if (dist(p, target) <= stop) {
    halt(g, r)
    return true
  }
  const allowLake = !!r.escape || target === r.stroke
  if (r.via && (dist(r.via.to, target) > 10 || allowLake)) r.via = null
  if (!r.path?.length || dist(target, r.dest) > 2.5 || r.fresh < now || allowLake !== r.allowLake) {
    if (!allowLake && !r.via && acrossLake(p, target, g.elements.ice)) {
      const points = route(g, p, target, Math.max(stop, 6), [], true).filter(
        (q) => !swimming(q, g.elements.ice),
      )
      if (points.length) r.via = { to: { x: target.x, z: target.z }, points }
    }
    const via = r.via?.points
    while (via?.length && dist(p, via[0]) < 3) via.shift()
    if (!via?.length) r.via = null
    const next = via?.[0]
    r.allowLake = allowLake
    const avoid =
      r.onMission || r.escorted
        ? []
        : r.profile?.lessons?.filter((h) => h.until > now && dist(p, h) < 34 && dist(target, h) > 14)
    const caution = r.avoidBoss && dist(p,r.avoidBoss) < 46
      ? [...(avoid || []), {x:r.avoidBoss.x,z:r.avoidBoss.z,radius:26}] : avoid
    const detours = !allowLake && !r.onMission && !r.escorted && !p.team && !s.escort && !combatTime(p,now) &&
      g.experience?.detours(p,target,r.profile?.traits?.courage)
    const risks = detours?.length ? [...(caution || []), ...detours] : caution
    r.path = route(g, p, next || target, next ? 2 : stop, risks, false, allowLake)
    r.dest = { x: target.x, z: target.z }
    r.fresh = now + 6500
  }
  while (r.path.length && dist(p, r.path[0]) < 0.24) r.path.shift()
  const goal = r.path[0] || r.via?.points[0] || target
  if (!r.check || dist(p, r.check) > 1) {
    r.check = { x: p.x, z: p.z, at: now }
  } else if (now - r.check.at > 4000) {
    r.via = null
    if (r.escape) {
      r.escape = null
      r.check = null
      r.path = null
      return false
    }
    if (target.id) r.blocked.set(target.id, now + 30000)
    r.path = null
    r.check = null
    r.intent = null
    r.rethink = 0
    r.detour = now + 1100
    const angle = Math.atan2(target.x - p.x, target.z - p.z) + Math.PI * 0.61
    for (const sign of [1, -1]) {
      const dx = sign * Math.sin(angle) * 3,
        dz = sign * Math.cos(angle) * 3
      const side = { x: p.x + dx, z: p.z + dz }
      if (!swimming(side, g.elements.ice) && !acrossLake(p, side, g.elements.ice))
        return g.handle(s, { op: 'move', dx, dz, ...side, stop: 0.1 })
    }
    return halt(g, r)
  }
  // Don't fall back to a straight swim if the local search had no dry step.
  if (!allowLake && !r.path.length && acrossLake(p, goal, g.elements.ice)) return false
  if (jumpStream(g, r, goal)) return false
  const {sprint,pace}=travelPlan(g,r,target)
  g.handle(s, {
    op: 'move',
    dx: goal.x - p.x,
    dz: goal.z - p.z,
    x: goal.x,
    z: goal.z,
    stop: goal === target ? stop * 0.8 : 0.01,
    run: sprint,
  })
  s.cruise = pace
  return false
}
export function halt(g, r) {
  if (r.s.dx || r.s.dz) g.handle(r.s, { op: 'move', dx: 0, dz: 0 })
  r.path = null
  r.check = null
  r.via = null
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

// For an interrupted crossing, check the forward bank first. Otherwise
// choose a nearby landing that doesn't lead straight towards an attacker.
function landing(g, r, enemy) {
  const p = r.s.p
  const usable = (q) => bank(q.x, q.z) > 0.6 && clear(q, nearby(q, g.db.homes), 0.48)
  if (!enemy && !r.stroke && r.dest && dist(p, r.dest) > 0) {
    const forward = [...(r.path || []), ...(r.via?.points || [])].find((q) => dist(p, q) < 12 && usable(q))
    if (forward) return forward
    const length = dist(p, r.dest)
    for (let d = 1; d <= 12; d++) {
      const q = { x: p.x + ((r.dest.x - p.x) * d) / length, z: p.z + ((r.dest.z - p.z) * d) / length }
      if (usable(q)) return q
    }
  }
  let best,
    score = Infinity
  const away = enemy ? Math.atan2(p.x - enemy.x, p.z - enemy.z) : 0
  for (let d = 1; d <= 260 && d < score; d += 1.5) {
    for (let i = 0; i < 32; i++) {
      const a = away + (i * Math.PI) / 16
      const cost = d + (enemy ? 6 * (1 - Math.cos(a - away)) : 0)
      if (cost >= score) continue
      const q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }
      if (usable(q)) {
        best = q
        score = cost
      }
    }
  }
  return best || { x: 0, z: 0 }
}

export function swimToLand(g, r, enemy) {
  if (!r.escape || (enemy && !r.escape.alarmed)) {
    const goal = landing(g, r, enemy)
    r.escape = { ...goal, alarmed: !!enemy }
    r.path = null
    r.check = null
    r.detour = 0
    if (r.intent === 'swim') r.intent = null
    r.stroke = null
  }
  r.task = 'Schwimmt ans Ufer'
  return approach(g, r, r.escape, 0.2)
}

export function swimPractice(g, r) {
  const p = r.s.p
  r.shore ??= shore(g, p)
  if (!r.shore) return true
  if (!r.stroke) {
    if (!approach(g, r, r.shore, 0.45)) return false
    const a = faceWater(r.shore)
    for (let d = 4; d >= 1; d -= 0.5) {
      const q = { x: r.shore.x + Math.sin(a) * d, z: r.shore.z + Math.cos(a) * d }
      if (swimming(q, g.elements.ice) && clear(q, nearby(q, g.db.homes), 0.4, true)) {
        r.stroke = { ...q, until: g.now + 5000 }
        break
      }
    }
  }
  return !r.stroke || r.stroke.until <= g.now || approach(g, r, r.stroke, 0.4)
}
