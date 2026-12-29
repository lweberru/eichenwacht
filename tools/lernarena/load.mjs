// CPU-only dry run. No network, game tick, command execution or customer state.
import { readFileSync, writeFileSync } from 'node:fs'
import { observeBattle } from '../../server/battleObservation.js'
import { withField } from '../../server/fieldObservation.js'
import { fieldNet } from './mana.mjs'
import { setup } from './party.mjs'

const folder = process.argv[2]
const weights = JSON.parse(readFileSync(folder + '/weights.json'))
if (!Array.isArray(weights) || weights.length !== fieldNet.size || !weights.every(Number.isFinite))
  throw Error('Gewichte')
const decide = fieldNet.controller(weights)
const groups = Array.from({ length: 25 }, (_, i) => {
  const { g, sessions, add } = setup(870000 + i)
  const foes = [add(60, 64), add(62, 68, 'wolf'), add(61, 66, 'orc')]
  return { g, sessions, foes }
})
const samples = []
for (let i = 0; i < 145; i++) {
  const start = performance.now()
  for (const { g, sessions, foes } of groups)
    for (const s of sessions) {
      const row = withField(observeBattle(g, s, foes), g, s, foes[0])
      const action = decide(row)
      if (!row.mask[action.action] || !Number.isInteger(action.move) || action.move < 0 || action.move > 4)
        throw Error('Ausgabe')
    }
  if (i >= 20) samples.push(performance.now() - start)
}
samples.sort((a, b) => a - b)
const stats = {
  agents: 100,
  loops: samples.length,
  msMedian: samples[62],
  ms95: samples[118],
  msMax: samples.at(-1),
}
writeFileSync(folder + '/load.json', JSON.stringify(stats))
console.log('CPU', stats)

import { snapshots } from './shadow.mjs'
import { encounter } from './party.mjs'
import assert from 'node:assert/strict'
const pool = snapshots()
const { parent, series } = JSON.parse(readFileSync(folder + '/plan.json'))
const format = 'lernarena-3'
pool.stage({ format, version: parent, weights: JSON.parse(readFileSync(folder + '/parent.json')) })
const old = pool.pin()
pool.stage({ format, version: series, weights })
const model = pool.pin()
assert.equal(old.version, parent)
assert.equal(model.version, series)
let counted = 0
for (let i = 0; i < 12; i++) {
  const seed = series * 1000032 + 880000 + i * 17
  const options = { baseline: true, field: true, ranks: true, measure: true, site: i % 3 }
  const original = encounter(seed, !!(i % 2), null, null, options)
  const checked = encounter(seed, !!(i % 2), null, null, {
    ...options,
    shadow(row) {
      assert.ok(model.observe(row))
      assert.ok(old.observe(row))
      counted++
    },
  })
  assert.deepEqual(checked, original)
}
pool.rollback()
assert.equal(pool.pin().version, parent)
assert.ok(counted)
console.log('Shadow', counted, 'in 12 fights, unchanged, rollback OK')
