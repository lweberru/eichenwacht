// Offline paired policy search. No production data, ratings or player recordings.
// node tools/lernarena/duels.mjs train <worker> <workers> > <worker>.jsonl
// node tools/lernarena/duels.mjs select <files...> > candidates.json
// node tools/lernarena/duels.mjs check <worker> <workers> candidates.json
// node tools/lernarena/duels.mjs report <files...>
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { rooms } from '../../client/arenaRooms.js'
import { duelWeights } from '../../server/duelWeights.js'
import { paths, validPlan } from '../../client/masteries.js'
import { weapons, maxima } from '../../client/progression.js'
import { spells } from '../../client/world.js'
import { arts } from '../../client/martial.js'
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
const mastery = process.env.BATTLE_PLAN === 'mastery'
const repetitions = (check) => (mastery ? (check ? 6 : 3) : check ? 3 : 1)
function specialize(p, n) {
  const group = weapons[p.weapon].group
  const keys = Object.keys(paths).filter((k) => paths[k][1] === group)
  const rank = [50, 75, 100][n % 3]
  p.skills[p.weapon] = rank
  p.book = Object.keys(spells).filter((k) => spells[k].level <= rank)
  p.arts = Object.keys(arts).filter((k) => arts[k].rank <= rank)
  const i = Math.floor(n / 3) % keys.length
  const share = Math.round(rank / 20) * 5
  const plan =
    n % 7 < 4
      ? { [keys[i]]: rank }
      : group === 'magic' && n % 7 === 4
        ? { frost: share, light: rank - share }
        : { [keys[i]]: rank - share, [keys[(i + 1) % keys.length]]: share }
  assert(validPlan(p, plan))
  p.mastery = { plan }
  p.hp = maxima(p).hp
}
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
        for (let rep = 0; rep < repetitions(check); rep++) {
          const seed =
            (0x41300000 +
              Math.imul(
                (check ? 2000 : 0) + index * 300 + i * 40 + room.id * (mastery && check ? 8 : 5) + rep,
                0x9e3779b1,
              )) >>>
            0
          for (const [model, weights] of (check ? [candidates[type]] : profiles).entries()) {
            if (job++ % workers !== worker) continue
            for (const swap of [false, true]) {
              const result = match(team, team, room, seed, swap, ({ players }) => {
                // Only change the designated seat, including in duplicate-class teams.
                const seats = [...players.values()]
                if (mastery) {
                  // Give the opposing seats the same loadout and the shipping priorities.
                  for (const [pos, v] of seats.entries()) {
                    const seat = pos < team.length ? pos : seats.length - 1 - pos
                    specialize(v.fighter.p, (seed >>> 0) + seat * 11)
                  }
                } else for (const v of seats) v.agent.weights = base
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
      assert.equal(games.length, rooms.length * classroom.length * 2 * repetitions(mode !== 'select'))
      return {
        weights: games[0].weights,
        points: games.reduce((n, g) => n + g.points, 0),
        timeout: games.filter((g) => g.timeout).length,
      }
    })
    console.error(type, JSON.stringify(batches))
    const incumbent =
      mastery &&
      batches.find(
        (b) => b.weights.guard === duelWeights[type].guard && b.weights.control === duelWeights[type].control,
      )
    const best = batches.sort((a, b) => b.points - a.points)[0]
    selected[type] = incumbent && incumbent.points >= best.points ? incumbent.weights : best.weights
  }
  console.log(JSON.stringify(selected))
}
