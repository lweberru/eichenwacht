// Local, isolated round robin. No connections, accounts, saves or production model writes.
import { Game } from '../server/game.js'
import { rooms, formats } from '../client/arenaRooms.js'
import { maxima } from '../client/progression.js'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
for (const n of formats)
  for (const room of rooms) {
    const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
    const teams = [0, 1].map((side) =>
      Array.from({ length: n }, (_, i) => {
        const name = 'Hero' + side + i
        g.create(name, name)
        const s = g.login(name, () => {})
        const weapon = ['blade', 'magic', 'archery', 'mace'][i]
        Object.assign(s.p, { automated: true, weapon, stats: { str: 70, int: 70, dex: 70, agi: 70 }, bag: {} })
        s.p.skills[weapon] = 75
        Object.assign(s.p, maxima(s.p))
        return s
      }),
    )
    g.duels.start(
      { mode: 'sides', id: randomUUID(), league: { teams, court: room.id } },
      teams.flatMap((side, i) => side.map((q) => [q, { side: i }])),
    )
    const match = teams[0][0].match
    let engaged = false
    for (g.now = match.start; g.now <= match.end && g.duels.active.size; g.now += 50) {
      g.duels.tick(0.05)
      if (!engaged) engaged = [...match.players.values()].some((v) => v.fighter.p.hp < maxima(v.fighter.p).hp)
    }
    const h = g.db.league.history[0]
    console.log(n, room.name, h.winner, h.seconds, engaged)
    if (!engaged) console.log([...match.players.values()].map(({ fighter: { p } }) => [p.x, p.z, p.weapon, p.hp]))
    assert.ok(engaged)
  }
