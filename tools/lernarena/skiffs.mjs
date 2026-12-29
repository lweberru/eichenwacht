import { boatPlans } from '../../client/boats.js'

export function skiffs(g) {
  // Isolated stretch of deep water in Drachensee, identical offsets in both arms.
  for (const actor of new Set([...g.players, ...g.mobs, ...g.mobs.map((m) => m.base)])) {
    actor.x += 63
    actor.z -= 163
  }
  // Swimming blocks attacks. Give each fighter a real skiff, with regular
  // movement, facing, boarding and retaliation rules.
  for (const [index, p] of g.players.entries()) {
    const id = 'skiff-' + p.id
    if (index === 3) p.z -= 4
    if (index === 1) p.x += 2
    if (index === 2) p.x -= 2
    g.db.boats.push({
      id,
      owner: p.id,
      size: 0,
      x: p.x,
      z: p.z,
      a: 0,
      hp: boatPlans[0].hp,
      visited: g.now,
      crew: [],
      helm: null,
      fireUntil: 0,
    })
    g.boats.board(g.online.get(p.id), id)
    if (p.boat !== id) throw Error('Boot fehlt')
  }
}
