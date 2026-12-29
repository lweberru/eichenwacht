// Synthetic scenarios only. No account data, no production reader.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { battleNet, encounter, assignment } from './party.mjs'
import { fieldNet, manaNet, withoutMeditation } from './mana.mjs'
import { inputs as baseInputs, outputs as baseOutputs, books } from '../../server/battleObservation.js'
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
const plan = process.env.BATTLE_PLAN ?? 'classic'
if (!['classic', 'rescue', 'mana', 'field'].includes(plan)) throw Error('Unbekannter Trainingsplan')
const field = plan === 'field'
const mana = field || plan === 'mana'
const cycle = field && process.env.ARENA_CYCLE === '1'
const net = field ? fieldNet : mana ? manaNet : battleNet
const inputs = baseInputs + (field ? 8 : mana ? 2 : 0),
  outputs = baseOutputs + Number(mana)
const weights = training ? null : JSON.parse(readFileSync(path + '/weights.json'))
if (!training && (weights.length !== net.size || !weights.every(Number.isFinite))) throw Error('Modellformat')
const policies = training ? { training: null } : { net: net.controller(weights), teacher: null }
if (mana && !field && !training) policies.passive = withoutMeditation(policies.net)
if (!training && process.env.REFERENCE) {
  const prior = JSON.parse(readFileSync(process.env.REFERENCE))
  const other = cycle ? fieldNet : field ? manaNet : battleNet
  if (prior.length !== other.size || !prior.every(Number.isFinite)) throw Error('Referenzformat')
  policies.reference = other.controller(prior)
}
if (!training && cycle) policies.original = null
if (!training && process.env.SCREEN === '1') policies.coach = null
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
  for (const team of [false, true]) {
    let candidate
    for (const [name, policy] of Object.entries(policies)) {
      const r = encounter(
        offset + (training ? 210048 : 960000) + i,
        team,
        policy,
        training ? collect : null,
        {
          measure: !training,
          baseline: name === 'original',
          rescue: plan !== 'classic' && name !== 'teacher' && (field || name !== 'reference'),
          mana: mana && name !== 'teacher' && (field || name !== 'reference'),
          field: field && name !== 'teacher' && (cycle || name !== 'reference'),
          site: field ? i % 3 : 0,
          ranks: mana,
          lowMana: mana && (training ? i % 7 === 0 : process.env.LOW_MANA === '1'),
        },
      )
      if (name === 'net') candidate = r
      if (
        name === 'passive' &&
        !candidate.meditations &&
        (r.won !== candidate.won ||
          r.deaths !== candidate.deaths ||
          r.ticks !== candidate.ticks ||
          r.casts !== candidate.casts)
      )
        throw Error('Abweichung ohne Meditation')
      const categories = [team ? (r.champion ? 'champion' : 'group') : 'solo']
      if (cycle && !training) {
        categories.push('level' + r.level, 'foe' + r.family)
        if (!team) categories.push('school' + r.school, 'solo' + (r.level <= 30 ? 'Early' : 'Advanced'))
      }
      if (field && !training) categories.push(i % 3 ? 'obstacle' : 'open')
      if (!training && !team && r.mage) categories.push('soloMage')
      if (!training && r.champion) categories.push(r.level <= 30 ? 'early' : 'advanced')
      for (const category of categories) {
        const key = name + '-' + category
        const stats = (results[key] ??= { n: 0, won: 0, care: 0, casts: 0, deaths: 0, rejected: 0, ticks: 0 })
        stats.n++
        for (const k of ['won', 'care', 'casts', 'deaths', 'rejected', 'ticks']) stats[k] += Number(r[k])
        for (const k of ['meditations', 'recovered', 'lowManaChecks', 'sideSteps', 'noBasic', 'consumed'])
          stats[k] = (stats[k] || 0) + (r[k] || 0)
        for (const [metric, n] of Object.entries(r.triage || {})) stats[metric] = (stats[metric] || 0) + n
        if (candidate && name !== 'net') {
          if (r.won !== candidate.won) {
            const change = candidate.won ? 'betterWins' : 'worseWins'
            stats[change] = (stats[change] || 0) + 1
          }
          if (r.deaths !== candidate.deaths) {
            const change = candidate.deaths < r.deaths ? 'fewerLosses' : 'moreLosses'
            stats[change] = (stats[change] || 0) + 1
          }
        }
      }
      for (const used of r.used) if (labels.has(used.split(':')[1])) seen.add(used.split(':')[1])
      families.add(r.family)
    }
  }
for (let i = start; i < count; i += step) {
  const result = assignment(
    offset + (training ? 310000 : 980000) + i,
    training ? null : policies.net,
    mana,
    field,
  )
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
