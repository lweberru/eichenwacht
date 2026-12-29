import { danger, camps, bastions } from '../client/frontier.js'
import { depthAt, species } from '../client/depths.js'
import { clear, nearby, dist } from '../client/world.js'

// Strength is fixed for the lifetime of a spawn. Chasing a player across a
// boundary must not heal a creature or change the value of its loot.
export function strength(point, { hunt = false } = {}) {
  const kind = species[point.type]
  const { hp, dmg } = kind
  if (!dmg) return { max: hp }
  if (kind.dungeonBoss)
    return { max: Math.round(hp * 1.2), strike: Math.round(dmg * 1.55), grade: 5 }
  const floor = depthAt(point)
  if (floor) {
    const boss = point.type === 'warden'
    const hpMul = floor.hpMultiplier ?? floor.multiplier
    const dmgMul = floor.dmgMultiplier ?? floor.multiplier
    return {
      max: Math.round(hp * hpMul * (boss && floor.vault ? 1.55 : 1)),
      strike: Math.round(dmg * dmgMul),
      grade: floor.grade,
    }
  }
  const level = danger(point)
  const hpFactor = [0, 0.55, 1.3, 1.95, 2.75][level]
  const dmgFactor = [0, 0.55, 1.22, 1.65, 2.15][level]
  return {
    max: level === 1 ? Math.min(68, Math.round(hp * 0.9)) : Math.round(hp * hpFactor * (hunt ? 1 : 1.08)),
    strike: Math.min(level === 1 ? 5 : Infinity, Math.round(dmg * dmgFactor)),
    level,
  }
}
export function addOrcs(db) {
  const posts = [
    [0, -1.9],
    [-2.8, 1.4],
    [2.75, 1.2],
    [0, 6.6],
    [-4, -4.3],
    [4, 3.8],
  ]
  if (!db.outposts) {
    db.outposts = 2
    if (!db.spawns.some((p) => /^a\d+$/.test(p.id))) return
    let room = 1200 - db.spawns.reduce((n, p) => n + p.count, 0)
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
    return
  }
  // Relocate stock Dornenwacht spawns once when upgrading worlds from before 0.38.0.
  if (db.outposts < 2) {
    db.outposts = 2
    const thorn = camps.find((c) => c.id === 'thorn')
    if (!thorn) return
    for (const [i, [x, z]] of posts.slice(0, thorn.level + 2).entries()) {
      const existing = db.spawns.find((p) => p.id === 'orc-thorn-' + i && !p.version)
      if (!existing) continue
      const next = { x: thorn.x + x, z: thorn.z + z }
      if (clear(next, nearby(next, db.homes))) Object.assign(existing, next)
    }
  }
}

export function addBastions(db) {
  if (db.bastionVersion >= 1) return
  db.bastionVersion = 1
  if (!db.spawns.some((p) => /^a\d+$/.test(p.id))) return
  let room = 1200 - db.spawns.reduce((n, p) => n + p.count, 0)
  for (const b of bastions) {
    for (const [i, [type, dx, dz]] of b.roster.entries()) {
      const p = {
        id: 'bastion-' + b.id + '-' + i,
        x: b.x + dx,
        z: b.z + dz,
        type,
        seconds: i === 0 ? 240 : 195,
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
}
