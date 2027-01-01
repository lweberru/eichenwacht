import { outside, wet } from './land.js'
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
