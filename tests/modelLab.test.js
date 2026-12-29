import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { retention } from '../tools/lernarena/retention.mjs'
import { compare, concerns } from '../tools/lernarena/packageTrial.mjs'
import { modelPaths, selection, format, changeModel, digest } from '../server/modelStore.js'
import { baseline } from '../server/combatModels.js'

function workspace(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'ew-lab-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('Modellvergleich prüft alle fünf Gruppen, identische Netze und Freigabegrenzen', (t) => {
  const paths = modelPaths(join(workspace(t), 'world.json'))
  const raw = Buffer.from(JSON.stringify({ format, version: 'Kontrolle', ...baseline() }))
  const id = digest(raw)
  changeModel(paths, 'stage', { raw, id })
  const result = compare(paths, id, 1)
  assert.equal(result.pairs, 5)
  assert.deepEqual(result.flags, [])
  for (const { before, after } of Object.values(result.groups)) assert.deepEqual(before, after)
  const { before } = result.groups.team
  assert.deepEqual(concerns(before, { ...before, wins: before.wins + 10 }, 64), ['wins'])
  assert.deepEqual(concerns(before, { ...before, deaths: before.deaths + 12 }, 64), ['deaths'])
  assert.throws(() => compare(paths, id, 64, true))
  changeModel(paths, 'stage', { raw, id, channel: 'stable' })
  assert.throws(() => compare(paths, id, 63, true))
  changeModel(paths, 'freeze')
  assert.throws(() => compare(paths, id, 64, true))
  assert.equal(selection(paths).current, 'default')
})

test('Laborbereinigung schützt Stammbaum, jüngste Läufe, Ausnahmen, Berichte und private Daten', (t) => {
  const root = workspace(t)
  const write = (file, data = {}) => fs.writeFileSync(join(root, file), JSON.stringify(data))
  const day = 86400000
  write('state.json', { next: 40, best: 20 })
  for (const id of [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 35, 40]) {
    fs.mkdirSync(join(root, String(id)))
    write(id + '/plan.json', { format: 'lernarena-3', series: id, parent: id - 1 })
    write(id + '/review.json')
    if (id !== 12) write(id + '/published')
    if (id === 11) write(id + '/KEEP')
    for (const f of ['weights.json', 'memory.json', 'motion-1', 'paths', 'paired.json', 'unknown'])
      write(id + '/' + f)
  }
  fs.symlinkSync(join(root, 'state.json'), join(root, '10', 'opponents'))
  const now = Date.now()
  assert.equal(retention(root, false, now).bytes, 0)
  const old = retention(root, false, now + 15 * day)
  assert.deepEqual([...new Set(old.files.map((f) => f.id))].sort(), [10, 13, 14])
  assert.equal(old.files.length, 6)
  assert.equal(retention(root, true, now + 91 * day).files.length, 12)
  for (const f of [
    '10/paired.json',
    '10/unknown',
    '10/review.json',
    '10/opponents',
    '35/paths',
    '15/weights.json',
    '40/paths',
  ])
    assert.ok(fs.existsSync(join(root, f)))
  assert.equal(retention(root, false, now + 91 * day).bytes, 0)
  write('state.json', { next: 40, best: 31 })
  assert.throws(() => retention(root, true, now + 91 * day))
})
