// Convert the paired JSONL stream into tables. No server runs in this step.
import { readFileSync } from 'node:fs'
import { weapons } from '../client/progression.js'
import { materialCost } from './martial-cost.mjs'

const records = readFileSync(process.argv[2] || 0, 'utf8').trim().split('\n').map(line => JSON.parse(line))
const sum = list => list.reduce((s, n) => s + n, 0)
const mean = list => sum(list) / list.length
const fixed = (x, digits = 1) => Number.isFinite(x) ? x.toFixed(digits).replace('.', ',') : '–'
const interval = (l, r) => '[' + fixed(l) + ' … ' + fixed(r) + ']'
const ratio = (a, b) => (a / b - 1) * 100
function cost(list) {
  const low = mean(list.map(v => v.gold))
  const amount = mean(list.map(v => v.estimated))
  const half = 1.96 * Math.sqrt(mean(list.map(v => (v.estimated - amount) ** 2)) / (list.length - 1))
  return fixed(low) + ' / ' + fixed(amount) + ' ± ' + fixed(half)
}

function account(units, rank) {
  const used = {}
  for (const unit of units) for (const [id, n] of Object.entries(unit.used)) used[id] = (used[id] || 0) + n
  return materialCost(used, rank)
}

const won = x => x.result === 'win'
const versions = ['old', 'current']
function wins(rows, version) {
  const n = rows.length, z = 1.96, count = rows.filter(r => won(r[version])).length
  const p = count / n, d = 1 + z * z / n
  const center = (p + z * z / (2 * n)) / d
  const half = z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n) / d
  return count + ' ' + interval(Math.max(0, center - half) * 100, Math.min(1, center + half) * 100)
}

// Linearized paired ratio of means, using the same seeds on both servers.
function comparison(rows) {
  const pairs = rows.filter(r => won(r.old) && won(r.current))
  const [a, b] = versions.map(key => mean(pairs.map(r => r[key].seconds)))
  const pct = ratio(b, a)
  const residuals = pairs.map(r => (r.current.seconds - b / a * r.old.seconds) ** 2)
  const half = 196 / a * Math.sqrt(mean(residuals) / (pairs.length - 1))
  return [pairs.length, fixed(a, 2), fixed(b, 2), fixed(pct) + ' ' + interval(pct - half, pct + half)]
}

const kinds = { solo: 'Einzeln', pack: 'Orkgruppe', champion: 'Champion', boss: 'Weltboss', empty: 'Leer', mixed: 'Wechsel', relic: 'Relikt' }
const label = r => kinds[r.kind] + ' ' + r.rank + ' · ' + (r.kind === 'boss' ? (r.profile || r.party.length + 'er-Team') : weapons[r.party[0]].name)
const line = cells => console.log('| ' + cells.join(' | ') + ' |')
function table(headers) {
  line(headers)
  line(headers.map(() => '---'))
}
const groups = Object.values(Object.groupBy(records, label))
if (!groups.every(g => g.length === groups[0].length && new Set(g.map(r => r.seed)).size === g.length))
  throw Error('Unvollständige oder doppelte Zeilen')
console.log('## Kampfdauer und Siege\n')
table(['Reihe', 'Siege vorher', 'Siege nachher', 'Paare', 's alt', 's neu', 'Änderung in %'])
for (const rows of groups) line([label(rows[0]), ...versions.map(k => wins(rows, k)), ...comparison(rows)])

console.log('\n## Verbrauch und Restvorräte\n')
table(['Reihe', 'Gold alt', 'Gold neu', 'Sammelzeit alt → neu in s', 'LP / Mana / AU alt → neu', 'Kontrolle alt → neu in s', 'Rückkehr alt → neu', 'Zeitlimit alt → neu', 'Leder alt → neu'])
for (const rows of groups) {
  const values = versions.map(key => rows.map(r => account(r[key].units, r.rank)))
  const metric = (key, fn) => mean(rows.map(r => fn(r[key])))
  const pair = fn => versions.map(fn).join(' → ')
  line([label(rows[0]),
    ...values.map(cost),
    values.map(list => fixed(mean(list.map(v => v.seconds)), 2)).join(' → '),
    pair(key => ['hp', 'mp', 'sp'].map(stat => fixed(metric(key, m => sum(m.units.map(u => u[stat]))))).join(' / ')),
    pair(key => fixed(metric(key, m => m.control), 2)),
    pair(key => rows.filter(r => r[key].reset).length),
    pair(key => rows.filter(r => r[key].result === 'timeout').length),
    values.map(list => fixed(mean(list.map(v => v.leather)), 2)).join(' → ')])
}
