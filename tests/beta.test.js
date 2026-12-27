import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gameMaster } from '../server/gm.js'
import { freeCombat } from '../server/testProfile.js'
import { skills, spells } from '../client/world.js'
import { arts } from '../client/martial.js'
import { slots } from '../client/gear.js'
import { maxima, train } from '../client/progression.js'

function setup() {
  const g = new Game({ spawns: [] }, { martial: true })
  const a = g.create('a', 'Alva')
  const b = g.create('b', 'Bero von See')
  const session = g.login('a', () => {})
  const admin = { id: 'admin', admin: true, chars: ['a'] }
  let saves = 0
  const send = (text, target = b.id) => gameMaster(g, admin, session,
    { op: 'gm', target, text }, () => saves++).gm
  return { g, a, b, send, admin, saves: () => saves }
}

for (const n of [50, 75]) test('Beta ' + n + ' · dauerhafter Start mit regulärem Verbrauch und vollständigen Büchern bis Rang', () => {
  const { g, a, b, send, saves } = setup()
  const before = structuredClone(a)
  assert.equal(send('/beta ' + n).hero.betaLevel, n)
  assert.equal(saves(), 1)
  assert.equal(g.db.audit.at(-1).action, 'gm.beta')
  assert.deepEqual(a, before)
  for (const k in skills) assert.equal(b.skills[k], n)
  for (const k in b.stats) assert.equal(b.stats[k], n)
  for (const [k, v] of Object.entries(spells)) assert.equal(b.book.includes(k), v.level <= n, k)
  for (const [k, v] of Object.entries(arts)) assert.equal(b.arts.includes(k), v.rank <= n, k)
  for (const family of Object.values(slots)) assert.ok(b.bag[family[n === 50 ? 2 : 3]])
  assert.equal(b.hp, maxima(b).hp)
  assert.equal(b.bag.arrow, 4 * n)
  assert.equal(b.bag.mana, n / 5)
  assert.equal(b.bag.runeSteel, n)
  assert.equal(b.bag.lotus, n)
  assert.equal(b.bossMarks, 0)
  assert.equal(freeCombat(g, b), false)
  const { p } = g.login('b', () => {})
  train(p, 'blade')
  p.bag.arrow--
  g.leave(g.online.get(p.id), true)
  const restored = new Game(structuredClone(g.db), { martial: true })
  const q = restored.login('b', () => {}).p
  assert.equal(q.betaLevel, n)
  assert.equal(q.practice.blade, 1.4)
  assert.equal(q.bag.arrow, 4 * n - 1)
  assert.deepEqual(q.arts, b.arts)
})

test('Beta · höhere Werte, Ausrüstung, Vorräte und Lernfortschritt bleiben beim Aufstieg erhalten', () => {
  const { g, b, send, saves } = setup()
  Object.assign(b.skills, { blade: 85, archery: 63 })
  b.practice = { blade: 20, archery: 10 }
  b.stats.int = 82
  b.training.int = 21
  b.bag.arrow = 701
  b.equipment.melee = 'sword4'
  b.bag.sword4 = 1
  b.weapon = 'blade'
  b.arts.push('N25')
  b.bossMarks = 24
  g.login('b', () => {})
  assert.ok(send('/für Bero von See /beta 50').message)
  assert.equal(b.practice.archery, 10)
  assert.ok(send('/beta 75').message)
  assert.equal(b.skills.archery, 75)
  assert.equal(b.skills.blade, 85)
  assert.equal(b.practice.blade, 20)
  assert.equal(b.training.int, 21)
  assert.equal(b.stats.int, 82)
  assert.equal(b.bag.arrow, 701)
  assert.equal(b.equipment.melee, 'sword4')
  assert.equal(b.bossMarks, 24)
  assert.equal(b.arts.filter(id => id === 'N25').length, 1)
  b.bag.mana = 1
  assert.ok(send('/beta 75').error)
  assert.ok(send('/beta 50').error)
  assert.equal(b.bag.mana, 1)
  assert.equal(saves(), 2)
})

test('Beta · nur durch aktive Admins, getrennt vom Testprofil, keine Freischaltung im Kampf', () => {
  const { g, a, b, send, admin, saves } = setup()
  const before = structuredClone(b)
  for (const arg of ['100', '051', '0', '50 75', 'aus']) assert.ok(send('/beta ' + arg).error)
  admin.admin = false
  assert.ok(send('/beta 50').error)
  admin.admin = true
  admin.blocked = true
  assert.ok(send('/beta 75').error)
  admin.blocked = false
  assert.deepEqual(b, before)
  Object.assign(b, { x: 142, z: -306 })
  b.lastHit = g.now
  assert.ok(send('/beta 50').error)
  assert.equal(saves(), 0)
  assert.ok(send('/test 100', a.id).message)
  assert.ok(send('/beta 75', a.id).error)
  assert.ok(send('/test aus', a.id).message)
  assert.ok(send('/beta 75', a.id).message)
  assert.ok(!g.db.testProfiles[a.id])
})
