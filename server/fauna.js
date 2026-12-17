import { fauna } from '../client/bestiary.js'
import { biome, bank } from '../client/land.js'
import { clear, nearby, dist, towns, portals, random, creatures } from '../client/world.js'

// Append only new IDs once. Administrator edits and deleted groups stay intact.
export function addFauna(db) {
  if (db.faunaVersion >= 1) return
  db.faunaVersion = 1
  const points = db.spawns
  // Hand-authored worlds without any stock points keep their own roster.
  if (!points.some((p) => /^(a\d+|d[01]-\d+)$/.test(p.id))) return
  let room = 1200 - points.reduce((n, p) => n + p.count, 0)
  const ids = new Set(points.map((p) => p.id))
  const place = (point, gap) => {
    if (
      !room ||
      ids.has(point.id) ||
      !clear(point, nearby(point, db.homes), 0.55) ||
      points.some((q) => dist(q, point) < gap)
    )
      return false
    points.push({ count: 1, seconds: 45, ...point })
    ids.add(point.id)
    room--
    return true
  }
  // These are already present when creating a brand new world.
  for (const p of creatures) if (p.type in fauna) place(p, 3.8)
  const roll = random(39071)
  for (const [type, kind] of Object.entries(fauna)) {
    if (['crypt', 'mine'].includes(kind.habitat)) continue
    let count = 0
    for (let i = 0; i < 8500 && count < 18 && room; i++) {
      const x = roll() * 696 - 348,
        z = roll() * 696 - 348,
        p = { x, z }
      if (
        biome(x, z) !== kind.habitat ||
        bank(x, z) < 1.6 ||
        portals.some((q) => dist(q, p) < 9) ||
        towns.some((t) => dist(t, p) < t.r + (kind.dmg ? 14 : 3))
      )
        continue
      if (place({ x, z, id: 'wild-' + type + '-' + i, type }, 12)) count++
    }
  }
}

// A small, fixed herd per world. An edited or deleted spawn stays edited or deleted.
export function addHerds(db, mounts) {
  if (db.herdVersion) return
  db.herdVersion = 1
  if (!db.spawns.some((p) => /^a\d+$/.test(p.id))) return
  let room = 1200 - db.spawns.reduce((n, p) => n + p.count, 0)
  const roll = random(192377)
  for (const [type, v] of Object.entries(mounts)) {
    let count = db.spawns.filter((p) => p.type === type).length
    for (let i = 0; i < 10000 && count < v.spots && room > 0; i++) {
      const x = roll() * 660 - 330,
        z = roll() * 660 - 330,
        p = { x, z }
      if (
        biome(x, z) !== v.habitat ||
        bank(x, z) < 4 ||
        !clear(p, nearby(p, db.homes), 1.2) ||
        towns.some((t) => dist(t, p) < t.r + 18) ||
        portals.some((q) => dist(q, p) < 8) ||
        db.spawns.some((q) => dist(q, p) < (mounts[q.type] ? 47 : 7))
      )
        continue
      db.spawns.push({ ...p, type, count: 1, seconds: v.seconds, id: 'herd-' + type + '-' + i })
      count++
      room--
    }
  }
}
