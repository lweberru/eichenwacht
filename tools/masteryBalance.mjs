import { match } from './leagueBalance.mjs'
import { maxima } from '../client/progression.js'
import { paths } from '../client/masteries.js'
import { rooms } from '../client/arenaRooms.js'
import { spells } from '../client/world.js'
import { arts } from '../client/martial.js'
import assert from 'node:assert/strict'

// Offline only. Keep the beta-75 equipment, adjust the primary skill and its book.
// Mirror the sides and keep random seeds stable across revisions.
const tier = Number(process.argv[2] || 75)
assert([50, 75, 100].includes(tier))
const size = Number(process.argv[3] || 1)
assert([1, 2, 4].includes(size))
const keys = Object.keys(paths)
const letter = (k) => ({ magic: 'M', melee: 'K', ranged: 'J' })[paths[k][1]]
function teams(n, available = keys) {
  if (!n) return [[]]
  return available.flatMap((id, i) => teams(n - 1, available.slice(i)).map((rest) => [id, ...rest]))
}
const stride = Number(process.argv[4] || 1)
assert(Number.isInteger(stride) && stride > 0)
const selfHeal = Number(process.argv[5] || 100)
assert(selfHeal >= 50 && selfHeal <= 120)
const seed = Number(process.argv[6] ?? 82931)
assert(Number.isSafeInteger(seed) && seed >= 0)
const candidates = teams(size).filter((_, i) => i % stride === 0)
const references =
  size === 2
    ? [
        ['assault', 'light'],
        ['sniper', 'frost'],
      ]
    : [
        ['guard', 'light', 'sniper', 'flame'],
        ['assault', 'trapper', 'frost', 'storm'],
      ]
for (const [i, left] of candidates.entries()) {
  const opponents = size === 1 ? candidates.slice(i) : references
  for (const [index, right] of opponents.entries()) {
    for (const [j, room] of Object.values(rooms).entries()) {
      if (size > 1 && j !== (i + index) % 4) continue
      for (const swap of [false, true]) {
        const lineup = swap ? [right, left] : [left, right]
        const team = (ids) => ids.map(letter).join('')
        const result = match(team(left), team(right), room, seed + j, swap, (m) => {
          if (selfHeal !== 100)
            m.arena.rules.spellBalance = Object.fromEntries(
              ['lifeflow', 'heal', 'spring'].map((k) => [k, { selfHeal }]),
            )
          const pending = lineup.map((ids) => [...ids])
          for (const {
            fighter: { p },
            side,
          } of m.players.values()) {
            assert(['Blau', 'Rot'].includes(side))
            const queue = pending[side === 'Blau' ? 0 : 1]
            const at = queue.findIndex(
              (id) => letter(id) === { magic: 'M', blade: 'K', archery: 'J' }[p.weapon],
            )
            assert.notEqual(at, -1)
            const [subject] = queue.splice(at, 1)
            p.skills[p.weapon] = tier
            p.mastery = { plan: { [subject]: tier } }
            p.hp = maxima(p).hp
            p.book = Object.keys(spells).filter((k) => !(spells[k].level > tier))
            p.arts = Object.keys(arts).filter((k) => !(arts[k].rank > tier))
          }
          assert.ok(pending.every((queue) => queue.length === 0))
        })
        console.log(
          JSON.stringify({ ...result, tier, selfHeal, lineup: size === 1 ? lineup.flat() : lineup }),
        )
      }
    }
  }
}
