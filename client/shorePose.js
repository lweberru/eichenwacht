import { brookDepth } from './arenaRooms.js'
import { bank, swimming } from './land.js'

function smooth(x) {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}

// Visual only. The server and motion prediction still use swimming from the first wet step.
// Keep the actor origin at the surface for waves, shadows, targeting and network interpolation.
export function shorePose(actor, player, ice, jump, dt) {
  const wet = !jump && !player.vehicle && !player.boat && !player.mount && swimming(actor.position, ice)
  const { x, z } = actor.position
  const distance = !wet ? 0 : x > 3900 ? brookDepth(x, z) : -bank(x, z)
  const swim = smooth((distance - 1) / 1.2)
  const wade = 0.72 * smooth(distance / 1.3) * (1 - swim)
  const blend = 1 - Math.exp(-dt * 12)
  actor.swim += (swim - actor.swim) * blend
  actor.wade += (wade - actor.wade) * blend
  if (actor.swim < 0.0001) actor.swim = 0
  if (actor.wade < 0.0001) actor.wade = 0
}

export function shoreHeight(actor, standing, afloat) {
  return actor ? standing - (actor.wade || 0) + (afloat - standing) * (actor.swim || 0) : standing
}
