import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { random } from '../../client/world.js'
import { bosses } from '../../client/finds.js'
import { fieldNet } from './mana.mjs'
import { encounter } from './party.mjs'

// Separate action random stream. The saved log probability refers to the
// proposed command, before the game's formation/stationary constraints.
export function sample(logits, rng) {
  const max = Math.max(...logits)
  const p = logits.map((x) => Math.exp(x - max))
  const total = p.reduce((a, b) => a + b, 0)
  let r = rng() * total
  const i = p.findIndex((v) => (r -= v) < 0)
  if (i < 0) throw Error('Ungültige Verteilung')
  return [i, Math.log(p[i] / total)]
}

export function reward(result, team) {
  const size = team ? 4 : 1
  return (
    (result.won ? 1 : -1) -
    result.deaths / size +
    0.15 * result.health -
    0.08 * Math.min(1, result.consumed / (size * 25)) -
    (0.08 * result.ticks) / (result.remaining === undefined ? 600 : 3600) +
    (result.remaining === undefined ? 0 : 0.3 * (1 - result.remaining))
  )
}

export function explore(folder, part, parts, rounds, prepare) {
  const { series, focus } = JSON.parse(readFileSync(folder + '/plan.json'))
  const weights = JSON.parse(readFileSync(folder + '/parent.json'))
  const file = folder + '/trajectory-' + part
  writeFileSync(file, '', { mode: 0o600 })
  let count = 0
  for (let i = part; i < rounds; i += parts) {
    // At least three quarters stay broadly distributed. This pool never
    // supplies acceptance scores or assignment tests.
    // Scenario weapon is seed % 8. Splitting on odd/even here would
    // permanently exclude mages and archers from solo exploration.
    const extra = i >= rounds * 0.75
    const seed = series * 1000032 + 480000 + i
    const rng = random(seed ^ 0x735e4)
    const raid = extra && focus === 'champion' && i >= rounds - 48
    const team =
      extra && ['champion', 'group', 'solo'].includes(focus) ? focus !== 'solo' : Math.floor(i / 96) % 2 === 1
    const challenge = extra && (focus === 'champion' || focus === 'group')
    const id = challenge
      ? series * 1000032 + 580032 + 96 * Math.floor(i / 48) + (seed % 48) + (focus === 'champion' ? 48 : 0)
      : seed
    const trace = []
    const policy = (row) => {
      const { m, a } = fieldNet.forward(weights, row)
      const [move, lm] = sample(m, rng),
        [action, la] = sample(a, rng)
      trace.push(...row.x, ...row.mask, move, action, lm + la)
      return { move, action }
    }
    const result = encounter(id, team, policy, null, {
      boss: raid ? Object.keys(bosses)[i % 8] : undefined,
      rank: Math.floor(i / 8) % 2 ? 75 : 100,
      prepare: (g) => prepare(g, Math.floor(i / 32) % 2 === 0),
      field: true,
      ranks: true,
      mana: true,
      rescue: true,
      site: extra && focus === 'open' ? 0 : extra && focus === 'obstacle' ? 1 + (i % 2) : i % 3,
      lowMana: i % 7 === 0,
    })
    const n = trace.length / 187
    if (!n || !Number.isInteger(n)) throw Error('Leere Episode')
    const rows = new Float32Array(n * 188)
    const score = reward(result, team)
    // Undiscounted team return, same terminal goal for every participant.
    for (let j = 0; j < n; j++) {
      rows.set(trace.slice(j * 187, (j + 1) * 187), j * 188)
      rows[j * 188 + 187] = score
    }
    appendFileSync(file, rows)
    count += n
  }
  console.log('Rollout', part, count)
}
