import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { baseline } from '../server/combatModels.js'
import { context, proposals, useful, trainPair, evaluate, screen } from '../tools/lernarena/paired.mjs'

const source = (rows) => ({ format: 'lernarena-3', consent: true, rows })
function sample(action = 1) {
  const x = Array(140).fill(0)
  x[0] = x[3] = x[16] = x[92] = 1
  const mask = Array(44).fill(false)
  mask[0] = mask[1] = mask[2] = true
  x[97] = x[98] = 1
  return { x, mask, action, move: 0 }
}

test('Privater Vergleich benötigt eine gültige Einwilligung und erlaubte Aktion', () => {
  const input = source([sample()])
  assert.throws(() => proposals({ ...input, consent: false }))
  assert.throws(() => proposals({ ...input, format: 'lernarena-2' }))
  assert.throws(() => proposals(source([sample(3)])))
  assert.equal(proposals(source([])).size, 0)
  assert.equal(proposals(source([sample(null), sample(0)])).size, 0)
  const duplicate = sample()
  duplicate.move = 2
  const groups = proposals(source([sample(), duplicate, sample(2)]))
  assert.equal(groups.size, 1)
  assert.equal([...groups.values()][0].size, 2)
  assert.equal(JSON.stringify([...groups.values()][0].get(1)).includes('"x"'), false)
  const other = sample()
  other.x[16] = 0
  other.x[23] = 1
  assert.notEqual(context(other.x), context(sample().x))
  other.x[87] = 1
  assert.equal(context(other.x), undefined)
})

test('Ein schneller Erfolg rechtfertigt weder zusätzliche Tote noch unerlaubte Befehle', () => {
  const a = { won: true, deaths: 0, ticks: 200, consumed: 2, rejected: 0, health: 0.8 }
  const b = { ...a, ticks: 100 }
  assert.ok(useful(b, a, false))
  for (const change of [{ deaths: 1 }, { consumed: 4 }, { rejected: 1 }, { won: false }, { ticks: 199 }])
    assert.equal(useful({ ...b, ...change }, a, false), false)
  assert.equal(useful(b, { ...a, rejected: 1 }, false), false)
})

test('Ohne ausreichende Daten gibt es kein Modell und keine Ausgabe von Einzelproben', async () => {
  const parent = baseline().players
  const { verified } = screen(proposals(source([sample()])), parent, 0, 1)
  assert.equal(verified.length, 0)
  assert.throws(() => trainPair(parent, verified, {}))
  const child = spawn(process.execPath, ['tools/lernarena/pairedRun.mjs'], { timeout: 60000 })
  let output = ''
  child.stdout.on('data', (chunk) => {
    output += chunk
  })
  child.stdin.end(JSON.stringify(source([])))
  const [code] = await once(child, 'close')
  assert.equal(code, 0)
  const report = JSON.parse(output)
  assert.equal(report.status, 'insufficient')
  assert.equal(report.qualified, 0)
  assert.equal(report.results, undefined)
  assert.equal(report.weights, undefined)
})

test('Paarvergleich erhält gleiche Ausgangsgewichte und 60/25/15 bei gleichem Lernaufwand', () => {
  const parent = baseline().players
  const rows = Array.from({ length: 20 }, () => ({ ...sample(2), original: 1, move: null }))
  const common = Array.from({ length: 72 }, () => ({ ...sample(), move: null }))
  const pool = { teacher: common, self: common }
  const pair = trainPair(parent, rows, pool)
  assert.deepEqual(pair.mix, { simulated: 72, self: 30, compared: 18 })
  assert.notDeepEqual(pair.without, pair.withHuman)
  assert.deepEqual(parent, baseline().players)
  const same = trainPair(
    parent,
    rows.map((row) => ({ ...row, action: 1 })),
    pool,
  )
  assert.deepEqual(same.withHuman, pair.without)
  assert.deepEqual(same.withHuman, same.without)
  const scores = evaluate(same, 7000224, 1)
  for (const g of Object.values(scores)) {
    assert.equal(g.onlyA + g.onlyB, 0)
    assert.deepEqual(g.without, g.withHuman)
  }
})
