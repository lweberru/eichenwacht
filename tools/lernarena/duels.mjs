// Offline paired policy search. No production data, ratings or player recordings.
// node tools/lernarena/duels.mjs train <worker> <workers> > <worker>.jsonl
// node tools/lernarena/duels.mjs select <files...> > candidates.json
// node tools/lernarena/duels.mjs check <worker> <workers> candidates.json
// node tools/lernarena/duels.mjs report <files...>
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { rooms } from '../../client/arenaRooms.js'
import { match } from '../leagueBalance.mjs'

const [mode, ...args] = process.argv.slice(2)
const classes = { magic: 'M', melee: 'K', ranged: 'J' }
const base = { guard: 0, control: 0 }
const profiles = [
  base,
  { guard: 12, control: -6 },
  { guard: -8, control: 15 },
  { guard: 6, control: 10 },
  { guard: -14, control: -10 },
]
const classroom = ['', 'K', 'J', 'M', 'KJM']
if (mode === 'train' || mode === 'check') {
  const worker = Number(args[0]),
    workers = Number(args[1])
  assert(Number.isInteger(worker) && Number.isInteger(workers) && worker >= 0 && worker < workers)
  const check = mode === 'check',
    candidates = check && JSON.parse(readFileSync(args[2], 'utf8'))
  let job = 0
  for (const [index, [type, letter]] of Object.entries(classes).entries()) {
    for (const [i, companions] of classroom.entries()) {
      const team = letter + companions
      for (const room of rooms) {
        for (let rep = 0; rep < (check ? 3 : 1); rep++) {
          const seed =
            (0x41300000 +
              Math.imul((check ? 2000 : 0) + index * 300 + i * 40 + room.id * 5 + rep, 0x9e3779b1)) >>>
            0
          for (const [model, weights] of (check ? [candidates[type]] : profiles).entries()) {
            if (job++ % workers !== worker) continue
            for (const swap of [false, true]) {
              const result = match(team, team, room, seed, swap, ({ players }) => {
                // Only change the designated seat, including in duplicate-class teams.
                const seats = [...players.values()]
                for (const v of seats) v.agent.weights = base
                const side = seats.slice(swap ? team.length : 0, swap ? 2 * team.length : team.length)
                if (swap) side.reverse()
                const actor = side.find(
                  (v) => v.fighter.p.weapon === { M: 'magic', K: 'blade', J: 'archery' }[letter],
                )
                actor.agent.weights = weights
              })
              const points = result.winner === -1 ? 0.5 : Number(result.winner === Number(swap))
              console.log(
                JSON.stringify({ type, team, model, weights, seed, swap, points, timeout: result.timeout }),
              )
            }
          }
        }
      }
    }
  }
} else {
  assert(['select', 'report'].includes(mode))
  const rows = args.flatMap((f) =>
    readFileSync(f, 'utf8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l)),
  )
  const selected = {}
  for (const type of Object.keys(classes)) {
    const batches = (mode === 'select' ? profiles : [base]).map((_, model) => {
      const games = rows.filter((q) => q.type === type && q.model === model)
      assert.equal(new Set(games.map((g) => g.seed + ':' + g.swap)).size, games.length)
      assert.equal(games.length, rooms.length * classroom.length * 2 * (mode === 'select' ? 1 : 3))
      return {
        weights: games[0].weights,
        points: games.reduce((n, g) => n + g.points, 0),
        timeout: games.filter((g) => g.timeout).length,
      }
    })
    console.error(type, JSON.stringify(batches))
    selected[type] = batches.sort((a, b) => b.points - a.points)[0].weights
  }
  console.log(JSON.stringify(selected))
}
