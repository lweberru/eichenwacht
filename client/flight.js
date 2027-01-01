import { outside, wet } from './land.js'
import { clear, nearby } from './world.js'
import { depthAt } from './depths.js'

export const launchMs = 2000, flightSpeed = 17, maxFlight = 24, climbRate = 6
export const landingHeight = .65

// Positive camera angles look down. The horizon and a shallow view of
// the ground are both level flight. The server caps the vertical speed.
export function pitchLift(pitch) {
  if (!Number.isFinite(pitch)) return 0
  if (pitch < -3) return Math.min(1, (-3-pitch)/18)
  if (pitch > 12) return -Math.min(1, (pitch-12)/20)
  return 0
}

export function flightPitch(camera, dx, dz) {
  const forward = dx*Math.sin(camera.forward) + dz*Math.cos(camera.forward)
  return forward > .25 ? Math.round(camera.pitch) : 0
}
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
