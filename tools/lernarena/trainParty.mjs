// Synthetic benchmark only. Private comparisons use pairedRun.mjs.
import { fieldNet as battleNet } from './mana.mjs'
import { encounter, assignment } from './party.mjs'
import { books } from '../../server/battleObservation.js'

if (process.argv.includes('--human')) {
  throw Error('Für freigegebene Beispiele pairedRun.mjs über eine Pipe verwenden.')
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
