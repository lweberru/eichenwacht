// Synthetic scenarios only. No account data, no production reader.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { battleNet, encounter, assignment } from './party.mjs'
import { inputs, outputs, books } from '../../server/battleObservation.js'
const [job, part, parts, rounds, path] = process.argv.slice(2)
// Each series keeps the same class/level grid but uses disjoint scenario seeds.
const series = Number(process.env.BATTLE_SERIES ?? 0)
if (!Number.isSafeInteger(series) || series < 0 || series > 4000) throw Error('Ungültige Versuchsreihe')
const offset = series * 1000032
const count = Number(rounds),
  step = Number(parts),
  start = Number(part)
if (
  !['simulate', 'evaluate'].includes(job) ||
  ![count, step, start].every(Number.isSafeInteger) ||
  start < 0 ||
  start >= step ||
  count < 1 ||
  count > 10000
)
  throw Error('Ungültiger Lauf')
const training = job === 'simulate'
const file = path + '/batch-' + start
const labels = new Set(Object.values(books).flat())
const results = {},
  seen = new Set(),
  families = new Set()
const weights = training ? null : JSON.parse(readFileSync(path + '/weights.json'))
if (!training && (weights.length !== battleNet.size || !weights.every(Number.isFinite)))
  throw Error('Modellformat')
const policies = training ? { training: null } : { teacher: null, net: battleNet.controller(weights) }
const rows = []
function flush() {
  if (!rows.length) return
  appendFileSync(file, Float32Array.from(rows))
  rows.length = 0
}
if (training) writeFileSync(file, '', { mode: 0o600 })
const collect = ({ x, mask, move, action }) => {
  if (x.length !== inputs || mask.length !== outputs || !mask[action] || !x.every(Number.isFinite))
    throw Error('Datenformat')
  rows.push(...x, ...mask, move, action)
  if (rows.length >= 150000) flush()
}
for (let i = start; i < count; i += step)
  for (const team of [false, true])
    for (const [name, policy] of Object.entries(policies)) {
      const r = encounter(offset + (training ? 210048 : 960000) + i, team, policy, training ? collect : null)
      const key = name + '-' + (team ? (r.champion ? 'champion' : 'group') : 'solo')
      const stats = (results[key] ??= { n: 0, won: 0, care: 0, casts: 0, deaths: 0, rejected: 0, ticks: 0 })
      stats.n++
      for (const k of ['won', 'care', 'casts', 'deaths', 'rejected', 'ticks']) stats[k] += Number(r[k])
      for (const used of r.used) if (labels.has(used.split(':')[1])) seen.add(used.split(':')[1])
      families.add(r.family)
    }
for (let i = start; i < count; i += step) {
  const result = assignment(offset + (training ? 310000 : 980000) + i, training ? null : policies.net)
  const key = 'task-' + result.order
  const stats = (results[key] ??= { n: 0, correct: 0 })
  stats.n++
  stats.correct += Number(result.success)
  if (training) {
    if (!result.success) throw Error('Aufgabe nicht ausgeführt')
    seen.add(result.spell)
    collect(result.sample)
  }
}
flush()
writeFileSync(
  path + '/' + job + start + '.json',
  JSON.stringify({ results, seen: [...seen], families: [...families] }),
)
