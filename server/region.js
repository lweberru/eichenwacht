import { dist } from '../client/world.js'
import { sameArea } from './instances.js'

export const regionRadius = 40

// The local channel crosses neither room boundaries nor dungeon instances.
export function sameRegion(sender, reader) {
  const p = sender.p, q = reader.p
  return !p.trip && !q.trip && !sender.match && !reader.match && !p.jail && !q.jail &&
    sameArea(p, q) && dist(p, q) <= regionRadius
}
