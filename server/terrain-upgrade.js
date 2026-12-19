import { towns, portals, dist, safe, clear, nearby, buildable } from '../client/world.js'
import { species } from '../client/depths.js'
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
    const mode = species[point.type]?.aquatic ? 'water' : species[point.type]?.amphibious ? true : false
    const valid = (p) =>
      clear(p, nearby(p, plots), 0.32, mode) &&
      (point.type === 'fox' || !safe(p)) &&
      portals.every((o) => dist(o, p) >= 3.6)
    if (!valid(point))
      moveToLand(
        point,
        (p) =>
          valid(p) &&
          (mode === 'water' || bank(p.x, p.z) > 0.65) &&
          settled.every((o) => dist(o, p) > 5),
      )
    settled.push(point)
  }
  db.landscapeVersion = 3
}

// Retain the identity and settings of each spawn shifted by the enlarged city limits.
export function settle(db) {
  if (db.settlements >= 2) return
  db.settlements = 2
  const plots = []
  for (const h of db.homes) {
    moveToLand(h, (p) => buildable({ ...p, r: h.r }, plots, [], []))
    plots.push(h)
  }
  for (const o of db.spawns || [])
    if (o.x < 460) {
      const mode = species[o.type]?.aquatic ? 'water' : species[o.type]?.amphibious ? true : false
      const valid = (p) =>
        clear(p, nearby(p, db.homes), 0.32, mode) && (!species[o.type].dmg || !safe(p))
      if (!valid(o))
        moveToLand(
          o,
          (p) =>
            valid(p) &&
            portals.every((q) => dist(p, q) > 4) &&
            db.spawns.every((q) => q === o || dist(p, q) > 3),
        )
    }
  for (const o of [...Object.values(db.players), ...db.loot])
    if (o.x < 460 && !o.trip) moveToLand(o, (p) => clear(p, nearby(p, db.homes), 0.32, true))
}
