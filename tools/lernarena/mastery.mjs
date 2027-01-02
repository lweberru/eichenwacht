// Synthetic training only. Separate from the v2 registry and release channels.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { paths, validPlan } from '../../client/masteries.js'
import { spells, random } from '../../client/world.js'
import { weapons, maxima } from '../../client/progression.js'
import { observeMastery, extraBook } from '../../server/battleObservation.js'
import { baseline } from '../../server/combatModels.js'
import { encounter } from './party.mjs'
import { network } from './net.mjs'
import { fieldNet } from './mana.mjs'

const [mode, worker, workers, rounds, out, series = '1'] = process.argv.slice(2)
const train = mode === 'train'
assert(train || mode === 'check')
assert([worker, workers, rounds, series].every((v) => Number.isSafeInteger(+v)))
assert(
  +worker >= 0 && +worker < +workers && +rounds > 0 && +rounds <= 10000 && +series >= 1 && +series <= 1000,
)
const net = network(177, 48, 52, 'mastery-field-1')
const weights = train ? null : JSON.parse(fs.readFileSync(out + '/weights.json'))
if (!train) assert(weights.length === net.size && weights.every(Number.isFinite))
const policies = train
  ? { teacher: null }
  : { candidate: net.controller(weights), reference: fieldNet.controller(baseline().players) }
if (!train && process.env.MASTERY_PARENT) {
  const parent = JSON.parse(fs.readFileSync(process.env.MASTERY_PARENT))
  assert(parent.length === net.size && parent.every(Number.isFinite))
  policies.parent = net.controller(parent)
}
const file = out + '/batch-' + worker
if (train) fs.writeFileSync(file, '', { flag: 'wx', mode: 0o600 })
const rows = [],
  totals = {},
  plans = {},
  labels = Array(52).fill(0)
function flush() {
  if (rows.length) fs.appendFileSync(file, Float32Array.from(rows))
  rows.length = 0
}
function collect({ x, mask, move, action }) {
  assert(x.length === 177 && mask.length === 52 && mask[action] && x.every(Number.isFinite))
  rows.push(...x, ...mask, move, action)
  labels[action]++
  if (rows.length >= 150000) flush()
}
// Retain meditation at index 43. Keep all mask bits at the end for accelerator.py.
function encode({ x, mask, commands }) {
  for (const a of [mask, commands]) a.splice(43, 0, a.pop())
  const context = x.splice(139, 29)
  x.splice(97, 0, ...context)
  x.splice(168, 0, x.pop())
  assert(mask.slice(1).every((v, i) => Number(v) === x[126 + i]))
}
function refine(d, row, p, roll) {
  const cmd = row.commands[d.action]
  if (
    !cmd ||
    !(
      cmd.op === 'art' ||
      (cmd.op === 'act' && cmd.key === 1) ||
      (cmd.op === 'cast' && spells[cmd.spell].power)
    )
  )
    return
  // During refinement, demonstrate combinations in their actual time windows.
  if (process.env.MASTERY_PARENT && p.weapon === 'magic') {
    const { x, commands, mask } = row
    const key =
      x[122] && x[0] < 0.91
        ? 'bloodreap'
        : x[6]
          ? 'splinter'
          : x[4] * 34 < 5 && x[0] < 0.65
            ? 'gust'
            : x[11] < 0.85 && !x[123]
              ? 'ray'
              : p.mastery?.plan?.blood && !x[122] && x[3] > 0.5
                ? 'bloodmark'
                : null
    const index = key && commands.findIndex((c, i) => mask[i] && c?.spell === key)
    if (index > 0) {
      d.action = index
      return
    }
  }
  const plan = p.mastery?.plan
  if (!plan || roll() > 0.68) return
  const options = []
  for (const [key, n] of Object.entries(plan)) {
    for (const id of paths[key][2].split(' ')) {
      const a = row.commands.findIndex((c, i) => row.mask[i] && (c?.spell === id || c?.art === id))
      if (a < 0 || ['ward', 'heal', 'lifeflow', 'spring'].includes(id)) continue
      options.push([a, n])
    }
  }
  let pick = roll() * options.reduce((s, [, n]) => s + n, 0)
  for (const [a, n] of options)
    if ((pick -= n) < 0) {
      d.action = a
      break
    }
}
const pairs = [
  'blade magic',
  'archery magic',
  'blade archery',
  'magic magic',
  'archery archery',
  'blade blade',
]
for (let i = +worker; i < +rounds; i += +workers)
  for (const size of [1, 2, 4]) {
    const seed = +series * 1000032 + (train ? 210048 : 960000) + i
    for (const [name, policy] of Object.entries(policies)) {
      const roll = random(Math.imul(seed + size, 0x793bcc71))
      const result = encounter(seed, size > 1, policy, train ? collect : null, {
        field: true,
        mana: true,
        ranks: true,
        rescue: true,
        lowMana: i % 7 === 0,
        site: Math.floor(i / 7) % 3,
        ...(name === 'reference' ? {} : { observe: observeMastery, encode, refine }),
        lineup(roster, profiles) {
          if (size !== 2) return
          roster.splice(0, 4, ...pairs[(i + Math.floor(i / 6)) % 6].split(' '))
          profiles.length = 2
        },
        prepare(g, sessions) {
          for (const [j, s] of sessions.entries()) {
            const p = s.p,
              group = weapons[p.weapon].group
            if (size === 2)
              s.teamRole.key =
                group === 'melee' && j === 0 ? 'tank' : group === 'magic' && j === 1 ? 'heal' : 'damage'
            const keys = Object.keys(paths).filter((k) => paths[k][1] === group)
            const rank = p.skills[p.weapon]
            const n = Math.floor(rank / 5) * 5
            if (group === 'magic')
              for (const id of extraBook) if (spells[id].level <= rank && roll() < 0.86) p.book.push(id)
            if (n < 10 || roll() < 0.08) continue
            const one = keys[Math.floor(roll() * keys.length)]
            const other = keys.filter((k) => k !== one)
            const second = other[Math.floor(roll() * other.length)]
            let plan = { [one]: n }
            if (n >= 20 && roll() < 0.45) {
              const share = Math.max(
                10,
                Math.min(n - 10, 5 * Math.round((n * (1 + Math.floor(roll() * 3))) / 20)),
              )
              plan =
                group === 'magic' && roll() < 0.5
                  ? { frost: share, light: n - share }
                  : { [one]: share, [second]: n - share }
            }
            assert(validPlan(p, plan))
            p.mastery = { plan }
            p.hp = maxima(p).hp
            const k = Object.keys(plan).sort().join('+')
            plans[k] = (plans[k] || 0) + 1
          }
        },
      })
      const key = name + '-' + size
      const t = (totals[key] ??= {
        runs: 0,
        wins: 0,
        deaths: 0,
        rejected: 0,
        casts: 0,
        meditations: 0,
        care: 0,
      })
      for (const id of extraBook) if (result.used.has('magic:' + id)) t[id] = (t[id] || 0) + 1
      t.runs++
      t.wins += Number(result.won)
      for (const metric of ['deaths', 'casts', 'rejected', 'meditations', 'care'])
        t[metric] += result[metric] || 0
    }
  }
flush()
fs.writeFileSync(out + '/' + mode + '-' + worker + '.json', JSON.stringify({ totals, plans, labels }))
