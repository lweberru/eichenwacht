import { dist } from '../client/world.js'
import { crosses, fits } from '../client/arenaRooms.js'

// Shortest path around inflated corners. Static visibility edges are shared by all matches.
const graphs = new WeakMap()
function visible(room, a, b) {
  return !room.blocks.some((o) => crosses(o, a, b, 0.319))
}
function graph(room) {
  if (graphs.has(room)) return graphs.get(room)
  const nodes = room.blocks
    .flatMap((o) =>
      o.r
        ? Array.from({ length: 12 }, (_, i) => ({
            x: o.x + (o.r + 0.56) * Math.cos((i * Math.PI) / 6),
            z: o.z + (o.r + 0.56) * Math.sin((i * Math.PI) / 6),
          }))
        : [-1, 1].flatMap((i) =>
            [-1, 1].map((j) => ({
              x: o.x + i * (o.hx + 0.56),
              z: o.z + j * (o.hz + 0.56),
            })),
          ),
    )
    .filter((p) => fits(room, p))
  for (const a of nodes) a.edges = nodes.filter((b) => a !== b && visible(room, a, b))
  graphs.set(room, nodes)
  return nodes
}
export function courtWaypoint(room, p, target) {
  if (visible(room, p, target)) return target
  const queue = new Set(graph(room)),
    cost = new Map(),
    first = new Map()
  for (const q of queue)
    if (visible(room, p, q)) {
      cost.set(q, dist(p, q))
      first.set(q, q)
    }
  while (queue.size) {
    let best,
      score = Infinity
    for (const q of queue) {
      const f = cost.get(q) + dist(q, target)
      if (f < score) {
        score = f
        best = q
      }
    }
    if (!best) break
    if (visible(room, best, target)) return first.get(best)
    queue.delete(best)
    for (const q of best.edges) {
      const value = cost.get(best) + dist(best, q)
      if (queue.has(q) && value < (cost.get(q) ?? Infinity)) {
        cost.set(q, value)
        first.set(q, first.get(best))
      }
    }
  }
  return target
}
