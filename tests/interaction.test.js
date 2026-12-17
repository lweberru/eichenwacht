import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { objects } from '../client/world.js'
import { strokes, yieldAmount } from '../client/progression.js'
import { interactionIcon, primaryButton } from '../client/strikepad.js'
import { partyPanel } from '../client/cooperation.js'

function world(db = { spawns: [] }) {
  const g = new Game(db)
  const [a, b, c] = ['Helfer', 'Fenn', 'Fremder'].map((name, i) => {
    if (!db.players?.[name]) g.create(name, name)
    const s = g.login(name, () => {})
    Object.assign(s.p, { x: 100 + i, z: -100 })
    return s
  })
  const send = (s, m, wait = 1000) => {
    g.now += wait
    g.handle(s, m)
  }
  const team = (s, action, id) => send(s, { op: 'team', action, id })
  if (!a.p.team) {
    team(a, 'create')
    team(a, 'invite', b.p.id)
    team(b, 'accept', b.invite.id)
  }
  function drop() {
    Object.assign(b.p.bag, { bow3: 1, gold: 45 })
    const bag = structuredClone(b.p.bag)
    g.die(b.p, c.p)
    send(b, { op: 'revive', choice: 'drop', id: b.p.death.id })
    const loot = g.db.loot.at(-1)
    return { id: loot.id, bag, take: (s) => send(s, { op: 'act', key: 0, id: loot.id }) }
  }
  return { g, a, b, c, send, team, drop }
}

test('Resource thresholds, extra yield and fishing have bounded, predictable costs', () => {
  for (const [rank, n] of [
    [0, 5],
    [24, 5],
    [25, 4],
    [49, 4],
    [50, 3],
    [74, 3],
    [75, 2],
    [100, 2],
  ]) {
    assert.equal(strokes(rank), n)
    for (const [type, key, item] of [
      ['tree', 4, 'wood'],
      ['rock', 5, 'ore'],
    ]) {
      const { g, a, send } = world()
      const o = objects.find((o) => o.type === type)
      Object.assign(a.p, { x: o.x + 1, z: o.z })
      a.p.skills[item] = rank
      for (let i = 1; i <= n; i++) {
        send(a, { op: 'act', key: i % 2 ? key : 0, id: o.id })
        assert.equal(a.p.sp, 100 - i * 2)
        if (i < n) {
          assert.equal(g.snapshot(a).work.done, i)
          assert.equal(a.p.bag[item], undefined)
          assert.equal(a.p.skills[item], rank)
          assert.equal(g.spent[o.id], undefined)
          assert.equal(g.timber[o.id], undefined)
        }
      }
      assert.ok(!a.work)
      assert.ok(g.spent[o.id] > g.now)
      assert.ok(
        a.p.bag[item] >= yieldAmount(item, rank, 1) && a.p.bag[item] <= yieldAmount(item, rank, 0),
      )
    }
  }
  assert.equal(yieldAmount('wood', 0, 0), 4)
  assert.equal(yieldAmount('wood', 100, 0.79), 12)
  assert.equal(yieldAmount('ore', 100, 0.81), 8)
  assert.equal(yieldAmount('fish', 100, 0), 6)
})
test('Gathering checks range, energy, cooldown, resource identity and interruption before awarding a single item', () => {
  const { g, a, send } = world()
  const [o, v] = objects.filter((o) => o.type === 'tree')
  const go = (o) => Object.assign(a.p, { x: o.x, z: o.z + 1 })
  const hit = (o, wait) => send(a, { op: 'act', key: 4, id: o.id }, wait)
  go(o)
  hit(o)
  hit(o, 200)
  assert.equal(a.work.done, 1)
  a.p.sp = 1
  hit(o)
  assert.equal(a.work.done, 1)
  a.p.sp = 50
  go(v)
  hit(o)
  assert.equal(a.p.sp, 50)
  hit(v)
  assert.equal(a.work.done, 1)
  assert.equal(a.work.id, v.id)
  hit(v)
  assert.equal(a.work.done, 2)
  hit(v, 20001)
  assert.equal(a.work.done, 1)
  assert.ok(!a.p.bag.wood)
  assert.ok(!g.snapshot(a).spent.includes(v.id))
})
test('PvP bags stay manual. A team rescue survives a restart and is delivered exactly once to the real owner.', () => {
  const { a, b, c, g, drop } = world()
  const before = structuredClone(a.p.bag)
  const { id, bag, take } = drop()
  assert.equal(g.db.loot.length, 1)
  assert.equal(g.db.loot[0].ownerId, b.p.id)
  assert.equal(g.snapshot(c).loot[0].bag, undefined)
  assert.deepEqual(b.p.bag, {})
  take(a)
  take(c)
  assert.equal(g.db.loot.length, 0)
  assert.deepEqual(a.p.bag, before)
  assert.deepEqual(a.p.rescued[0].bag, bag)
  assert.ok(!c.p.bag.bow3)
  const f = world(structuredClone(g.db))
  f.b.p.z += 4
  f.team(f.a, 'returnPack', id)
  assert.deepEqual(f.b.p.bag, {})
  assert.match(partyPanel(f.g.snapshot(f.a)), /Außer Reichweite/)
  f.b.p.z -= 4
  assert.match(partyPanel(f.g.snapshot(f.a)), /Zurückgeben/)
  f.team(f.c, 'returnPack', id)
  f.team(f.a, 'returnPack', f.c.p.id)
  assert.deepEqual(f.b.p.bag, {})
  f.team(f.a, 'returnPack', id)
  f.team(f.a, 'returnPack', id)
  assert.deepEqual(f.b.p.bag, bag)
  assert.deepEqual(f.a.p.bag, before)
  assert.ok(!f.a.p.rescued)
})
test('Rescued packs cannot be trapped by leaving the group, logging out or dying again', () => {
  for (const end of ['leave', 'timeout', 'death']) {
    const { g, a, b, team, drop, send } = world()
    const { take, bag } = drop()
    take(a)
    if (end === 'leave') team(a, 'leave')
    else {
      if (end === 'death') {
        g.die(a.p)
        send(a, { op: 'revive', id: a.p.death.id, choice: 'drop' })
        assert.ok(!g.db.loot[0].bag.bow3)
      }
      g.leave(a)
      g.now += 600001
      g.teams.returnDue()
    }
    assert.deepEqual(b.p.bag, bag)
    assert.ok(!a.p.rescued)
  }
})
test('Manual looting by an opponent remains possible and never duplicates the original pack', () => {
  const { a, c, drop } = world()
  const { take } = drop()
  take(c)
  take(c)
  take(a)
  assert.equal(c.p.bag.bow3, 1)
  assert.equal(c.p.bag.gold, 55)
  assert.ok(!a.p.rescued)
})
test('An interaction replaces the main icon in peace and restores the weapon during combat or targeting', () => {
  const state = { me: { weapon: 'archery', rescued: [{ ownerId: 'ally' }] }, combat: 0 }
  const b = {
    dataset: {},
    setAttribute(k, v) {
      this[k] = v
    },
  }
  const root = { firstElementChild: b }
  for (const [type, id, art] of [
    ['npc', 'speaker', 'chat'],
    ['player', 'ally', 'handback'],
    ['player', 'new', 'team'],
    ['tree', 'oak', 'axe'],
    ['rock', 'iron', 'pick'],
    ['loot', 'loot', 'bag'],
  ]) {
    const symbol = interactionIcon(state, { type, id })
    assert.equal(symbol, art)
    primaryButton(root, state, symbol, 'Benutzen', (s) => s)
    assert.equal(b.dataset.act, '0')
    assert.equal(b.innerHTML, art)
    assert.ok(!interactionIcon(state, { type, id }, true))
    const combat = interactionIcon({ ...state, combat: 1 }, { type, id })
    primaryButton(root, state, combat, 'Benutzen', (s) => s)
    assert.equal(b.dataset.act, '1')
    assert.equal(b.innerHTML, 'bow')
  }
})
