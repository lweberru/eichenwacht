import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { monsterKarma, changeKarma } from '../server/karma.js'
import { opportunities } from '../client/skillMenu.js'
import { zones } from '../client/provinces.js'
import { town, dist, nearby, clear } from '../client/world.js'

function setUp() {
  const g = new Game()
  g.attackRoll = () => 0
  g.mobs = []
  g.events.data.enabled = false
  const [a, b] = ['Ada', 'Bela'].map((key, i) => {
    const p = g.create(key, key),
      messages = []
    Object.assign(p, {
      x: i,
      z: -25,
      weapon: 'magic',
      bag: { gold: 120, emberSalt: 4, lifeEssence: 4, resin: 4, rose: 4, herb: 3, lily: 3, dew: 3 },
      book: ['invisible', 'disguise', 'fire'],
      skills: { magic: 90 },
    })
    return Object.assign(
      g.login(key, (m) => messages.push(m)),
      { messages },
    )
  })
  const act = (s, msg) => g.handle(s, msg)
  const tick = (ms = 50) => g.tick(0.05, g.now + ms)
  const watch = g.watch.posts[0]
  const guard = () => {
    Object.assign(a.p, { x: watch.x, z: watch.z, karma: -1 })
    tick()
  }
  return { g, a, b, act, tick, guard, watch }
}
test('Real karma survives reload, PvP counts a positive victim once and ignores neutral, outlaw and disguised outlaws', () => {
  for (const karma of [10, 0, -12]) {
    const { g, a, b } = setUp()
    b.p.karma = karma
    b.p.disguiseUntil = g.now + 70000
    g.hit(a.p, b.p, 500)
    g.die(b.p, a.p)
    assert.ok(b.p.death)
    assert.equal(a.p.karma, karma > 0 ? -90 : 10)
    const saved = structuredClone(g.db)
    delete saved.players.Bela.karma
    const fresh = new Game(saved)
    assert.equal(fresh.db.players.Ada.karma, a.p.karma)
    assert.equal(fresh.db.players.Bela.karma, 10)
  }
})
test('Monster karma reflects spawn strength and elite status, peaceful wildlife earns nothing', () => {
  const { g, a } = setUp()
  const points = []
  for (const [type, max, strike] of [
    ['fox', 20, 0],
    ['wolf', 32, 5],
    ['wolf', 56, 10],
    ['dragon', 600, 32],
  ]) {
    const old = a.p.karma,
      m = { id: type, type, max, hp: 1, strike, seconds: 20, x: 0, z: -25 }
    g.hit(a.p, m, 10)
    g.hit(a.p, m, 10)
    points.push(a.p.karma - old)
  }
  assert.deepEqual(points, [-6, 0, 1, 5])
  assert.equal(monsterKarma({ type: 'wolf', elite: 'champion' }), 10)
  assert.equal(monsterKarma({ type: 'dragon', elite: 'boss' }), 20)
  assert.equal(monsterKarma({ type: 'colossus' }), 15)
})
test('Only completed deliveries and successful events increase karma, once per participant', () => {
  const { g, a, b, act } = setUp()
  const n = g.quests.people[0],
    p = a.p
  Object.assign(p, {
    x: n.x,
    z: n.z,
    quests: [{ id: 'one', npc: n.id, done: 0, item: 'ore', count: 1, reward: { gold: 20 } }],
  })
  const turn = () => act(a, { op: 'quest', action: 'turnIn', id: 'one', npc: n.id })
  turn()
  assert.equal(p.karma, 10)
  p.quests[0].done = p.bag.ore = 1
  turn()
  turn()
  assert.equal(p.karma, 14)
  for (const phase of ['expired', 'stopped', 'victory']) {
    g.events.start('orcs')
    g.events.data.active.participants.push(p.id)
    g.events.finish(phase)
  }
  assert.equal(p.karma, 26)
  assert.equal(b.p.karma, 10)
})
test('Only a manual return of nonempty property gives karma. Repeating the same rescue has a cooldown.', () => {
  const { g, a, b, act, tick } = setUp()
  act(a, { op: 'team', action: 'invite', id: b.p.id })
  act(b, { op: 'team', action: 'accept', id: b.invite.id })
  const rescue = (id, bag = { ore: 1 }) => {
    assert.ok(g.teams.rescue(a.p, { bag, id, ownerId: b.p.id }))
    return () => act(a, { op: 'team', action: 'returnPack', id })
  }
  rescue('empty', {})()
  const hand = rescue('one')
  hand()
  hand()
  rescue('two')()
  assert.equal(a.p.karma, 14)
  tick(1800000)
  rescue('auto')
  g.tickCount = 19
  tick(600001)
  assert.equal(a.p.karma, 14)
  rescue('three')()
  assert.equal(a.p.karma, 18)
  assert.equal(b.p.bag.ore, 4)
})
test('Disguise changes the public map, ranking and guard response, never the real score', () => {
  const { g, a, b, act, tick, guard, watch } = setUp()
  guard()
  assert.equal(watch.target, a.p.id)
  const other = () => g.snapshot(b).entities.find((q) => q.id === a.p.id)?.karma
  const score = (s) => {
    act(s, { op: 'ranking' })
    return s.messages.at(-1).ranking.find((q) => q.name === 'Ada').karma
  }
  Object.assign(b.p, { x: a.p.x + 1, z: a.p.z })
  assert.equal(other(), -1)
  assert.equal(score(b), -1)
  act(a, { op: 'cast', spell: 'disguise' })
  tick()
  assert.equal(other(), 10)
  assert.equal(score(b), 10)
  assert.equal(score(a), -1)
  assert.equal(a.p.karma, -1)
  assert.ok(!watch.target)
  tick(90001)
  assert.equal(watch.target, a.p.id)
  assert.equal(score(b), -1)
  assert.equal(other(), -1)
})
test('Invisibility hides player, pet, effects and position from peers and denies blind targeting', () => {
  const { g, a, b, act, tick } = setUp()
  a.p.pets = ['wolf']
  const m = {
    type: 'wolf',
    base: { x: 1, z: -25 },
    hp: 50,
    max: 50,
    x: 1,
    z: -25,
    id: 'hunter',
    target: a.p.id,
  }
  g.mobs = [m]
  tick()
  const visible = () => g.snapshot(b).entities.filter((o) => o.id === a.p.id || o.id === 'pet' + a.p.id)
  assert.equal(visible().length, 2)
  b.messages = []
  b.send = (m) => b.messages.push(m)
  act(a, { op: 'cast', spell: 'invisible' })
  tick()
  assert.ok(a.p.invisibleUntil > g.now)
  assert.notEqual(m.target, a.p.id)
  assert.equal(visible().length, 0)
  assert.ok(g.snapshot(a).entities.some((q) => q.id === a.p.id && q.veiled))
  assert.equal(g.enemy(b.p, a.p.id, 20), undefined)
  act(b, { op: 'steal', id: a.p.id })
  act(b, { op: 'team', action: 'invite', id: a.p.id })
  assert.equal(a.p.bag.gold, 120)
  assert.ok(!a.invite)
  g.event(a.p, 'heal', a.p)
  assert.ok(!b.messages.some((o) => o.fx && (o.id === a.p.id || o.to === a.p.id)))
  tick(12001)
  assert.equal(visible().length, 2)
  b.p.a = Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z)
  assert.equal(g.enemy(b.p, a.p.id, 20), a.p)
})
test('Invisible travellers evade the watch until a hostile action reveals them', () => {
  const { g, a, act, tick, guard, watch } = setUp()
  guard()
  act(a, { op: 'cast', spell: 'invisible' })
  tick(1500)
  assert.ok(!watch.target)
  act(a, { op: 'act', key: 1, heading: 1 })
  tick()
  assert.equal(watch.target, a.p.id)
  assert.ok(!a.p.invisibleUntil)
})
test('Watchmen patrol fifteen walkable routes and spare lawful visitors. Outlaws can avoid or defeat them.', () => {
  const { g, a, b, tick, watch, guard } = setUp()
  assert.equal(g.watch.posts.length, 15)
  for (const m of g.watch.posts) {
    assert.ok(m.max >= 2800 && m.max <= 4725)
    assert.ok(g.watch.posts.filter(o => o.town === m.town).length >= 2)
  }
  assert.equal(new Set(g.watch.posts.map((m) => m.town.name)).size, 7)
  for (const m of g.watch.posts) {
    for (let i = 0; i <= 20; i++) {
      const p = {
        x: m.start.x + ((m.end.x - m.start.x) * i) / 20,
        z: m.start.z + ((m.end.z - m.start.z) * i) / 20,
      }
      assert.equal(town(p), m.town)
      assert.ok(clear(p, nearby(p)))
    }
  }
  Object.assign(b.p, watch.start)
  Object.assign(a.p, { x: 0, z: 0, karma: 0 })
  for (let i = 0; i < 100; i++) tick()
  assert.ok(!watch.target && dist(watch, watch.start) > 1)
  guard()
  assert.equal(g.enemy(a.p, watch.id, 3), watch)
  assert.ok(!g.enemy(b.p, watch.id, 3))
  g.handle(a, { op: 'act', key: 1, id: watch.id })
  finishFlights(g)
  assert.ok(watch.hp < watch.max)
  g.hit(a.p, watch, watch.max)
  assert.ok(watch.hp <= 0)
  assert.equal(a.p.karma, -61)
  const due = g.now + 180000
  const alive = () => g.snapshot(a).entities.some((m) => m.id === watch.id)
  assert.ok(!alive())
  const restored = new Game(structuredClone(g.db))
  const post = restored.watch.posts[0]
  assert.equal(post.hp, 0)
  restored.tick(0.05, due - 1)
  assert.equal(post.hp, 0)
  restored.tick(0.05, due)
  assert.equal(post.hp, post.max)
  tick(179999)
  assert.ok(!alive())
  tick(1)
  assert.ok(alive())
  assert.equal(watch.hp, watch.max)
  assert.equal(dist(watch, watch.start), 0)
  assert.ok(!watch.target)
  tick()
  assert.equal(watch.target, a.p.id)
})
test('Each town centre has a champion-strength guard who recognizes negative karma and honours safe conduct', () => {
  const { g, a } = setUp()
  const towns = new Set(g.watch.posts.map(m => m.town))
  for (const town of towns) {
    Object.assign(a.p, { x: town.x, z: town.z, karma: -1, pardonUntil: g.now + 1000 })
    g.watch.tick(0.05)
    assert.ok(!g.watch.posts.some(m => m.target === a.p.id))
    g.now += 1100
    g.watch.tick(0.05)
    assert.ok(g.watch.posts.some(m => m.town === town && m.target === a.p.id), town.name)
  }
})

test('A chase continues far from the original beat, then ends on escape or at the boundary', () => {
  const { g, a, b } = setUp()
  const m = g.watch.posts[3] // Goldhain
  Object.assign(a.p, m.start, { karma: -5 })
  g.watch.tick(0.05)
  assert.equal(m.target, a.p.id)
  Object.assign(m, { x: -122, z: 224 })
  Object.assign(a.p, { x: -122, z: 197 })
  Object.assign(b.p, { x: -122, z: 225, karma: -10 })
  assert.ok(dist(a.p, m.base) > 26 && dist(a.p, m) === 27)
  g.watch.tick(0.05)
  assert.equal(m.target, a.p.id)
  a.p.z = 190
  g.watch.tick(0.05)
  assert.equal(m.target, b.p.id)
  Object.assign(m, { x: -122, z: 250 })
  Object.assign(b.p, { x: -122, z: 253 })
  g.watch.tick(0.05)
  assert.equal(m.target, null)
})

test('Arrest replaces death, locks gameplay across reload and charges bail only once. Safe conduct expires.', () => {
  const { g, a, b, guard, watch, tick } = setUp()
  guard()
  a.p.hp = 4
  const bag = structuredClone(a.p.bag)
  tick(1250)
  const { jail } = a.p
  assert.ok(jail && !a.p.death)
  assert.deepEqual(a.p.bag, bag)
  assert.ok(!g.players.includes(a.p))
  assert.ok(!g.snapshot(b).entities.some((m) => m.id === a.p.id))
  assert.ok(!watch.target)
  const saved = structuredClone(g.db)
  const copy = new Game(saved),
    s = copy.login('Ada', () => {})
  copy.handle(s, { op: 'move', dx: 1, dz: 0 })
  copy.handle(s, { op: 'cast', spell: 'disguise' })
  copy.handle(s, { op: 'bail', id: 'no' })
  assert.equal(s.dx, 0)
  assert.equal(s.p.disguiseUntil, undefined)
  assert.deepEqual(s.p.jail, jail)
  for (let i = 0; i < 2; i++) copy.handle(s, { op: 'bail', id: jail.id })
  assert.equal(s.p.bag.gold, 60)
  assert.ok(!s.p.jail)
  assert.equal(s.p.karma, -1)
  const w = copy.watch.posts[0]
  Object.assign(s.p, w.start)
  copy.tick(0.05, s.p.pardonUntil - 1)
  assert.ok(!w.target)
  copy.tick(0.05, s.p.pardonUntil + 1)
  assert.equal(w.target, s.p.id)
})
test('A prisoner without enough gold waits three minutes including offline time, then leaves for free', () => {
  const { g, a, tick, guard } = setUp()
  guard()
  a.p.hp = 1
  a.p.bag.gold = 2
  tick(1300)
  const jail = a.p.jail
  assert.equal(jail.until - g.now, 180000)
  g.handle(a, { op: 'bail', id: jail.id })
  assert.ok(a.p.jail)
  g.leave(a)
  tick(180001)
  g.login('Ada', () => {})
  assert.ok(!a.p.jail && a.p.pardonUntil > g.now)
  assert.equal(a.p.bag.gold, 2)
})
test('Town protection works both ways for outlaws across all settlements, districts and ports even with a dead guard', () => {
  const { g, a, b, act, guard, watch } = setUp()
  guard()
  g.hit(a.p, watch, watch.max)
  assert.equal(watch.hp, 0)
  const deny = (s, v) => {
    const before = [v.p.hp, v.p.bag.gold, v.p.karma, s.p.karma, s.p.mp, s.p.sp]
    const id = v.p.id
    assert.equal(g.enemy(s.p, id, 25), undefined)
    for (const action of [
      { op: 'act', key: 1, id },
      { op: 'act', key: 1, id, special: 1 },
      { op: 'cast', spell: 'fire', id },
      { op: 'steal', id },
    ]) {
      g.now += 200
      act(s, action)
    }
    g.hurt(v.p, 500, s.p)
    assert.deepEqual([v.p.hp, v.p.bag.gold, v.p.karma, s.p.karma, s.p.mp, s.p.sp], before)
    assert.ok(!v.p.death)
  }
  for (const t of zones) {
    Object.assign(a.p, { x: t.x, z: t.z + t.r - 0.5 })
    Object.assign(b.p, { x: t.x, z: t.z + t.r - 1 })
    assert.ok(town(a.p) && town(b.p))
    deny(a, b)
    deny(b, a)
    while (town(b.p) && b.p.z < t.z + t.r + 180) b.p.z += 0.5
    a.p.z = b.p.z - 0.5
    assert.ok(!town(b.p))
    deny(a, b)
    deny(b, a)
    // Put both outside the boundary on walkable ground, clear of houses.
    while (b.p.z < t.z + t.r + 180) {
      a.p.z = b.p.z + 0.5
      if (![a.p, b.p].some(q => town(q) || !clear(q, nearby(q), 0.32, true))) break
      b.p.z += 0.5
    }
    assert.ok(b.p.z < t.z + t.r + 180)
    a.p.a = Math.PI
    assert.equal(g.enemy(a.p, b.p.id, 5), b.p)
  }
  g.now += 200
  act(a, { op: 'act', key: 1, id: b.p.id })
  finishFlights(g)
  assert.ok(b.p.hp < 100)
  act(b, { op: 'cast', spell: 'fire', id: a.p.id })
  finishFlights(g)
  assert.ok(a.p.hp < 100)
})

test('Outlaws can sneak past a post, but proximity, sprinting and active pursuit prevent hiding', () => {
  const { g, a, act, tick, watch } = setUp()
  const p = a.p
  Object.assign(p, { x: 4, z: 11, karma: -5 })
  const hide = () => act(a, { op: 'skill', skill: 'hide' })
  const offered = () => opportunities(g.snapshot(a)).some(entry => entry.item === 'hide')
  assert.ok(offered())
  hide()
  tick()
  assert.ok(p.hidden > g.now && !watch.target)
  Object.assign(p, watch.start)
  tick()
  assert.ok(!p.hidden && watch.target === p.id && !offered())
  g.now += 1300
  hide()
  assert.ok(!p.hidden)
  const other = setUp()
  Object.assign(other.a.p, { x: 1, z: 0, karma: -1 })
  other.act(other.a, { op: 'skill', skill: 'hide' })
  assert.ok(other.a.p.hidden > other.g.now)
  other.act(other.a, { op: 'move', dx: 1, dz: 0, run: true })
  other.tick()
  assert.ok(!other.a.p.hidden && other.g.watch.posts.some(m => m.target === other.a.p.id))
})

import { safePassage, guardNotice } from '../client/justice.js'
test('Freies Geleit zeigt die Restzeit, ein neues Vergehen beendet es auch direkt neben dem Posten', () => {
  const { g, a, guard, watch, tick } = setUp()
  guard()
  g.watch.arrest(a, watch)
  g.watch.release(a, a.p.jail.id)
  Object.assign(a.p, watch.start)
  tick()
  assert.match(guardNotice(a.p, g.now), /Freies Geleit · 120 s/)
  assert.equal(safePassage(a.p, a.p.pardonUntil - 1), 'Freies Geleit · 1 s')
  assert.equal(safePassage(a.p, a.p.pardonUntil), '')
  assert.ok(!watch.target)
  changeKarma(g, a.p, -12, 'Diebstahl')
  tick()
  assert.equal(safePassage(a.p, g.now), '')
  assert.equal(watch.target, a.p.id)
  const hp = a.p.hp
  tick(400)
  assert.ok(a.p.hp < hp)
})
test('Wache erkennt direkt benachbarte Geächtete auch über die Grenze zum eigenen Viertel', () => {
  const { g, a, watch } = setUp()
  Object.assign(watch, { x: 20, z: 2 })
  Object.assign(a.p, { x: 21, z: 2, karma: -5 })
  assert.equal(town(a.p).quarter, 'Brückenviertel')
  assert.notEqual(town(a.p), watch.town)
  g.watch.tick(0.05)
  assert.equal(watch.target, a.p.id)
  a.p.x = 25
  for (let i=0; i<15; i++) {
    g.now += 50
    g.watch.tick(0.05)
  }
  assert.equal(town(watch).quarter, 'Brückenviertel')
  assert.ok(a.p.hp < 100)
  a.p.x = 68
  g.watch.tick(0.05)
  assert.ok(!watch.target)
})
