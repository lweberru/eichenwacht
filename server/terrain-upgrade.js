import { towns, portals, dist, safe, clear, nearby, buildable } from '../client/world.js'
import { bank } from '../client/land.js'

// Existing worlds own their spawn lists. Never recreate deleted groups, change
// their IDs or overwrite administrator choices when the terrain changes.
const formerTowns = [
  [-10, -244],
  [244, 2],
  [0, 244],
  [-244, 2],
]
function moveToLand(item, valid) {
  if (valid(item)) return
  // Find a local substitute even when a piece of the old map is now open sea.
  for (let i = 1; i <= 36000; i++) {
    const radius = 1.28 * Math.sqrt(i),
      angle = i * 2.39996323
    const p = { x: item.x + Math.cos(angle) * radius, z: item.z + Math.sin(angle) * radius }
    if (valid(p)) {
      Object.assign(item, p)
      return
    }
  }
  throw new Error('Keine freie Ersatzposition für die neue Landschaft gefunden.')
}
export function upgradeLandscape(db) {
  if (db.landscapeVersion >= 3) return
  const plots = []
  for (const h of db.homes) {
    moveToLand(h, (p) => buildable({ ...p, r: h.r }, plots, [], []))
    plots.push(h)
  }
  const open = (p) => clear(p, nearby(p, plots))
  for (const p of Object.values(db.players)) {
    const previous = formerTowns.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < 19)
    if (previous >= 0) {
      const t = towns[previous + 1]
      Object.assign(p, { x: t.x, z: t.z })
    }
    moveToLand(p, open)
  }
  for (const item of db.loot) moveToLand(item, open)
  const settled = []
  for (const point of db.spawns || []) {
    const valid = (p) =>
      open(p) && (point.type === 'fox' || !safe(p)) && portals.every((o) => dist(o, p) >= 3.6)
    if (!valid(point))
      moveToLand(point, (p) => valid(p) && bank(p.x, p.z) > 0.65 && settled.every((o) => dist(o, p) > 5))
    settled.push(point)
  }
  db.landscapeVersion = 3
}
