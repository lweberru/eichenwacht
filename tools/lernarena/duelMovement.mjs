// Replay the same fights without the lateral accuracy modifier. No change to
// movement, cover, base accuracy or any other combat rule.
import { readFileSync } from 'node:fs'
import { rooms } from '../../client/arenaRooms.js'
import { match } from '../leagueBalance.mjs'
for (const file of process.argv.slice(2)) {
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const { n, room, seed, swap, left, right } = JSON.parse(line)
    if (n !== 1) continue
    const [a, b] = swap ? [right, left] : [left, right]
    const result = match(a, b, rooms[room], seed, swap, ({ arena }) => {
      arena.projectiles.sidestep = () => 0
    })
    console.log(JSON.stringify(result))
  }
}
