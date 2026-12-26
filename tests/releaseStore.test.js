import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildId, manage } from '../infra/release-store.mjs'

const id = n => String(n).repeat(64)

function files(dir, content) {
  fs.mkdirSync(join(dir, 'server'), { recursive: true })
  fs.mkdirSync(join(dir, 'client'))
  fs.writeFileSync(join(dir, 'package.json'), '{"name":"eichenwacht"}')
  fs.writeFileSync(join(dir, 'client/index.html'), 'Eichenwacht')
  fs.writeFileSync(join(dir, 'server/main.js'), content)
}

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), 'release-'))
  t.after(() => fs.rmSync(root, { force: true, recursive: true }))
  const path = name => join(root, name)
  const exists = name => fs.existsSync(path(name))
  const switchTo = name => {
    fs.rmSync(path('current'), { force: true })
    fs.symlinkSync(path(name), path('current'))
  }
  for (let n = 1; n <= 5; n++) {
    files(path(id(n)), String(n))
    fs.utimesSync(path(id(n)), n, n)
  }
  switchTo(id(1)) // Active is older than all candidates.
  files(path('source'), 'new')
  const target = buildId(path('source'))
  const run = (action, opts = {}) => manage(root, {
    action, target, running: [fs.realpathSync(path('current'))], reported: target, bytes: 100,
    extract: stage => files(stage, 'new'), ...opts
  })
  return { path, target, exists, run, switchTo }
}

test('Release preview protects current, two predecessors, the target and running processes', t => {
  const { run, exists, path } = fixture(t)
  assert.deepEqual(run('preview').keep, [id(1), id(5), id(4)])
  assert.deepEqual(run('preview', { target: id(2), running: [path(id(1)), path(id(3))] }).remove, [])
  assert.ok(exists(id(2)) && !exists('.release-history'))
})

test('Only identified game directories are pruned and new activations preserve rollback order', t => {
  const { run, path, target, exists, switchTo } = fixture(t)
  for (const name of ['voice-v1', 'stt-v1', 'data', 'node', id(7), '.release-incoming']) fs.mkdirSync(path(name))
  fs.symlinkSync(path('data'), path(id(8)))
  files(path(id(9)), 'other')
  fs.writeFileSync(join(path(id(9)), 'package.json'), '{"name":"other"}')
  run('receive')
  assert.ok(!exists(id(2)) && !exists(id(3)) && !exists('.release-incoming'))
  for (const name of ['voice-v1', 'stt-v1', 'data', 'node', id(7), id(8), id(9), id(4), id(5), id(1), target]) assert.ok(exists(name))
  switchTo(target)
  assert.deepEqual(run('confirm').keep, [target, id(1), id(5)])
  assert.ok(!exists(id(4)))
  const inode = fs.statSync(path(target)).ino
  run('receive')
  assert.equal(fs.statSync(path(target)).ino, inode)
  switchTo(id(5))
  assert.deepEqual(run('confirm', { target: id(5), reported: id(5) }).keep, [id(5), target, id(1)])
})

test('Failed activation cannot displace a confirmed version, including on retry', t => {
  const { run, switchTo, exists, target, path } = fixture(t)
  run('receive')
  assert.throws(() => run('confirm'), /does not match/)
  switchTo(target)
  assert.throws(() => run('confirm', { reported: id(1) }), /does not match/)
  assert.throws(() => run('confirm', { running: [path(id(1))] }), /does not match/)
  run('receive')
  assert.ok([id(1), id(4), id(5), target].every(exists))
})

test('Out of space, interrupted tar and corrupt content leave no partial release', t => {
  const { run, target, exists, path } = fixture(t)
  assert.throws(() => run('receive', { bytes: Number.MAX_SAFE_INTEGER }), /Insufficient/)
  assert.throws(() => run('receive', { extract() { throw Error('interrupted') } }), /interrupted/)
  assert.throws(() => run('receive', { extract: stage => files(stage, 'wrong') }), /Incomplete/)
  assert.ok(!exists(target) && !exists('.release-incoming'))
  assert.equal(fs.realpathSync(path('current')), path(id(1)))
  assert.ok([id(1), id(4), id(5)].every(exists))
})

test('Missing current, uncertain history, symlinks and nested mounts fail before pruning', t => {
  const { run, path, exists } = fixture(t)
  assert.throws(() => run('receive', { mounts: [join(path(id(2)), 'server')] }), /Mount/)
  fs.symlinkSync(path(id(1)), path('.release-incoming'))
  assert.throws(() => run('receive'), /staging/)
  fs.writeFileSync(path('.release-history'), '[]')
  assert.throws(() => run('receive'), /history/)
  fs.unlinkSync(path('current'))
  assert.throws(() => run('receive', { running: [] }), /current/)
  assert.ok(exists(id(2)) && exists(id(3)))
})
