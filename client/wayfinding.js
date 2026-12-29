import { directions } from './routes.js'
import { signs } from './provinces.js'
import { t } from './i18n.js'

const guide = new Map()
const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖']

// The first road segment may point away from the destination. Follow the
// junction graph, just like the full route planner, rather than a straight line.
export function exits(id) {
  if (guide.has(id)) return guide.get(id)
  const post = signs.find((s) => s.id === id)
  if (!post) return []
  const rows = []
  for (const d of directions(post)) {
    if (rows.some((r) => r.dir === d.dir)) continue
    const a = d.points[0],
      b = d.points.find((p) => p.m >= 7) || d.points.at(-1)
    rows.push({ dir: d.dir, name: d.name, distance: d.distance, bearing: Math.atan2(b.x - a.x, b.z - a.z) })
  }
  guide.set(id, rows)
  return rows
}

export function signText(id, forward) {
  return exits(id)
    .map((r) => {
      const arrow =
        forward == null ? '' : arrows[((Math.round(((forward - r.bearing) * 4) / Math.PI) % 8) + 8) % 8] + ' '
      return arrow + t(r.name) + ' · ' + t(r.dir) + ' · ' + r.distance + ' m'
    })
    .join('\n')
}

// A plank follows its road. Choose the inscribed face once, with a common
// reading position on the junction side even when two roads nearly align.
const layouts = new Map()
export function signBoards(id) {
  if (layouts.has(id)) return layouts.get(id)
  const post = signs.find((s) => s.id === id)
  if (!post) return []
  const rows = exits(id)
  const approach = Math.atan2(post.junction.x - post.x, post.junction.z - post.z)
  let best = -Infinity,
    front = approach
  for (let i = -12; i <= 12; i++) {
    const angle = approach + (i * Math.PI) / 36
    const score = Math.min(...rows.map((r) => Math.abs(Math.sin(r.bearing - angle)))) - 0.02 * Math.abs(i)
    if (score > best) {
      best = score
      front = angle
    }
  }
  const boards = rows.map((row, i) => {
    const side = Math.sin(row.bearing - front) >= 0 ? 1 : -1
    const yaw = row.bearing - (side * Math.PI) / 2
    const y = 2.71 - i * 0.49
    const [name, port] = row.name.split(' · ')
    // Local +X is right while looking at the front (+Z).
    const point = (along, depth) => ({
      x: side * along * Math.cos(yaw) + depth * Math.sin(yaw),
      z: -side * along * Math.sin(yaw) + depth * Math.cos(yaw),
    })
    return { name, port: !!port, distance: row.distance, y, side, yaw, point }
  })
  layouts.set(id, boards)
  return boards
}

// Project the board onto the screen so the tip also opens the route planner.
export function boardHit(post, x, y, project) {
  let closest = Infinity
  for (const board of signBoards(post.id)) {
    const edge = (along) => {
      const p = board.point(along, 0.15)
      return project(post.x + p.x, post.z + p.z, board.y)
    }
    const a = edge(-0.56),
      b = edge(1.86)
    if (!a.scale || !b.scale) continue
    const dx = b.x - a.x,
      dy = b.y - a.y
    const f = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)))
    const width = Math.max(8, 0.24 * (a.scale + (b.scale - a.scale) * f))
    closest = Math.min(closest, Math.hypot(x - a.x - f * dx, y - a.y - f * dy) / width)
  }
  return closest
}
