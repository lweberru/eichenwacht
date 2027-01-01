import { outside, wet } from './land.js'
import { overlaps } from './townPlans.js'
import { clear, nearby } from './world.js'
import { depthAt } from './depths.js'

export const launchMs = 2000, flightSpeed = 17, maxFlight = 24, climbRate = 6
export const flying = p => p?.flight?.height > 0
export const landingSite = (p, homes) =>
  !p.room && !depthAt(p) && !wet(p) && !outside(p, .8) && clear(p, nearby(p, homes), .8)

// Only the limits of the overworld constrain horizontal flight. Client
// prediction never needs to know which ground objects the server has loaded.
export function flightStep(p, dx, dz) {
  const q = {x:p.x + dx, z:p.z + dz}
  if (outside(q, .8) || depthAt(q)) return false
  Object.assign(p, q)
  return true
}

const tall = new Set(['beacon','keep','lodge','watch','drowHouse','oakShrine','tower'])
function clearance(o) {
  if (o.cover) return o.cover + 1
  if (o.type === 'tree') return 6 * o.s + 1
  if (o.type === 'rock') return 1.16 * o.s + .8
  if (o.type === 'wall') return 3 * o.s + 1
  if (o.type === 'palace') return 15
  if (!o.type || o.type === 'house' || tall.has(o.type)) return 10
  return 3.5
}

function obstacleKind(o) {
  if (o.type === 'tree' || o.type === 'rock') return o.type
  if (o.type === 'wall' || o.barrier || o.type === 'fence') return 'wall'
  if (o.cover || o.type === 'house' || o.type === 'palace' || tall.has(o.type)) return 'roof'
  return 'object'
}

// Look ahead only along the current heading. Each metre of distance allows
// another metre of climb before contact. Reuse a single spatial query.
export function flightClearance(p, homes, dx = 0, dz = 0) {
  const ahead = dx || dz ? 16 : 0
  let floor = wet(p) ? 2 : 0, obstacle = floor ? 'water' : undefined
  for (const o of nearby(p, homes, ahead + 2)) {
    const top = clearance(o)
    if (top <= floor) continue
    for (let d = 0; d <= ahead && top - d > floor; d++) {
      // A tree's collision radius is its trunk. Overhanging leaves are passable.
      if (!overlaps(o, p.x + d*dx, p.z + d*dz, .8)) continue
      obstacle = obstacleKind(o)
      floor = top - d
      break
    }
  }
  return { floor:Math.min(maxFlight, floor), obstacle }
}
