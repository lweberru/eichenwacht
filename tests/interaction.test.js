import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { nearbyAction } from '../client/quests.js'
import { pier, swimming } from '../client/land.js'
import { herbChance, sprintCost } from '../client/progression.js'
import { objects } from '../client/world.js'
import { strokes, yieldAmount } from '../client/progression.js'
import { setLanguage, t } from '../client/i18n.js'
import { interactionIcon, primaryButton, strikepad } from '../client/strikepad.js'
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
        assert.equal(a.p.sp, 100 - i * (item === 'wood' ? 6 : 7))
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
  assert.equal(yieldAmount('wood', 0, 0), 7)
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
    ['fish', 'fish', 'fish'],
    ['herb', 'flower', 'flower'],
    ['loot', 'loot', 'bag'],
  ]) {
    const symbol = interactionIcon(state, { type, id })
    assert.equal(symbol, art)
    primaryButton(root, state, symbol, 'Benutzen', (s) => s)
    assert.equal(b.dataset.act, '0')
    assert.equal(b.innerHTML, art + '<kbd>E</kbd>')
    assert.equal(
      interactionIcon(state, { type, id }, true),
      ['rock', 'tree', 'herb', 'fish'].includes(type) ? art : undefined,
    )
    const combat = interactionIcon({ ...state, combat: 1 }, { type, id })
    primaryButton(root, state, combat, 'Benutzen', (s) => s)
    assert.equal(b.dataset.act, '1')
    assert.equal(b.dataset.caption, 'Angriff')
    assert.equal(b.innerHTML, 'bow<kbd>Leertaste</kbd>')
  }
})

test('A nearby resource or shore wins over wandering creatures and stale combat focus. Keep active work pinned.', () => {
  const p = { x: 0, z: 0 },
    wolf = { type: 'wolf', id: 'w', x: 0.1, z: 0 },
    fox = { ...wolf, id: 'f', type: 'fox' }
  const nodes = ['tree', 'rock', 'herb'].map((type, i) => ({ x: 1.9, z: 0, id: 'node' + i, type }))
  for (const node of nodes) {
    assert.equal(nearbyAction([fox, node, wolf], p, wolf.id, true), node)
    assert.equal(nearbyAction(nodes, p, null, true, { id: node.id }), node)
  }
  assert.equal(nearbyAction([fox, wolf], p, wolf.id, true).type, 'fish')
  assert.equal(nearbyAction(nodes, p, null, true, { kind: 'fish' }).type, 'fish')
  assert.equal(nearbyAction([], p, null, false), undefined)
})
const dock = { x: pier.x + 6, z: pier.z }
test('Only reeling in during the bite grants fish, dew, quest credit and practice. Skill changes both timers.', () => {
  for (const level of [0, 50, 100]) {
    const { g, a, send } = world(),
      p = a.p
    g.gatherRoll = () => 0
    Object.assign(p, dock)
    p.skills.fish = level
    g.handleOnboarding(a, { action: 'dismiss' })
    p.quests = [{ item: 'fish', count: 10, npc: 'nele', done: 0 }]
    const cast = (ms = 1000) => send(a, { op: 'act', key: 6, biteAt: 0, done: 999 }, ms)
    cast()
    const line = g.snapshot(a).work
    assert.equal(line.biteAt - g.now, 3500 - 20 * level)
    assert.equal(line.until - line.biteAt, 5000 + 30 * level)
    cast(line.biteAt - g.now - 1)
    assert.equal(p.sp, 95)
    assert.equal(p.skills.fish, level)
    assert.ok(!p.bag.fish && !p.bag.dew && !p.quests[0].done)
    assert.equal(a.work, line)
    const messages = []
    a.send = (m) => messages.push(m)
    g.mobs = []
    g.tick(0.05, line.biteAt)
    g.tick(0.05, line.biteAt + 100)
    assert.equal(messages.filter((m) => m.bite).length, 1)
    cast(200)
    cast(0)
    assert.ok(!a.work)
    assert.equal(p.bag.fish, 1 + Math.floor(level / 20))
    assert.ok([4,6].includes(p.bag.dew - Math.floor(level/40)))
    assert.equal(p.quests[0].done, p.bag.fish)
    if (!level) assert.equal(p.practice.fish, 3)
  }
})
test('Leaving a spot, combat, expiry and reconnect invalidate the line without granting a catch', () => {
  for (const reason of ['movement', 'combat', 'expired', 'logout']) {
    const { g, a, send } = world(),
      p = a.p
    Object.assign(p, dock)
    g.mobs = []
    send(a, { op: 'act', key: 6 })
    const w = a.work
    if (reason === 'movement') p.x -= 2
    if (reason === 'combat') p.watchUntil = w.biteAt + 3000
    if (reason === 'logout') {
      g.leave(a)
      const login = g.login('Helfer', () => {})
      assert.ok(!login.work)
      continue
    }
    g.tick(0.05, reason === 'expired' ? w.until : w.biteAt)
    assert.ok(!a.work)
    send(a, { op: 'act', key: 6 })
    assert.ok(!p.bag.fish && !p.bag.dew && !p.practice?.fish)
  }
})
test('Herbalism distinguishes lookalikes. One patch yields one attempt, only good herbs advance a quest.', () => {
  for (const [level, chance, roll, success] of [
    [0, 60, 0.6, false],
    [0, 60, 0.59, true],
    [40, 80, 0.79, true],
    [80, 100, 0.999, true],
    [100, 100, 0.999, true],
  ]) {
    const { g, a, b, send } = world(),
      p = a.p
    const o = objects.find((o) => o.plant === 'herb')
    const use = (s) => send(s, { op: 'act', key: 0, id: o.id, plant: 'rose', roll: 0 })
    assert.equal(herbChance(level), chance)
    for (const s of [a, b]) Object.assign(s.p, { x: o.x + 1, z: o.z })
    g.handleOnboarding(a, { action: 'dismiss' })
    p.quests = [{ item: 'herb', count: 10, npc: 'mira', done: 0 }]
    p.skills.herb = level
    const before = p.bag.herb
    let rolls = 0
    g.gatherRoll = () => {
      rolls++
      return roll
    }
    use(a)
    use(b)
    assert.equal(rolls, 0)
    assert.equal(a.work.done, 1)
    assert.equal(p.sp, 99)
    use(a)
    assert.equal(g.spent[o.id], g.now + 360000)
    assert.ok(!a.work && !b.work)
    use(b)
    use(a)
    assert.equal(rolls, success ? 2 : 1)
    assert.equal(p.sp, 98)
    const amount = success ? 7 + Math.floor(level / 40) : 0
    assert.equal(p.bag.herb, before + amount)
    assert.equal(p.quests[0].done, amount)
    if (!level) assert.equal(p.practice.herb, 5)
  }
})

test('Full-speed work pauses regeneration through the last swing and a rejected swing costs nothing', () => {
  for (const [type, key, cost] of [
    ['tree', 4, 6],
    ['rock', 5, 7],
  ]) {
    const { g, a, send } = world()
    const o = objects.find((o) => o.type === type)
    Object.assign(a.p, { x: o.x + 1, z: o.z, sp: 5 * cost })
    const hit = () => send(a, { op: 'act', key, id: o.id }, 0)
    const advance = (ticks) => {
      for (let i = 0; i < ticks; i++) g.tick(0.05, g.now + 50)
    }
    for (let i = 1; i <= 5; i++) {
      hit()
      advance(16)
      assert.equal(a.p.sp, (5 - i) * cost)
    }
    assert.ok(g.spent[o.id] > g.now)
    const other = objects.find(
      (v) => v.type === type && v.id !== o.id && !swimming({ x: v.x + 1, z: v.z }),
    )
    Object.assign(a.p, { x: other.x + 1, z: other.z })
    send(a, { op: 'act', key, id: other.id }, 0)
    assert.equal(a.p.sp, 0)
    assert.ok(!a.work)
    advance(20)
    assert.ok(Math.abs(a.p.sp - 6) < 1e-6)
  }
})
test('Sprint costs scale by mount and riding skill, and a swing does not grant free running', () => {
  const { g, a, send } = world()
  const run = () => send(a, { op: 'move', dx: 1, dz: 0, run: true }, 0)
  const advance = () => {
    for (let i = 0; i < 10; i++) g.tick(0.05, g.now + 50)
  }
  const o = objects.find((o) => o.type === 'tree')
  Object.assign(a.p, { x: o.x + 1, z: o.z })
  send(a, { op: 'act', key: 4, id: o.id }, 0)
  run()
  advance()
  assert.ok(Math.abs(a.p.sp - 90.5) < 1e-6)
  for (const [rank, cost] of [
    [0, 6],
    [100, 3],
  ]) {
    a.p.skills.ride = rank
    assert.equal(sprintCost({ ...a.p, mount: 'pinto' }), cost)
  }
})

test('A fresh character with 100 stamina can sprint for just over 14 seconds on level ground', () => {
  const { g, a, send } = world()
  Object.assign(a.p, { x: 0, z: 0, sp: 100 })
  for (let i = 0; i < 283; i++) {
    if (i % 10 === 0) send(a, { op: 'move', dx: i % 20 === 0 ? 1 : -1, dz: 0, run: true }, 0)
    g.tick(0.05, g.now + 50)
    if (i === 279) assert.ok(Math.abs(a.p.sp - 2) < 1e-6)
  }
  assert.ok(a.p.sp <= 1)
})

test('Context captions switch languages without changing target, item or action', () => {
  const b = { dataset: {}, setAttribute() {} }
  const state = { me: { weapon: 'blade' } }
  const primary = (label) => primaryButton({ firstElementChild: b }, state, 'tame', 'Rotfuchs', s => s, label)
  try {
    primary('Zähmen')
    assert.equal(b.dataset.caption, 'Zähmen')
    setLanguage('en')
    for (const [de, en] of Object.entries({
      Zähmen: 'Tame', Löschen: 'Extinguish', Aussteigen: 'Get off', Einsteigen: 'Board', Boot: 'Boat',
      Reden: 'Talk', Aufstehen: 'Stand up', Sitzen: 'Sit', Eintreten: 'Enter', Lesen: 'Read',
      Auswerfen: 'Cast line', Einholen: 'Reel in', Warten: 'Wait', Pflücken: 'Pick', Prüfen: 'Check',
      Fällen: 'Chop', Abbauen: 'Mine',
    })) {
      primary(de)
      assert.equal(b.dataset.caption, en)
      assert.equal(b.dataset.act, '0')
    }
    assert.equal(t('Zähmen · Waldwolf'), 'Tame · Forest Wolf')
    assert.equal(t('Sternkraut prüfen · 63 % Erfolg'), 'Inspect Starwort · 63 % success')
    assert.equal(t('Sternkraut pflücken'), 'Pick Starwort')
    assert.equal(t('Gepäck an Stern zurückgeben'), 'Return gear to Stern')
    assert.equal(t('Gepäck von Mira bergen'), 'Recover gear from Mira')
    assert.equal(t('Feuer auf Segelkahn löschen'), 'Extinguish fire on Sailboat')
    assert.equal(t('Küferin ansprechen'), 'Talk to Cooper')
    primary('Zähmen')
  } finally {
    setLanguage('de')
  }
  primary('Zähmen')
  assert.equal(b.dataset.caption, 'Zähmen')
})

test('Missing resources and restrictions on the three special attacks use the active language', () => {
  const children = Array.from({length:5},()=>({dataset:{},classList:{toggle(){}},style:{setProperty(){}}}))
  const root = {dataset:{},classList:{toggle(){}},children,lastElementChild:children[4]}
  const state = {me:{id:'me',weapon:'magic',bag:{},skills:{magic:50,archery:50,blade:50},sp:0,mp:50},entities:[],now:10}
  const expect = text => {
    strikepad(root,state,()=> '')
    for (const b of children.slice(1,4)) assert.equal(b.dataset.timer,text)
  }
  try {
    setLanguage('en')
    expect('Herb')
    state.me.weapon='archery'
    expect('Arrow')
    state.me.weapon='blade'
    expect('Stamina')
    state.me.boat='boat'
    expect('Ranged')
    state.entities.push({id:'me',swimming:true})
    delete state.me.boat
    expect('Water')
  } finally {
    setLanguage('de')
  }
  expect('Wasser')
})
