// Private, isolated experiment. Transfer an action to comparable simulated states.
// Never fit the human observation, the accompanying movement or an account identifier.
import { fieldNet } from './mana.mjs'
import { encounter } from './party.mjs'
import { reward } from './experience.mjs'

const options = (i) => ({
  field: true,
  ranks: true,
  rescue: true,
  mana: true,
  site: i % 3,
  lowMana: i % 7 === 0,
})
export const minimum = 20

// Keep action numbering tied to weapon mode. The same slot can mean a heal or a melee art.
export function context(x) {
  const weapons = x.slice(16, 24)
  if (
    weapons.filter((v) => v === 1).length !== 1 ||
    weapons.some((v) => v !== 0 && v !== 1) ||
    !x[0] ||
    !x[3] ||
    x[7] ||
    x.slice(87, 90).some(Boolean)
  )
    return
  return [
    weapons.indexOf(1),
    x[91],
    ...x.slice(24, 27),
    x[92],
    x[15],
    x[4] < 0.1 ? 0 : x[4] < 0.3 ? 1 : 2,
    x[5] > 0.2,
    x[0] < 0.55,
    x[11] < 0.65,
    x[1] < 0.28,
    x[2] < 0.25,
  ].join('/')
}

export function proposals(data) {
  const groups = new Map()
  if (
    data?.format === 'lernarena-3' &&
    data.consent === true &&
    data.rows?.length === 0 &&
    Array.isArray(data.rows)
  )
    return groups
  for (const { x, action } of fieldNet.demonstrations(data)) {
    if (!action) continue
    const key = context(x)
    if (!key) continue
    if (!groups.has(key)) groups.set(key, new Map())
    const actions = groups.get(key)
    if (!actions.has(action)) actions.set(action, { action, attempts: 0, good: [] })
  }
  return groups
}

export function useful(candidate, before, team) {
  if (!candidate.won || candidate.rejected || before.rejected || candidate.deaths > before.deaths)
    return false
  if (candidate.consumed > before.consumed + (team ? 4 : 1)) return false
  return reward(candidate, team) - reward(before, team) >= 0.005
}

// Replay exactly one alternative action. Preserve all prior decisions, the movement
// at the intervention and the parent policy thereafter. Reject unconfirmed actions.
function replay(seed, team, opts, policy, at, action) {
  let index = 0,
    selected,
    accepted = false
  const result = encounter(
    seed,
    team,
    (row) => {
      const original = policy(row)
      if (index++ !== at) return original
      if (!row.mask[action]) throw Error('Abweichende Wiederholung')
      selected = row.x
      return { move: original.move, action }
    },
    (sample) => {
      if (sample.x === selected && sample.action === action) accepted = true
    },
    opts,
  )
  return accepted && result
}

export function screen(groups, parent, offset, rounds = 192) {
  const policy = fieldNet.controller(parent)
  const all = [...groups.values()].flatMap((actions) => [...actions.values()])
  let replays = 0
  const interventions = []
  scenarios: for (
    let i = 0;
    i < rounds && all.some((p) => p.attempts < 2 && p.attempts === p.good.length);
    i++
  ) {
    for (const team of [false, true]) {
      const seed = offset + 640032 + i,
        opts = options(i)
      const trials = new Map()
      let index = 0
      const before = encounter(
        seed,
        team,
        (row) => {
          const original = policy(row)
          const actions = groups.get(context(row.x))
          if (actions)
            for (const p of actions.values()) {
              if (
                p.attempts >= 2 ||
                p.attempts !== p.good.length ||
                trials.has(p) ||
                !row.mask[p.action] ||
                original.action === p.action
              )
                continue
              trials.set(p, { index, x: row.x, mask: row.mask, original: original.action })
            }
          index++
          return original
        },
        null,
        opts,
      )
      for (const [p, trial] of trials) {
        if (replays >= 2048) break scenarios
        p.attempts++
        replays++
        const result = replay(seed, team, opts, policy, trial.index, p.action)
        if (result) interventions.push([before, result])
        if (result && useful(result, before, team))
          p.good.push({
            x: trial.x,
            mask: trial.mask,
            move: null,
            action: p.action,
            original: trial.original,
          })
      }
    }
  }
  const qualified = all.filter((p) => p.good.length === 2)
  return {
    counts: {
      proposals: all.length,
      untested: all.filter((p) => !p.attempts).length,
      replays,
      qualified: qualified.length,
      inconclusive: all.filter((p) => p.good.length === 1 && p.attempts === 1).length,
      rejected: all.filter((p) => p.good.length < p.attempts).length,
      interventions: aggregate(interventions),
    },
    verified: qualified.map((p) => p.good[0]),
  }
}

// The shared 85% uses demonstrations and successful trajectories of the parent.
// The remaining 15% uses identical synthetic situations in A and B. Change only the action label.
export function rehearsal(parent, offset, count) {
  const teacher = [],
    self = []
  const policy = fieldNet.controller(parent)
  for (let i = 0; i < 192 && (teacher.length < count * 12 || self.length < count * 5); i++) {
    for (const team of [false, true])
      for (const source of [teacher, self]) {
        const samples = []
        const result = encounter(
          offset + 660000 + i,
          team,
          source === self ? policy : null,
          (row) => {
            if (row.action) samples.push({ ...row, move: null })
          },
          options(i),
        )
        if (result.won && !result.rejected && !result.deaths) source.push(...samples.slice(0, 6))
      }
  }
  return { teacher, self }
}

export function trainPair(parent, verified, pool) {
  if (verified.length < minimum) throw Error('Zu wenige geprüfte Muster')
  const blocks = Math.min(
    Math.floor(verified.length / 3),
    Math.floor(pool.teacher.length / 12),
    Math.floor(pool.self.length / 5),
    64,
  )
  if (blocks < 6) throw Error('Zu wenige gemeinsame Beispiele')
  const common = [...pool.teacher.slice(0, blocks * 12), ...pool.self.slice(0, blocks * 5)]
  const substitutions = verified.slice(0, blocks * 3)
  const fit = (rows) => fieldNet.imitate(parent, [...common, ...rows], 2, 0.001)
  return {
    without: fit(substitutions.map((row) => ({ ...row, action: row.original }))),
    withHuman: fit(substitutions),
    mix: { simulated: blocks * 12, self: blocks * 5, compared: blocks * 3 },
  }
}

function aggregate(pairs) {
  const totals = () => ({ wins: 0, deaths: 0, consumed: 0, rejected: 0, ticks: 0 })
  const g = { pairs: pairs.length, onlyA: 0, onlyB: 0, without: totals(), withHuman: totals() }
  for (const [left, right] of pairs) {
    if (left.won !== right.won) g[left.won ? 'onlyA' : 'onlyB']++
    for (const [stats, r] of [
      [g.without, left],
      [g.withHuman, right],
    ]) {
      stats.wins += Number(r.won)
      for (const k of ['deaths', 'consumed', 'rejected', 'ticks']) stats[k] += r[k]
    }
  }
  return g
}

export function evaluate(pair, offset, rounds = 192) {
  const a = fieldNet.controller(pair.without),
    b = fieldNet.controller(pair.withHuman)
  const groups = {}
  for (let i = 0; i < rounds; i++)
    for (const team of [false, true]) {
      const seed = offset + 680064 + i
      const left = encounter(seed, team, a, null, options(i))
      const right = encounter(seed, team, b, null, options(i))
      const key = !team ? 'solo' : left.champion ? 'champion' : 'team'
      ;(groups[key] ??= []).push([left, right])
    }
  return Object.fromEntries(Object.entries(groups).map(([key, pairs]) => [key, aggregate(pairs)]))
}
