import fs from 'node:fs'
import { bosses } from '../../client/finds.js'
import { fieldNet } from './mana.mjs'
import { encounter } from './party.mjs'
const [folder, part] = process.argv.slice(2)
const read = (key) => JSON.parse(fs.readFileSync(folder + '/' + key + '.json'))
const { series } = read('plan')
const result = {}
const boss = Object.keys(bosses)[Number(part)]
const policies = {
  original: null,
  net: fieldNet.controller(read('weights')),
  previous: fieldNet.controller(read('parent')),
}
for (const [name, policy] of Object.entries(policies)) {
  const runs = []
  for (let i = 0; i < 4; i++) {
    const rank = i < 2 ? 75 : 100
    const r = encounter(series * 1000032 + 810000 + 8 * Number(part) + i, true, policy, null, {
      baseline: name === 'original',
      field: true,
      mana: true,
      rescue: true,
      ranks: true,
      measure: true,
      boss,
      rank,
    })
    runs.push({
      rank,
      won: r.won,
      deaths: r.deaths,
      remaining: r.remaining,
      ticks: r.ticks,
      rejected: r.rejected,
      tank: r.triage.lost_tank || 0,
      helped: r.triage.helped || 0,
    })
  }
  result[name] = runs
}
fs.writeFileSync(folder + '/raid-' + part + '.json', JSON.stringify({ boss, ...result }))
