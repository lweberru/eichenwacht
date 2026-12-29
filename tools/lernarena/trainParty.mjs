// No saves or model output. Use --human only with the private consent-filtered pipe.
import { readFileSync } from 'node:fs'
import { fieldNet as battleNet } from './mana.mjs'
import { encounter, assignment } from './party.mjs'
import { books } from '../../server/battleObservation.js'

const human = process.argv.includes('--human')
const data = human ? JSON.parse(readFileSync(0, 'utf8')) : null
if (human && data?.rows?.length === 0) {
  console.log('Noch keine freigegebenen v3-Beispiele.')
  process.exit(0)
}
const extra = human ? battleNet.demonstrations(data) : []
if (human && extra.filter((r) => r.action !== null).length < 20) {
  console.log('Noch keine 20 bestätigten Aktionen. Kein Vergleich.')
  process.exit(0)
}
const rounds = Number(process.env.ROUNDS || 256)
if (!Number.isSafeInteger(rounds) || rounds < 64 || rounds > 10000) throw Error('64 bis 10000 Trainingspaare')
const options = { field: true, mana: true, ranks: true, rescue: true }
const samples = [],
  seen = new Set()
for (let i = 0; i < rounds; i++)
  for (const team of [false, true]) {
    const result = encounter(210048 + i, team, null, (row) => samples.push(row), options)
    for (const key of result.used) seen.add(key.split(':')[1])
  }
for (let i = 0; i < rounds; i++) {
  const result = assignment(310000 + i, null, true, true)
  if (!result.success) throw Error('Aufgabe nicht ausgeführt')
  samples.push(result.sample)
  seen.add(result.spell)
}
console.log({
  training: 2 * rounds,
  samples: samples.length,
  weights: battleNet.size,
  bookActions: Object.values(books)
    .flat()
    .filter((k) => seen.has(k)).length,
  missing: Object.values(books)
    .flat()
    .filter((k) => !seen.has(k)),
})
const initial = battleNet.fresh(74)
const weights = battleNet.imitate(initial, samples, 8)
const candidates = { Lehrer: null, Netz: battleNet.controller(weights) }
if (human) {
  if (extra.some((row) => row.x.slice(16, 24).filter((v) => v === 1).length !== 1))
    throw Error('Fehlende Waffengruppe')
  candidates.Kombination = battleNet.controller(battleNet.imitate(weights, extra, 3))
}
for (const [label, policy] of Object.entries(candidates)) {
  const result = {}
  for (let i = 0; i < 96; i++)
    for (const team of [false, true]) {
      const r = encounter(960000 + i, team, policy, null, options)
      const name = team ? (r.champion ? 'Champion' : 'Gruppe') : 'Solo'
      const stats = (result[name] ??= { n: 0, won: 0, deaths: 0, care: 0, casts: 0, rejected: 0, ticks: 0 })
      stats.n++
      for (const key of ['won', 'deaths', 'care', 'casts', 'rejected', 'ticks']) stats[key] += Number(r[key])
    }
  console.log(label, JSON.stringify(result))
}
