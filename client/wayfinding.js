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
