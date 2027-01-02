import { spellDamage } from '../client/vitals.js'
import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { objects, dist, river, SAFE } from '../client/world.js'
import { blueprints } from '../client/estate.js'
function builder(p) {
  Object.assign(p.bag, blueprints[0].cost)
  p.bag.gold += 40
  Object.assign(p.skills, blueprints[0].skills)
}
function setup() {
  const g = new Game(),
    messages = []
  g.attackRoll = () => 0 // This fixture checks the effects of successful hits.
  g.create('first', 'Arven')
  g.create('second', 'Liora')
  const a = g.login('first', (v) => messages.push(v)),
    b = g.login('second', () => {})
  // These scenarios use provisioned adventurers. Fresh characters are tested separately.
  for (const p of [a.p, b.p])
    Object.assign(p.bag, { gold: 40, potion: 3, fish: 2, emberSalt: 8, resin: 8, herb: 4, dew: 4, shard: 4 })
  function op(s, m) {
    g.now += 5000
    g.handle(s, m)
    finishFlights(g)
  }
  const act = (s, key, id) => op(s, { op: 'act', key, id })
  return { g, a, b, op, act, messages }
}
test('Continuous movement is normalized, stops on timeout and respects river and bridge', () => {
  const { g, a, op } = setup()
  op(a, { op: 'move', dx: 1000, dz: 1000 })
  g.tick(0.05, g.now + 50)
  assert.ok(Math.abs(Math.hypot(a.p.x, a.p.z) - 0.28) < 0.00001)
  let prev = a.p.x
  g.tick(0.05, g.now + 1700)
  assert.equal(prev, a.p.x)
  for (let z of [0, 3]) {
    Object.assign(a.p, { x: river(z) - 2.5, z })
    op(a, { op: 'move', dx: 1, dz: 0 })
    for (let i = 0; i < 20; i++) g.tick(0.05, g.now + 50)
    if (z === 0) assert.ok(Math.abs(a.p.x - river(z)) < 1 && a.p.sp < 100)
    else assert.ok(a.p.x > river(z) + 2.32)
  }
})
test('Resources are shared, timed, range-limited and materials cannot be duplicated', () => {
  const { g, a, b, act, op } = setup()
  let tree = objects.find((o) => o.type === 'tree')
  act(a, 4, tree.id)
  assert.equal(a.p.bag.wood, undefined)
  for (const s of [a, b]) Object.assign(s.p, { x: tree.x + 1, z: tree.z })
  for (let n = 0; n < 4; n++) {
    act(a, 4, tree.id)
    act(b, 4, tree.id)
    assert.ok(!g.spent[tree.id])
    assert.equal(a.p.bag.wood, undefined)
  }
  act(a, 4, tree.id)
  act(b, 4, tree.id)
  assert.ok(!b.work)
  assert.equal(a.p.bag.wood, 7)
  assert.equal(b.p.bag.wood, undefined)
  g.now += 60000
  act(b, 4, tree.id)
  assert.equal(b.p.bag.wood, undefined)
  g.now += 15 * 60000
  for (let i = 0; i < 5; i++) act(b, 4, tree.id)
  assert.equal(b.p.bag.wood, 7)
  op(a, { op: 'craft', item: 'sword' })
  assert.equal(a.p.bag.wood, 7)
  a.p.bag.ore = 4
  op(a, { op: 'craft', item: 'sword' })
  assert.equal(a.p.bag.sword, 1)
  assert.equal(a.p.bag.wood, 5)
  assert.equal(a.p.practice.smith, 8)
  assert.equal(a.p.practice.wood, 6)
})
test('Market settles once with an offline seller, private inventory stays private', () => {
  const { g, a, b, op } = setup()
  for (const s of [a, b]) Object.assign(s.p, { x: 6, z: -2 })
  op(a, { op: 'offer', item: 'fish', gold: 12 })
  const id = g.db.offers[0].id
  assert.ok(!JSON.stringify(g.snapshot(b).entities).includes('bag'))
  g.leave(a)
  op(b, { op: 'take', id })
  op(b, { op: 'take', id })
  assert.equal(b.p.bag.gold, 28)
  assert.equal(a.p.bag.gold, 52)
  assert.equal(b.p.bag.fish, 3)
  assert.equal(a.p.bag.fish, 1)
  assert.equal(g.db.offers.length, 0)
})
test('PvP, stealing, bounty, full loot and resurrection', () => {
  const { g, a, b, op, act } = setup()
  act(a, 1, b.p.id)
  assert.equal(b.p.hp, 100)
  op(a, { op: 'steal', id: b.p.id })
  assert.equal(b.p.bag.gold, 40)
  a.p.z = SAFE + 1
  b.p.z = SAFE - 0.1
  act(a, 1, b.p.id)
  assert.equal(b.p.hp, 100)
  b.p.z = SAFE + 1
  op(a, { op: 'steal', id: b.p.id })
  assert.equal(b.p.bag.gold, 37)
  assert.equal(a.p.bounty, 10)
  a.p.weapon = 'magic'
  for (let i = 0; i < 8 && !b.p.death; i++) act(a, 2, b.p.id)
  assert.equal(a.p.bounty, 40)
  assert.ok(b.p.death)
  op(b, { op: 'revive', id: b.p.death.id, choice: 'drop' })
  assert.equal(b.p.z, 0)
  assert.deepEqual(b.p.bag, {})
  assert.equal(g.db.loot.length, 1)
  act(a, 0, g.db.loot[0].id)
  assert.equal(a.p.bag.gold, 80)
  assert.equal(g.db.loot.length, 0)
  b.p.z = SAFE + 1
  b.p.bag.emberSalt = 8
  b.p.weapon = 'magic'
  for (let i = 0; i < 8 && !a.p.death; i++) act(b, 2, a.p.id)
  assert.equal(b.p.bag.gold, 40)
  assert.equal(a.p.bounty, 0)
})
test('Tame, build and breed, keep the house and its private chest after death and reload', () => {
  const { g, a, b, op, act } = setup()
  g.tameRoll = () => 0
  const fox = g.mobs.find((o) => o.type === 'fox')
  for (let i = 0; i < 2; i++) {
    let m = g.mobs.filter((o) => o.type === 'fox')[i]
    Object.assign(a.p, { x: m.x, z: m.z })
    act(a, 7, m.id)
    assert.equal(a.p.pets.length, i)
    g.tick(0.05, g.snapshot(a).taming.until)
    op(a, { op: 'adopt', item: g.snapshot(a).animal.token })
  }
  assert.equal(fox.hp, 0)
  assert.equal(a.p.pets.length, 2)
  Object.assign(a.p, { x: -70, z: -47.7 })
  builder(a.p)
  a.p.bag.fish = 3
  op(a, { op: 'build' })
  assert.equal(g.db.homes.length, 1)
  op(a, { op: 'breed' })
  assert.equal(a.p.pets.length, 3)
  op(a, { op: 'stash', item: 'potion' })
  assert.equal(g.db.homes[0].bag.potion, 1)
  Object.assign(b.p, { x: a.p.x, z: a.p.z })
  op(b, { op: 'stash', item: 'potion', out: true })
  assert.equal(b.p.bag.potion, 3)
  assert.equal(g.snapshot(b).homes[0].bag, undefined)
  g.die(a.p)
  op(a, { op: 'revive', id: a.p.death.id, choice: 'drop' })
  const loaded = new Game(JSON.parse(JSON.stringify(g.db)))
  const s = loaded.login('first', () => {})
  assert.equal(loaded.home(s.p).bag.potion, 1)
  assert.equal(s.p.pets.length, 3)
  assert.ok(dist(s.p, loaded.home(s.p)) > 20)
})
test('Ranged monster combat grants loot and the northern shrine accepts fire hearts', () => {
  const { g, a, act } = setup()
  const m = g.mobs.find((o) => o.type === 'wyrm')
  a.p.bag.emberSalt = 20
  Object.assign(a.p, { x: m.x + 6, z: m.z })
  a.p.weapon = 'magic'
  a.p.a = -Math.PI / 2
  for (let i = 0; i < 20 && m.hp > 0; i++) {
    a.p.mp = 100
    act(a, 2, m.id)
  }
  assert.ok(m.hp <= 0)
  assert.equal(g.db.loot.length, 0)
  assert.equal(a.p.bag.ruby, 1)
  const shrine = objects.find((o) => o.type === 'ruin')
  Object.assign(a.p, { x: shrine.x + 2, z: shrine.z })
  act(a, 0, shrine.id)
  assert.equal(a.p.bag.armor, 1)
  assert.equal(a.p.bag.ruby, undefined)
})
test('Reject invalid prices, spoofed moves, duplicate sessions, malformed names and hostile item keys', () => {
  const { g, a, op } = setup()
  assert.equal(
    g.login('first', () => {}),
    null,
  )
  op(a, { op: 'move', dx: '2', dz: 1, x: 44, z: 44 })
  assert.equal(a.dx, 0)
  op(a, { op: 'name', name: '<img src=x>' })
  assert.equal(a.p.name, 'Arven')
  Object.assign(a.p, { x: 6, z: -3 })
  for (const k of ['__proto__', 'toString', {}, 'gold'])
    for (const action of ['offer', 'craft', 'buy', 'sell']) op(a, { op: action, item: k, gold: 1 })
  op(a, { op: 'offer', item: 'fish', gold: -5 })
  assert.equal(a.p.bag.gold, 40)
  assert.equal(g.db.offers.length, 0)
})
test('Home shops sell listed items but do not grant access to private storage', () => {
  const { g, a, b, op, act, messages } = setup()
  for (const s of [a, b]) Object.assign(s.p, { x: -70, z: -47.7 })
  builder(b.p)
  op(b, { op: 'build' })
  const shop = g.home(b.p).id
  op(b, { op: 'decor' })
  assert.equal(g.home(b.p).decor, 1)
  op(b, { op: 'offer', item: 'potion', gold: 8, shop })
  act(a, 0, shop)
  assert.ok(messages.some((m) => m.shop === shop))
  op(a, { op: 'take', id: g.db.offers[0].id, shop })
  assert.equal(a.p.bag.potion, 4)
  assert.equal(b.p.bag.gold, 48)
  op(a, { op: 'buy', item: 'fish', shop })
  assert.equal(a.p.bag.fish, 2)
})
test('Shard rules and click destinations are enforced by the server', () => {
  const { g, a, b, act, op } = setup()
  g.rules.pvp = false
  g.rules.harvest = 2
  a.p.z = b.p.z = -30
  a.p.weapon = 'magic'
  act(a, 2, b.p.id)
  op(a, { op: 'steal', id: b.p.id })
  assert.equal(a.p.bag.gold, 40)
  assert.equal(b.p.hp, 100)
  a.p.x = river(-30) - 3
  act(a, 6)
  assert.equal(a.p.bag.fish, 2)
  act(a, 6)
  assert.equal(a.p.bag.fish, 4)
  Object.assign(a.p, { x: 0, z: 0 })
  op(a, { op: 'move', dx: 1, dz: 0, x: 1.75, z: 0, stop: 0.1 })
  for (let i = 0; i < 20; i++) g.tick(0.05, g.now + 50)
  assert.ok(Math.abs(a.p.x - 1.65) < 0.00001)
})

import { catalog, maxima, statExercises, train } from '../client/progression.js'
import { towns, spells, recipes, localObjects, SIZE } from '../client/world.js'
test('All 47 skills train through play. Attributes and derived values rise.', () => {
  const { g, a, b, op, act } = setup(),
    p = a.p
  const doIt = (m) => op(a, m)
  const skill = (skill) => doIt({ op: 'skill', skill })
  const at = (o) => Object.assign(p, { x: o.x + 1, z: o.z })
  const bag = p.bag
  for (const k of ['ore', 'wood', 'herb', 'fish', 'dew', 'shard', 'resin', 'rune', 'gold', 'emberSalt', 'stormSalt', 'frostSalt', 'lifeEssence']) bag[k] = 200
  Object.assign(p, { x: 0, z: -25 })
  g.campRoll = () => 0 // This test also needs a lit fire to exercise cooking.
  doIt({ op: 'camp' })
  assert.ok(g.canCook(p))
  assert.ok(p.fire.shelter)
  assert.ok(Math.abs(dist(p.fire, p.fire.shelter) - 1.82) < 1e-6)
  assert.ok(dist(p, p.fire.shelter) >= 1.45)
  for (const item of Object.keys(recipes)) doIt({ op: 'craft', item })
  for (const item of ['armor', 'shield']) doIt({ op: 'equip', item })
  for (const [type, key] of [
    ['herb', 0],
    ['rock', 5],
    ['tree', 4],
    ['cache', 0],
  ]) {
    const o = objects.find((o) => o.type === type)
    at(o)
    for (let i = 0; i < ([4, 5].includes(key) ? 5 : type === 'herb' ? 2 : 1); i++) act(a, key, o.id)
  }
  Object.assign(p, { x: river(0) - 3, z: 0 })
  act(a, 6)
  act(a, 6)
  const fox = g.mobs.find((o) => o.type === 'fox')
  at(fox)
  g.tameRoll = () => 0
  act(a, 7, fox.id)
  g.tick(0.05, g.snapshot(a).taming.until)
  op(a, { op: 'adopt', item: g.snapshot(a).animal.token })
  skill('vet')
  // This fixture advances the clock between actions without ticking regeneration.
  p.sp = maxima(p).sp
  const wolf = g.mobs.find((o) => o.type === 'wolf')
  Object.assign(wolf, { x: 0, z: -25, hp: 5000 })
  Object.assign(p, { x: 1, z: -25 })
  p.a = -Math.PI / 2
  for (const item of ['axe', 'crossbow', 'mace', 'fencing', 'wrestle', 'archery', 'blade']) {
    g.now += 12000 // Let each practice fight end before drawing the next weapon.
    doIt({ op: 'weapon', item })
    assert.equal(p.weapon, item)
    act(a, 1, wolf.id)
  }
  g.tick(0.05, g.now + 50)
  for (const k of ['track', 'music', 'peace', 'discord', 'map']) skill(k)
  skill('hide')
  g.handle(a, { op: 'move', dx: 0, dz: -1 })
  for (let i = 0; i < 13; i++) g.tick(0.05, g.now + 50)
  p.sp = maxima(p).sp // Isolate sprint training from the cost of the preceding gathering and attacks.
  for (let i = 0; i < 70; i++) {
    g.handle(a, { op: 'move', dx: 0, dz: -1, run: true })
    g.tick(0.05, g.now + 50)
  }
  g.now += 12000
  doIt({ op: 'weapon', item: 'magic' })
  assert.equal(p.weapon, 'magic')
  g.hurt(p, 10, wolf, true)
  act(a, 3)
  p.mp = 30
  skill('meditation')
  at(wolf)
  p.mp = 100
  p.a = -Math.PI / 2
  act(a, 2, wolf.id)
  p.book.push('ward')
  p.skills.magic = 8
  doIt({ op: 'cast', spell: 'ward' })
  Object.assign(p, { x: 6, z: -2 })
  doIt({ op: 'sell', item: 'wood' })
  Object.assign(p, { x: river(0) - 3, z: 0, sp: 100 })
  for (let i = 0; i < 55; i++) {
    g.handle(a, { op: 'move', dx: 1, dz: 0 })
    g.tick(0.05, g.now + 50)
  }
  p.steeds = ['pinto']
  p.skills.tame = 10
  Object.assign(p, { x: 0, z: 0 })
  doIt({ op: 'ride' })
  g.tick(0.05, a.saddle.until)
  for (let i = 0; i < 180; i++) {
    g.handle(a, { op: 'move', dx: i % 2 ? 1 : -1, dz: 0 })
    g.tick(0.05, g.now + 50)
  }
  p.mount = null
  Object.assign(p, { x: -25, z: -43, sp: 100 })
  for (let i = 0; i < 60; i++) {
    g.handle(a, { op: 'move', dx: 0, dz: 1 })
    g.tick(0.05, g.now + 50)
  }
  // Train theft last: the watch now arrests outlaws riding through the market square.
  Object.assign(p, { x: 0, z: 30 })
  Object.assign(b.p, { x: 1, z: 30 })
  doIt({ op: 'steal', id: b.p.id })
  assert.deepEqual(
    Object.keys(catalog).filter((k) => p.practice[k] === undefined),
    [],
  )
  assert.equal(Object.keys(catalog).length, 47)
  for (const [k, attr] of [
    ['hp', 'str'],
    ['mp', 'int'],
    ['sp', 'dex'],
  ]) {
    assert.ok(p.training[attr] > 0 || p.stats[attr] > 25, attr)
    for (let i = 0; i < statExercises(25); i++)
      train(p, { str: 'wood', dex: 'fish', int: 'magic' }[attr])
    assert.ok(p.stats[attr] > 25, attr)
    assert.ok(maxima(p)[k] > 100, k)
  }
})
test('New regions, towns, local queries and rune travel', () => {
  const { a, g, op } = setup()
  assert.ok(SIZE >= 360)
  for (const t of towns) {
    const nearby = localObjects(t)
    assert.ok(nearby.some((o) => o.type === 'stall'))
    assert.ok(nearby.some((o) => o.type === 'well'))
  }
  a.p.bag.rune = 4
  a.p.visitedTowns = towns.map((t) => t.name)
  for (const t of towns.slice(1)) {
    g.now += 1500_000 + 1000
    op(a, { op: 'travel', name: t.name })
    assert.equal(dist(a.p, t), 0)
  }
  assert.equal(a.p.bag.rune, undefined)
  g.now += 1500_000 + 1000
  op(a, { op: 'travel', name: towns[0].name })
  assert.notEqual(a.p.x, 0)
})
test('All spells enforce reagents, mana, combat effects and valid targets', () => {
  for (const [key, s] of Object.entries(spells)) {
    const { g, a, b, op } = setup()
    const p = a.p,
      m = g.mobs.find((o) => o.type === 'wolf')
    g.mobs = [m]
    m.hp = m.max = 1000
    Object.assign(m, { x: 0, z: -25 })
    Object.assign(p, { x: 1, z: -25, hp: 30, bag: {} })
    Object.assign(b.p, { x: 2, z: -25, hp: 30 })
    a.p.team = b.p.team = 'test'
    p.weapon = 'magic'
    p.skills.magic = s.level
    if (!p.book.includes(key)) p.book.push(key)
    p.a = -Math.PI / 2
    const cast = () => op(a, { op: 'cast', spell: key, id: s.power ? m.id : undefined })
    cast()
    assert.equal(p.mp, 125)
    p.bag = { ...s.cost }
    cast()
    assert.equal(p.mp, 125 - s.mana, key)
    assert.deepEqual(p.bag, {})
    if (s.power) assert.equal(m.hp, m.max - spellDamage(p, s, g.now))
    if (key === 'ice') assert.ok(m.slow > g.now)
    if (key === 'ward') assert.equal(g.damage(p, 10), 2)
    if (key === 'spring') assert.ok(b.p.hp > 30)
    if (key === 'recall') assert.equal(p.z, 0)
    if (key === 'heal') assert.ok(p.hp > 30)
  }
})

import { portals, clear, nearby, safe, town, zone } from '../client/world.js'
import { depths, depthAt, sight, species } from '../client/depths.js'
import { editSpawn } from '../server/spawns.js'

test('Both dungeons have reachable chambers, protected entries, return paths and solid walls', () => {
  const { g, a, b, act, op } = setup()
  for (const d of depths) {
    const gate = portals.find((o) => o.dest.x === d.x)
    const exit = portals.find((o) => o.x === d.x)
    for (const s of [a, b]) {
      Object.assign(s.p, { x: gate.x, z: gate.z - 2.6 })
      act(s, 0, gate.id)
      assert.equal(depthAt(s.p), d)
      assert.equal(zone(s.p), d.name)
      assert.equal(safe(s.p), true)
      assert.equal(town(s.p), undefined)
      assert.equal(g.snapshot(s).weather, 'cave')
    }
    assert.ok(!g.snapshot(a).entities.some((o) => o.id === b.p.id))
    assert.notEqual(a.p.instance, b.p.instance)
    a.p.bag.rune = 1
    op(a, { op: 'travel', name: 'Goldhain' })
    assert.equal(depthAt(a.p), d)
    assert.equal(a.p.bag.rune, 1)
    const walk = [{ x: d.x, z: 24 }],
      seen = new Set()
    const key = (p) => p.x + ',' + p.z
    for (const p of walk)
      for (const [x, z] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const q = { x: p.x + x, z: p.z + z }
        if (!seen.has(key(q)) && clear(q, nearby(q))) {
          walk.push(q)
          seen.add(key(q))
        }
      }
    for (const [type, x, z] of d.packs) assert.ok(seen.has(key({ x: d.x + x, z })), type)
    for (const [x, z] of d.chests) assert.ok(seen.has(key({ x: d.x + x, z })))
    assert.equal(sight({ x: d.x + 5, z: 20 }, { x: d.x, z: 14 }), false)
    assert.equal(clear({ x: d.x + 7, z: 15 }, []), false)
    for (const s of [a, b]) {
      act(s, 0, exit.id)
      assert.equal(depthAt(s.p), undefined)
      assert.ok(dist(s.p, gate) < 3)
      assert.ok(clear(s.p, nearby(s.p)))
    }
  }
})
test('Monster attacks, calls heard only nearby, loot and respawn timers for each dungeon species', () => {
  for (const type of new Set(depths.flatMap((d) => d.packs.map(([k]) => k)))) {
    const kind = species[type]
    const { g, a, act, messages } = setup()
    const mob = g.mobs.find((o) => o.type === type)
    g.mobs = [mob]
    g.tick(0.05, g.now + 50)
    assert.ok(!messages.some((m) => m.voice))
    Object.assign(a.p, { x: mob.x, z: mob.z + 1, litUntil: g.now + 100000 })
    g.tick(0.05, g.now + 50)
    finishFlights(g)
    assert.equal(a.p.hp, 100 - (mob.strike ?? kind.dmg))
    const heard = (cue) =>
      messages.filter((m) => m.voice === cue && m.type === type && m.source === mob.id).length
    assert.equal(heard('attack'), 1)
    g.hit(a.p, mob, 1)
    g.hit(a.p, mob, 1, true)
    assert.equal(heard('hurt'), 1)
    mob.hp = 1
    act(a, 7, mob.id)
    assert.equal(a.p.pets.length, 0)
    a.p.a = Math.atan2(mob.x - a.p.x, mob.z - a.p.z)
    act(a, 1, mob.id)
    assert.ok(messages.some((m) => m.voice === 'death' && m.type === type))
    assert.equal(g.db.loot.length, 0)
    assert.ok(a.p.bag.gold > 40)
    g.tick(0.05, mob.returnAt - 1)
    assert.ok(mob.hp <= 0)
    g.tick(0.05, mob.returnAt)
    assert.equal(mob.hp, mob.max)
  }
})
test('Spawn edits apply immediately to live monsters and survive reloading the saved world', () => {
  const { g } = setup()
  const point = { action: 'spawn', id: '', x: 700, z: 5, count: 4, seconds: 10, type: 'bat' }
  assert.equal(editSpawn(g, point), undefined)
  const group = () => g.mobs.filter((o) => o.point === point.id)
  assert.equal(group().length, 4)
  assert.equal(editSpawn(g, { ...point, version: 1, count: 3, type: 'golem' }), undefined)
  assert.ok(group().every((o) => o.type === 'golem'))
  assert.equal(group().length, 3)
  assert.equal(editSpawn(g, { id: point.id, action: 'removeSpawn', version: 2 }), undefined)
  assert.equal(group().length, 0)
  const copy = new Game(JSON.parse(JSON.stringify(g.db)))
  assert.ok(!copy.mobs.some((o) => o.point === point.id))
})

test('The bow can be equipped during recovery, is visible remotely, and shoots at 22 metres', () => {
  const { g, a, b, op, act, messages } = setup()
  const p = a.p,
    mob = g.mobs.find((m) => m.type === 'wolf')
  Object.assign(p, { x: 0, z: -25 })
  Object.assign(b.p, { x: 1, z: -25 })
  g.now += 720000 - g.now % 1440000
  Object.assign(mob, { x: 22, z: -25, hp: 500, max: 500 })
  op(a, { op: 'weapon', item: 'archery' })
  assert.equal(p.weapon, 'blade')
  Object.assign(p.bag, { wood: 5, ore: 1 })
  for (const item of ['bow', 'arrow']) op(a, { op: 'craft', item })
  const deadline = a.next
  g.handle(a, { op: 'weapon', item: 'archery' })
  assert.equal(p.weapon, 'archery')
  assert.equal(g.snapshot(b).entities.find((o) => o.id === p.id).weapon, 'archery')
  assert.equal(a.next, deadline)
  const hp = mob.hp
  act(a, 1, mob.id)
  assert.ok(messages.some((m) => m.fx === 'arrow' && m.to === mob.id))
  assert.equal(p.bag.arrow, 12)
  assert.ok(mob.hp < hp)
  const remaining = mob.hp
  g.handle(a, { op: 'weapon', item: 'blade' })
  g.handle(a, { op: 'weapon', item: 'archery' })
  g.handle(a, { op: 'act', key: 1, id: mob.id })
  assert.equal(p.bag.arrow, 12)
  mob.x = 22.1
  act(a, 1, mob.id)
  assert.equal(mob.hp, remaining)
  assert.equal(p.bag.arrow, 12)
  mob.x = 11
  delete p.bag.arrow
  act(a, 1, mob.id)
  assert.equal(p.weapon, 'archery')
  assert.ok(mob.hp < remaining)
  const after = mob.hp
  op(a, { op: 'act', key: 1, special: 0, id: mob.id })
  assert.equal(mob.hp, after)
  assert.ok(messages.some((m) => m.log?.includes('einen Pfeil')))
  delete p.bag.bow
  g.tick(0.05, g.now + 50)
  assert.equal(p.weapon, 'blade')
})

test('House preview and placement agree on protected towns, spawn points, clearance and kit consumption', () => {
  const { g, a, op } = setup()
  Object.assign(a.p.bag, { wood: 8, ore: 2 })
  op(a, { op: 'craft', item: 'chest' })
  assert.match(g.snapshot(a).buildProblem, /Stadt/)
  op(a, { op: 'build' })
  assert.equal(a.p.bag.chest, 1)
  Object.assign(a.p, { x: -70, z: -47.7 })
  g.db.spawns.push({ x: -70, z: -52 })
  assert.match(g.snapshot(a).buildProblem, /Spawnpunkt/)
  op(a, { op: 'build' })
  assert.equal(a.p.bag.chest, 1)
  g.db.spawns.pop()
  builder(a.p)
  assert.equal(g.snapshot(a).buildProblem, '')
  op(a, { op: 'build' })
  assert.equal(g.home(a.p).z, -52)
  assert.equal(a.p.bag.chest, undefined)
  assert.notEqual(g.snapshot(a).buildProblem, '')
  let second
  for (let x = -110; x <= -40 && !second; x += 2)
    for (let z = -70; z <= -25 && !second; z += 2) {
      Object.assign(a.p, { x, z })
      if (g.snapshot(a).buildProblem === '') second = { x, z }
    }
  assert.ok(second)
  builder(a.p)
  op(a, { op: 'build' })
  assert.equal(g.homesOf(a.p).length, 2)
  assert.equal(g.snapshot(a).buildProblem, undefined)
})

test('A bear signals its second attack when the danger zone opens, before damage lands', () => {
  const { g, a, messages } = setup()
  const bear = g.mobs.find((m) => m.type === 'bear')
  g.mobs = [bear]
  Object.assign(a.p, { x: bear.x, z: bear.z + 1 })
  g.tick(0.05, g.now + 50)
  const hp = a.p.hp
  assert.ok(hp < 100)
  g.tick(0.05, bear.attackAt + 1)
  assert.deepEqual(
    messages
      .filter((m) => m.source === bear.id && ['attack', 'special'].includes(m.voice))
      .map((m) => m.voice),
    ['attack', 'special'],
  )
  assert.ok(g.hazards.zones.some((z) => z.source === bear.id && z.until > g.now))
  assert.equal(a.p.hp, hp)
})
