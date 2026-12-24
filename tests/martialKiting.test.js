import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { bosses } from '../client/finds.js'
import { scenarios, simulate } from '../tools/martial-kiting.mjs'

test('P08b · Beide Kreisbahnen erfassen jeden Weltboss, die Langprobe auch alle Waffenrollen', () => {
  const full = [...scenarios()]
  const original = [...scenarios(true)]
  for (const type of Object.keys(bosses)) {
    assert.deepEqual(original.filter(s => s.type === type).map(s => s.mode), ['circle', 'wide'])
    for (const rank of [75, 100]) {
      const row = full.filter(s => s.kind === 'boss' && s.type === type && s.rank === rank)
      for (const role of ['magic', 'archery', 'blade']) {
        assert.deepEqual(row.filter(s => s.role === role).map(s => s.mode),
          role === 'blade' ? ['close', 'dodge'] : ['stand', 'circle', 'wide', 'dodge'])
      }
    }
  }
  for (const kind of ['normal', 'champion']) {
    assert.ok(new Set(full.filter(s => s.kind === kind).map(s => s.type)).size >= 5)
  }
  assert.deepEqual(full.filter(s => s.kind === 'boss' && s.role === 'magic' && s.rank === 100 &&
    ['circle', 'wide'].includes(s.mode)), original)
})

test('P08b · Reguläre Gegenangriffe erfassen, den Vergleich wiederholen und die Uhr wiederherstellen', () => {
  const random = Math.random, now = Date.now
  const stand = { kind: 'boss', type: 'bear', rank: 75, role: 'magic', mode: 'stand' }
  const first = simulate(Game, stand)
  assert.ok(first.damage > 0 && first.remaining < first.max)
  assert.deepEqual(simulate(Game, stand), first)
  for (const role of ['archery', 'blade']) {
    const run = simulate(Game, { ...stand, kind: 'normal', rank: 25, role, mode: 'dodge' })
    assert.ok(run.remaining < run.max)
    assert.ok(run.seconds > 0 && run.seconds < 240)
  }
  assert.equal(Math.random, random)
  assert.equal(Date.now, now)
})
