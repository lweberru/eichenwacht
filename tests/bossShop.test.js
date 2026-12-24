import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { markTrader, markShelves, markPrices, tradeRange } from '../client/bossShop.js'
import { gear } from '../client/gear.js'
import { t } from '../client/i18n.js'
import { castle, clear, objects, town } from '../client/world.js'
import { instructorStyles } from '../client/martialGrounds3d.js'

function setup(martial = true, db = { spawns: [] }) {
  const g = new Game(db, { martial })
  const p = db.players?.hero || g.create('hero', 'Alva')
  const packets = []
  const s = g.login('hero', m => packets.push(m))
  Object.assign(p, { x: markTrader.x, z: markTrader.z + 1 })
  const send = m => {
    g.now += 200
    g.handle(s, m)
  }
  const buy = (item, args) => send({ op: 'redeemMarks', item, balance: p.bossMarks, ...args })
  return { g, p, s, packets, send, buy }
}

test('Taron steht am freien Weg zum Schlosstor. Auch ohne Marken ist der Katalog zugänglich.', () => {
  const fountain = objects.find(o => o.type === 'fountain' && o.title === 'Kronenbrunnen')
  assert.ok(castle.z < markTrader.z && markTrader.z < fountain.z)
  assert.ok(Math.abs(castle.x - markTrader.x) < 4)
  assert.equal(town(markTrader).name, 'Goldhain')
  assert.ok(clear(markTrader, objects, 1))
  assert.ok(instructorStyles[markTrader.id]?.kit)
  assert.equal(t(markTrader.job, 'en'), 'Token trader')
  for (const martial of [false, true]) {
    const { p, g, s, send, packets } = setup(martial)
    assert.equal(g.snapshot(s).entities.some(o => o.markTrader && o.id === markTrader.id), martial)
    assert.equal(p.bossMarks || 0, 0)
    send({ op: 'act', key: 0, id: markTrader.id })
    assert.equal(packets.some(m => m.panel === 'bossShop'), martial)
  }
})

test('Alle 54 Prämien sind einzeln zum festen Preis einlösbar und bleiben beim erneuten Anmelden erhalten', () => {
  const { g, p, buy } = setup()
  assert.deepEqual(markShelves.map(s => [s.items.length, s.cost]), [[18, 10], [10, 15], [18, 40], [8, 100]])
  assert.equal(markPrices.size, 54)
  p.bossMarks = 1850
  for (const [id, cost] of markPrices) {
    assert.equal(cost, /^manual[NF]2[0-4]$/.test(id) ? 15 : { 3: 10, 4: 40, 5: 100 }[gear[id].tier])
    const old = p.bossMarks
    const count = p.bag[id] || 0
    buy(id)
    assert.equal(p.bossMarks, old - cost)
    assert.equal(p.bag[id], count + 1)
  }
  assert.equal(p.bossMarks, 0)
  assert.ok(!('bossMarks' in p.bag))
  const next = setup(true, structuredClone(g.db))
  assert.equal(next.p.bossMarks, 0)
  for (const id of markPrices.keys()) assert.equal(next.p.bag[id], p.bag[id])
})

test('Marken bleiben persönlich. Unbekannte Waren, freie Preise und doppelte Bestätigung scheitern.', () => {
  const { g, p, buy } = setup()
  const q = g.create('guest', 'Bero')
  q.bossMarks = 99
  p.bossMarks = 21
  const bag = { ...p.bag }
  for (const id of ['gold', 'bossMarks', 'manualF25', 'manualN10', 'sword2', 'constructor', '__proto__', ['bow3'], null])
    buy(id)
  buy('bow4', { cost: 1, price: -1 })
  buy('bow3', { balance: 0 })
  assert.equal(p.bossMarks, 21)
  assert.deepEqual(p.bag, bag)
  for (let n = 0; n < 2; n++) buy('bow3', { balance: 21, qty: 100, price: 0, id: q.id })
  assert.equal(p.bossMarks, 11)
  assert.equal(p.bag.bow3, 1)
  assert.equal(q.bossMarks, 99)
  assert.ok(!q.bag.bow3)
  assert.equal(setup(true, structuredClone(g.db)).p.bossMarks, 11)
})

test('Server prüft Spielmodus, Reichweite und Zustand bei jedem Tausch erneut', () => {
  for (const edit of [
    ({ p }) => { p.z = markTrader.z + tradeRange + 0.1 },
    ({ p }) => { p.room = { royal: true } },
    ({ p }) => { p.trip = {} },
    ({ p }) => { p.instance = 'one' },
    ({ p }) => { p.death = true },
    ({ s }) => { s.away = true },
    ({ g }) => { g.arena = true },
    ({ g }) => { g.martial = false },
  ]) {
    const e = setup()
    e.p.bossMarks = 100
    e.send({ op: 'act', key: 0, id: markTrader.id })
    edit(e)
    e.buy('sigil_dragon')
    assert.equal(e.p.bossMarks, 100)
    assert.ok(!e.p.bag.sigil_dragon)
  }
})
