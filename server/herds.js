import { biome, bank } from '../client/land.js'
import { clear, nearby, dist, portals, towns } from '../client/world.js'
import { inYard, districtAt } from '../client/townPlans.js'
import { trackable } from '../client/mounts.js'
import { offRoad } from './habitats.js'

function pasture(g, q, type) {
  return biome(q.x, q.z) === trackable[type].habitat && bank(q.x, q.z) > 2 &&
    !districtAt(q) && !inYard(q.x, q.z, 3) && portals.every(o => dist(o,q) > 9) &&
    clear(q, nearby(q, g.db.homes), 1.2)
}

// A stock point defines a population slot. Its saved coordinates remain editable.
// Build the incoming stretch once, then retain only the last few dozen actual steps.
export function arrival(g, m) {
  const path = [{ x:m.x, z:m.z }]
  let a = Math.random() * Math.PI * 2
  for (let i=0; i<36; i++) {
    const p = path[0]
    let next
    for (const turn of [0, .45, -.45, .95, -.95, 1.45, -1.45]) {
      const angle = a + turn + Math.random() * .32 - .16
      const q = { x:p.x + Math.sin(angle)*1.3, z:p.z + Math.cos(angle)*1.3 }
      if (!pasture(g,q,m.type) || dist(q,m) < dist(p,m)) continue
      next = q
      a = angle
      break
    }
    if (!next) break
    path.unshift(next)
  }
  return path
}

export function restHerd(g,m) {
  if (m.herd) (g.db.herdRest ??= {})[m.point] = m.returnAt
}

export function placeHerd(g, m) {
  const timers = g.db.herdRest
  if (timers?.[m.point] > (g.now ?? Date.now())) {
    m.hp = 0
    m.returnAt = timers[m.point]
    return false
  }
  if (timers) delete timers[m.point]
  const players = g.players
  for (let i=0; i<500; i++) {
    const q = { x:Math.random()*660-330, z:Math.random()*660-330 }
    if (dist(m,q)<38 || !pasture(g,q,m.type) || !offRoad(q,7) ||
        towns.some(t => dist(q,t)<t.r+18) || players.some(o => dist(q,o)<52) ||
        g.mobs.some(o => o!==m && o.hp>0 && dist(q,o)<(o.herd?34:7))) continue
    const candidate = { ...q, type:m.type }
    const skill = trackable[m.type].track
    const path = arrival(g,candidate)
    // Reject cul-de-sacs, even when the pasture itself would be large enough.
    if (path.slice(1).filter(p => legible(p,candidate,skill)).length < 4) continue
    Object.assign(m.base, q)
    Object.assign(m, q)
    m.pathPrints = path
    return true
  }
  // Even a crowded pasture should never cause a visible pop at the original point.
  m.hp = 0
  m.returnAt = (g.now ?? Date.now()) + 15000
  return false
}

export function graze(g,m) {
  for (let i=0; i<6; i++) {
    const a = Math.random()*Math.PI*2, r = Math.random()*13
    const q = { x:m.base.x+Math.sin(a)*r, z:m.base.z+Math.cos(a)*r }
    if (pasture(g,q,m.type) && offRoad(q,4)) return q
  }
  return {x:m.x,z:m.z}
}

export function rememberStep(m) {
  const path = m.pathPrints
  if (!path || dist(m,path.at(-1)) < 1.25) return
  path.push({x:m.x,z:m.z})
  if (path.length>44) path.shift()
}

function legible(p,m,skill) {
  if (dist(p,m)<10-skill*.05) return false
  const key = Math.floor(p.x*23+p.z*17)
  return Math.abs(key%10) >= Math.floor((100-skill)/20)
}

// Aim for an actual readable print on the older part of the track.
// A grazed-out patch can lack a trail even when the animal is nearby.
export function trailStart(m, skill) {
  const path = m.pathPrints
  const prints = path.slice(1).filter(p => legible(p,m,skill))
  return prints[Math.floor(prints.length*.25)]
}

// Quantised, local prints only. No target, map pin, or line to the animal itself.
export function readPrints(s,m) {
  const {name,until,skill} = s.trail
  const prints = []
  const path = m.pathPrints
  for (let i=1; i<path.length; i++) {
    const p = path[i], prev = path[i-1]
    if (dist(p,s.p)>12+skill*.16 || !legible(p,m,skill)) continue
    prints.push([Math.round(p.x*10), Math.round(p.z*10), Math.round(Math.atan2(p.x-prev.x,p.z-prev.z)*100)])
  }
  return {name,until,skill,prints,paw:m.type==='mistfox'}
}
