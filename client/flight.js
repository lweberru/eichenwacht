import { outside, wet } from './land.js'
import { altitude } from './relief.js'
import { clear, nearby } from './world.js'
import { depthAt } from './depths.js'

export const launchMs = 2000, flightSpeed = 17, maxFlight = 24, climbRate = 6
export const flying = p => p?.flight?.height > 0
export const landingSite = (p, homes) =>
  !p.room && !depthAt(p) && !wet(p) && !outside(p, .8) && clear(p, nearby(p, homes), .8)

// Both prediction and the simulation use the same clearance above the terrain.
// A low pass must climb before crossing the footprint of a roof or tree.
export function flightStep(p, dx, dz, height, homes) {
  const q = {x:p.x + dx, z:p.z + dz}
  if (outside(q, .8) || depthAt(q)) return false
  if (height < 14 && !clear(q, nearby(q, homes), .8, true)) return false
  if (height < 2 && wet(q)) return false
  if (altitude(q) - altitude(p) > height - 1) return false
  Object.assign(p, q)
  return true
}
