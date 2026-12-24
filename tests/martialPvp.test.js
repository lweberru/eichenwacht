import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { duel, scenario } from '../tools/martial-pvp.mjs'

test('T06 · jede Stichprobe enthält die vollständige Matrix für beide Seiten', () => {
  const rows = Array.from({ length: 432 }, (_, i) => scenario(i))
  assert.equal(new Set(rows.map(r => [r.pair, r.rank, r.distance, r.mobile, r.stock].join('/'))).size, 432)
  assert.equal(new Set(rows.flatMap(r => [r.a, r.b])).size, 8)
  assert.equal(new Set(rows.map(r => r.tier)).size, 5)
  assert.ok(rows.every((r,i) => !r.mixed && scenario(i + 1296).mixed))
  assert.ok(rows.every(r => r.pair[0] !== r.pair[1] || r.a === r.b))
})

test('T07 · gleicher Startwert, vertauschte Plätze und getrennter Materialverbrauch', () => {
  const random = Math.random
  const config = scenario(30)
  const first = duel(Game, true, config, false)
  assert.deepEqual(duel(Game, true, config, false), first)
  assert.equal(Math.random, random)
  assert.ok(first.result.every(p => p.cost >= p.gold && p.gold > 0 && p.gather > 0))
  const empty = duel(Game, true, { ...config, stock: false }, false)
  assert.ok(empty.result.every(p => !p.cost && !p.gather && !p.leather))
  const mirror = scenario(33)
  const left = duel(Game, true, mirror, false)
  const right = duel(Game, true, mirror, true)
  assert.equal(left.win + right.win, 0)
  assert.deepEqual(left.result, right.result.reverse())
})
