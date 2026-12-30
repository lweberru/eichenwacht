import fs from 'node:fs'
import assert from 'node:assert/strict'
import { extraBook } from '../../server/battleObservation.js'
const [d, series] = process.argv.slice(2)
const totals = {},
  plans = {},
  labels = Array(52).fill(0)
for (const stage of ['train', 'check'])
  for (let i = 0; i < 8; i++) {
    const data = JSON.parse(fs.readFileSync(d + '/' + stage + '-' + i + '.json'))
    for (const [key, obj] of Object.entries(data.totals)) {
      const t = (totals[key] ??= {})
      for (const [k, v] of Object.entries(obj)) t[k] = (t[k] || 0) + v
    }
    if (stage === 'train') {
      for (const [k, v] of Object.entries(data.plans)) plans[k] = (plans[k] || 0) + v
      data.labels.forEach((v, j) => (labels[j] += v))
    }
  }
for (const size of [1, 2, 4]) {
  assert.equal(totals['teacher-' + size].runs, 3600)
  for (const kind of ['candidate', 'reference']) assert.equal(totals[kind + '-' + size].runs, 512)
}
console.log(
  JSON.stringify(
    {
      series,
      format: 'mastery-field-1',
      totals,
      plans,
      rows: labels.reduce((a, b) => a + b),
      extra: Object.fromEntries(extraBook.map((k, i) => [k, labels[44 + i]])),
      meditation: labels[43],
    },
    null,
    2,
  ),
)
