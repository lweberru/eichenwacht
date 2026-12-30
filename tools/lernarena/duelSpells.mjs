// Replay the same 1v1 seeds after removing specific spells on the temporary
// mage copy only. Usage: node tools/lernarena/duelSpells.mjs <league.jsonl> ...
import { readFileSync } from 'node:fs'
import { rooms } from '../../client/arenaRooms.js'
import { match } from '../leagueBalance.mjs'

const variants = {
  noStream: ['lifeflow'],
  noHeal: ['heal'],
  noRecovery: ['lifeflow', 'heal', 'spring', 'drain'],
  noSlow: ['ice', 'blizzard', 'hail', 'frostfield'],
}
for (const file of process.argv.slice(2)) {
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const { n, room, seed, swap, left, right } = JSON.parse(line)
    if (n !== 1 || left === right || ![left, right].includes('M')) continue
    for (const [variant, omit] of Object.entries(variants)) {
      const [a, b] = swap ? [right, left] : [left, right]
      const result = match(a, b, rooms[room], seed, swap, ({ players }) => {
        for (const {
          fighter: { p },
        } of players.values())
          if (p.weapon === 'magic') p.book = p.book.filter((k) => !omit.includes(k))
      })
      console.log(JSON.stringify({ variant, ...result }))
    }
  }
}
