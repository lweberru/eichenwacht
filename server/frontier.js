import { danger, camps } from '../client/frontier.js'
import { depthAt, species } from '../client/depths.js'
import { clear, nearby, dist } from '../client/world.js'

// Strength is fixed for the lifetime of a spawn. Chasing a player across a
// boundary must not heal a creature or change the value of its loot.
export function strength(point) {
  const { hp, dmg } = species[point.type]
  if (!dmg) return { max: hp }
  const floor = depthAt(point)
  if (floor) {
    const boss = point.type === 'warden'
    const factor = floor.multiplier
    return {
      max: Math.round(hp * factor * (boss && floor.vault ? 1.55 : 1)),
      strike: Math.round(dmg * factor),
      grade: floor.grade,
    }
  }
  const level = danger(point)
  const factor = [0, 0.55, 1, 1.32, 1.7][level]
  return {
    max: level === 1 ? Math.min(68, Math.round(hp * 0.9)) : Math.round(hp * factor),
    strike: Math.min(level === 1 ? 5 : Infinity, Math.round(dmg * factor)),
    level,
  }
}
export function addOrcs(db) {
  if (db.outposts) return
  db.outposts = 1
  if (!db.spawns.some((p) => /^a\d+$/.test(p.id))) return
  let room = 1200 - db.spawns.reduce((n, p) => n + p.count, 0)
  const posts = [
    [0, -1.9],
    [-2.8, 1.4],
    [2.75, 1.2],
    [0, 6.6],
    [-4, -4.3],
    [4, 3.8],
  ]
  for (const c of camps)
    for (const [i, [x, z]] of posts.slice(0, c.level + 2).entries()) {
      const p = {
        id: 'orc-' + c.id + '-' + i,
        x: c.x + x,
        z: c.z + z,
        type: i ? 'orc' : 'orcChief',
        seconds: i ? 80 : 210,
        count: 1,
      }
      if (
        room < 1 ||
        !clear(p, nearby(p, db.homes)) ||
        db.spawns.some((q) => q.id === p.id || dist(q, p) < 1.25)
      )
        continue
      db.spawns.push(p)
      room--
    }
}
