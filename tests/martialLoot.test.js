import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { martialLoot } from '../server/martialLoot.js'
import { monsterSource } from '../server/rewards.js'
import { depthAt, species } from '../client/depths.js'
import { objects, spells } from '../client/world.js'
import { arts, martialItems } from '../client/martial.js'

function draw(source, m, ...values) {
  const bag = {}
  martialLoot({ martial: true, martialRoll: () => values.shift() ?? 0 }, bag, source, m)
  return bag
}

test('Manual chances are source-specific and exactly half of each pool belongs to each school', () => {
  const all = new Set()
  for (const [source, chance, size] of [
    ['chest', 20, 4], ['elite', 15, 4], ['elite3', 15, 4], ['elite4', 15, 4],
    ['champion', 35, 5], ['depthChest', 50, 5], ['vault', 50, 5], ['boss', 60, 5],
  ]) {
    for (let i = 0; i < 100; ++i)
      assert.equal(Object.keys(draw(source, null, i / 100)).length, i < chance ? 1 : 0)
    for (const school of ['N', 'F']) {
      const expected = size === 4 ? [10, 12, 16, 17] : [20, 21, 22, 23, 24]
      expected.forEach((n, i) => {
        const [item] = Object.keys(arts[school + n].learn)
        assert.ok(martialItems[item])
        assert.deepEqual(draw(source, null, 0, school === 'N' ? 0.4999 : 0.5, (i + 0.5) / size), { [item]: 1 })
        all.add(item)
      })
    }
  }
  assert.equal(all.size, 18)
  assert.ok(all.has('masterManual')) // F12 is a tier I manual despite its legacy key
})

test('Only a Kronenwächter drops tier III, exactly 25% of its guaranteed manuals', () => {
  for (const source of ['warden', 'vaultGuard']) {
    for (let i = 0; i < 100; i++) {
      const bag = draw(source, { type: 'warden' }, 0.99999, i / 100, i % 2 ? 0.75 : 0.25, 0)
      assert.deepEqual(bag, { ['manual' + (i % 2 ? 'F' : 'N') + (i < 25 ? '25' : '20')]: 1 })
    }
  }
  for (const type of ['astralLord', 'colossus']) {
    const m = { type }
    const source = monsterSource(m, null)
    assert.equal(source, 'vaultGuard')
    assert.deepEqual(draw(source, m, 0, 0, 0), { manualN20: 1 })
    assert.deepEqual(draw(source, m, 0.6), {})
  }
})

test('All five wild species can yield their exact leather range, including passive fox and stag', () => {
  for (const [type, chance, min, max] of [
    ['fox', 35, 1, 1], ['wolf', 55, 1, 2], ['boar', 65, 1, 2], ['stag', 80, 2, 3], ['bear', 100, 3, 5],
  ]) {
    assert.ok(species[type])
    const m = { type }, source = monsterSource(m, null)
    for (let i = 0; i < 100; ++i)
      assert.deepEqual(draw(source, m, i / 100, 0, 0.12), i < chance ? { leather: min } : {})
    assert.deepEqual(draw(source, m, 0, 0.99999, 0.12), { leather: max })
  }
  for (const key of ['owner', 'pet', 'holding', 'tamed'])
    assert.deepEqual(draw('wild', { type: 'bear', [key]: true }), {})
  assert.deepEqual(draw('wild', { type: 'hare' }), {})
  assert.deepEqual(draw('boss', { type: 'bear' }, 0, 0.5, 0, 0, 0), { leather: 4, root: 1, manualN20: 1 })
})

test('Non-trial, ordinary and beginner enemies never draw a manual', () => {
  const noRoll = () => assert.fail('Unexpected roll')
  const bag = { gold: 123 }
  martialLoot({ martial: false, martialRoll: noRoll }, bag, 'boss', { type: 'bear' })
  for (const m of [{ type: 'dragon', level: 1 }, { type: 'orc', level: 4 }])
    martialLoot({ martial: true, martialRoll: noRoll }, bag, monsterSource(m, null), m)
  assert.deepEqual(bag, { gold: 123 })
})

function setup(martial = true) {
  const g = new Game({ spawns: [] }, { martial })
  g.martialRoll = () => 0
  g.lootRoll = () => 0.99999
  const player = key => {
    const p = g.create(key, key)
    const pickups = []
    const s = g.login(key, packet => {
      if (packet.pickup) pickups.push(packet.pickup.items)
    })
    Object.assign(p, { x: 60, z: 60 })
    return { p, s, pickups }
  }
  return { g, player }
}

test('One shared book and the ordinary magic scroll survive team allocation without extra equipment rolls', () => {
  const { g, player } = setup()
  const a = player('Alva'), b = player('Bero')
  const m = { type: 'warden', x: 60, z: 61, hp: 100, max: 100, id: 'm', seconds: 60 }
  g.mobs.push(m)
  let ordinary = 0
  g.lootRoll = () => { ordinary++; return 0.99999 }
  g.shareRoll = () => 0.5
  g.hit(a.p, m, 50)
  g.hit(b.p, m, 50)
  g.hit(a.p, m, 50)
  assert.equal(ordinary, 4) // two scroll draws, one equipment draw per active player
  assert.equal((a.p.bag.manualN25 || 0) + (b.p.bag.manualN25 || 0), 1)
  const items = [...a.pickups, ...b.pickups]
  assert.equal(items.length, 2)
  assert.equal(items.filter(o => o.manualN25).length, 1)
  assert.equal(items.filter(o => Object.values(spells).some(spell => spell.scroll && o[spell.scroll])).length, 1)
})

test('Leather reaches real inventory and never appears in the standard game', () => {
  for (const enabled of [false, true]) {
    const { g, player } = setup(enabled)
    const a = player('Alva')
    const m = { type: 'bear', x: 60, z: 61, hp: 10, max: 10, id: 'm', seconds: 60 }
    g.mobs.push(m)
    const before = a.p.bag.leather || 0
    g.hit(a.p, m, 10)
    assert.equal((a.p.bag.leather || 0) - before, enabled ? 3 : 0)
  }
})

test('A world chest and a dungeon chest each grant one manual after paying for entry, never again on replay', () => {
  for (const dungeon of [false, true]) {
    const { g, player } = setup()
    const { p, s, pickups } = player('Alva')
    const cache = objects.find(o => o.type === 'cache' && !!depthAt(o) === dungeon && !o.vault)
    assert.ok(cache)
    Object.assign(p, { x: cache.x, z: cache.z })
    if (dungeon) g.instances.enter(p, depthAt(p))
    const open = () => {
      g.now += 2000
      g.handle(s, { op: 'act', key: 0, id: cache.id })
    }
    delete p.bag.lockpick
    open()
    assert.equal(pickups.length, 0)
    p.bag.lockpick = 2
    open()
    open()
    assert.equal(pickups.length, 1)
    assert.equal(p.bag.lockpick, 1)
    assert.equal(pickups[0][dungeon ? 'manualN20' : 'manualN10'], 1)
  }
})
