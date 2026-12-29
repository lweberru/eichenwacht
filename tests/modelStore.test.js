import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { baseline, defaultDir, memory } from '../server/combatModels.js'
import {
  compile,
  digest,
  format,
  loadPackage,
  modelPaths,
  selection,
  startModels,
} from '../server/modelStore.js'

const world = () => ({ db: { settings: {} }, rules: {} })
const candidate = () => ({ format, version: 'Probe-7', ...baseline() })
function temporary(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'ew-model-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return join(dir, 'world.json')
}
function write(file, bundle, previous = 'default') {
  const paths = modelPaths(file)
  fs.mkdirSync(paths.dir, { recursive: true })
  const raw = JSON.stringify(bundle)
  const current = digest(raw)
  fs.writeFileSync(join(paths.dir, current + '.json'), raw)
  fs.writeFileSync(paths.pointer, JSON.stringify({ current, previous }))
  return current
}

test('Eine leere Welt erhält die drei geprüften Netze ohne Datenverzeichnis oder Netzabruf', (t) => {
  const file = temporary(t)
  const g = world()
  t.after(startModels(g, file))
  assert.equal(g.combatAI.status().model, 'S7-S13-M2')
  assert.ok(g.combatAI.status().enabled && g.monsterAI.enabled)
  assert.ok(!fs.existsSync(file) && !fs.existsSync(file + '.models'))
  const models = compile(candidate())
  const move = models.decide({ x: Array(140).fill(0), mask: [true, ...Array(43).fill(false)] })
  assert.equal(move.action, 0)
  assert.ok(memory(models.gru)([0, 0, 0, 0]).every(Number.isFinite))
  assert.equal(models.monster({ x: Array(24).fill(0), mask: [true, ...Array(8).fill(false)] }), 'close')
})

test('Unpassende Netze, zusätzliche Daten und ungültige Paketnamen abweisen', () => {
  const bundle = candidate()
  for (const values of [
    { version: '<script>' },
    { format: 'v9' },
    { account: 'private' },
    { players: bundle.players.slice(1) },
    { prediction: [...bundle.prediction, []] },
    { monsters: [...bundle.monsters, []] },
  ])
    assert.throws(() => compile({ ...bundle, ...values }))
  for (const vector of [bundle.players, bundle.prediction[0][0], bundle.monsters[0][0]]) {
    const first = vector[0]
    for (const bad of [Infinity, NaN, null, '0', 101]) {
      vector[0] = bad
      assert.throws(() => compile(bundle))
    }
    vector[0] = first
  }
})

test('Alte Modellordner und gespeicherte Abschaltungen funktionieren weiter', (t) => {
  const file = temporary(t)
  const paths = modelPaths(file)
  fs.cpSync(defaultDir, paths.legacy, { recursive: true })
  const g = world()
  g.db.settings.monsterTactics = false
  t.after(startModels(g, file))
  assert.equal(selection(paths).current, 'legacy')
  assert.equal(g.monsterAI.enabled, false)
  assert.equal(g.combatAI.status().enabled, true)
  g.combatAI.switch(false)
  const copy = { ...world(), db: structuredClone(g.db) }
  t.after(startModels(copy, file))
  assert.ok(!copy.combatAI.status().enabled && !copy.monsterAI.enabled)
})

test('Weltbezogener Wechsel ohne Neustart und Rückfall auf geprüftes Vorgängerpaket', async (t) => {
  const file = temporary(t)
  const other = file + '.other'
  const g = world(),
    b = world()
  t.after(startModels(g, file))
  t.after(startModels(b, other))
  g.monsterAI.switch(false)
  const previous = g.combatAI,
    oldMonster = g.monsterAI
  const hash = write(file, candidate())
  const end = Date.now() + 15000
  while (g.combatAI === previous && Date.now() < end) await wait(100)
  assert.notEqual(g.combatAI, previous)
  assert.notEqual(g.monsterAI, oldMonster)
  assert.equal(g.combatAI.status().model, 'Probe-7 · ' + hash.slice(0, 10))
  assert.ok(!g.monsterAI.enabled)
  assert.equal(b.combatAI.status().model, 'S7-S13-M2')
  const paths = modelPaths(file)
  const bad = write(file, { ...candidate(), version: 'broken' }, hash)
  fs.appendFileSync(join(paths.dir, bad + '.json'), ' ')
  assert.throws(() => loadPackage(paths, bad))
  const restart = world()
  t.after(startModels(restart, file))
  assert.equal(restart.combatAI.status().model, g.combatAI.status().model)
  fs.writeFileSync(paths.pointer, JSON.stringify({ current: '../outside', previous: null }))
  assert.throws(() => selection(paths))
  assert.throws(() => loadPackage(paths, '../outside'))
})
