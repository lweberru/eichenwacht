// Compare paired trials from balance.mjs. Refuse mismatched profiles, seeds
// or start positions, even when two sets happen to share the same case IDs.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { summary } from './balance.mjs'

const [before, after] = process.argv.slice(2)
if (!before || !after) throw Error('node tools/compare.mjs vorher.json nachher.json')
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const a = read(before),
  b = read(after)
assert.equal(a.runs, b.runs)
assert.equal(a.seed, b.seed)
assert.equal(a.limit, b.limit)
const index = (data) => new Map(data.matches.map((m) => [m.match.id, m]))
const old = index(a),
  current = index(b)
assert.equal(old.size, a.matches.length)
assert.equal(current.size, b.matches.length)
assert.equal(old.size, current.size)

const number = (n) => (n === null ? '–' : n.toFixed(1).replace('.', ','))
const pairs = (results) => results.map((r) => [r.seed, r.mirror])
const lines = [
  '# Vergleich der Kampfregeln',
  '',
  '[Versuchsaufbau und Leseschlüssel](../BALANCING.md) · ' +
    a.runs +
    ' Kämpfe je Begegnung und Version · Startzahl ' +
    a.seed +
    ' · Zeitlimit ' +
    a.limit +
    ' s',
  '',
  'Im Duell zählen Siege der ersten Figur. Bei Jagden zählen Siege der Gruppe. Die Dauer ist der Median aller beendeten Kämpfe einschließlich verlorener Versuche und Bossschutz. Die Differenz der Siegquoten ist in Prozentpunkten angegeben.',
  '',
  '| Begegnung | Siege vorher | Siege nachher | Differenz | Dauer vorher (s) | Dauer nachher (s) |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
]
for (const [id, x] of old) {
  const y = current.get(id)
  assert.deepEqual(x.match, y?.match, id)
  assert.equal(x.results.length, a.runs)
  assert.deepEqual(pairs(x.results), pairs(y.results), id)
  const pre = summary(x.results),
    post = summary(y.results)
  const delta = post.winRate - pre.winRate
  lines.push(
    '| ' +
      [
        id,
        number(pre.winRate) + ' %',
        number(post.winRate) + ' %',
        (delta > 0 ? '+' : '') + number(delta),
        number(pre.median),
        number(post.median),
      ].join(' | ') +
      ' |',
  )
}
console.log(lines.join('\n'))
