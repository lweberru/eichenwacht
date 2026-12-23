import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { fauna } from '../client/bestiary.js'
import { species, depthAt } from '../client/depths.js'
import { animal } from '../client/models.js'
import { biome } from '../client/land.js'
import { clear, nearby, safe } from '../client/world.js'
import { guide } from '../client/fieldguide.js'

test('New wildlife occupies suitable ground and upgrades standard worlds once, retaining edits and deletions', () => {
  const fresh = new Game()
  const old = fresh.db.spawns.filter((p) => !fauna[p.type])
  old[0] = { ...old[0], seconds: 77, version: 4 }
  const g = new Game({ landscapeVersion: 3, spawns: structuredClone(old) })
  assert.deepEqual(g.db.spawns.slice(0, old.length), old)
  for (const [type, kind] of Object.entries(fauna)) {
    const group = g.mobs.filter((m) => m.type === type)
    assert.ok(group.length, type)
    const mode = kind.aquatic ? 'water' : kind.amphibious ? true : false
    for (const m of group) {
      assert.ok(!safe(m) && clear(m, nearby(m), 0.32, mode), type)
      if (!depthAt(m) && !kind.aquatic && !kind.bastion) assert.equal(biome(m.x, m.z), kind.habitat)
    }
  }
  g.db.spawns = g.db.spawns.filter((p) => p.type !== 'drake' && p.type !== 'hare')
  assert.deepEqual(new Game(structuredClone(g.db)).db.spawns, g.db.spawns)
  assert.equal(new Game({ spawns: [] }).mobs.length, 0)
})
test('All new models animate with finite coordinates, distinct call profiles and accessible field entries', () => {
  const seen = new Set()
  const all = guide('shop', () => '')
  for (const [type, kind] of Object.entries(fauna)) {
    const o = animal(type)
    o.animate(1, 0.5, 0.75)
    o.updateMatrixWorld(true)
    o.traverse((g) => {
      assert.ok(g.matrixWorld.elements.every(Number.isFinite), type)
      if (g.geometry) assert.ok(g.geometry.attributes.position.array.every(Number.isFinite), type)
    })
    seen.add(kind.voice.join(','))
    assert.ok(all.includes(kind.name))
  }
  assert.equal(seen.size, Object.keys(fauna).length)
  assert.equal(Object.keys(species).length, 46)
})
test('New pets need their own food, defend their owner and persist, wild monsters fight and drop regional loot', () => {
  const g = new Game()
  // The simulated hunt can outlast the first event timer. Starfall creates
  // six independent pickups and would invalidate the empty-ground assertion.
  g.db.events.enabled = false
  g.now = 12 * 60000

  const p = g.create('one', 'Marlis'),
    a = g.login('one', () => {})
  for (const [type, kind] of Object.entries(fauna)) {
    const m = g.db.spawns.find((o) => o.type === type)
    g.mobs = [{ ...m, base: m, hp: kind.hp, max: kind.hp }]
    const mob = g.mobs[0]
    Object.assign(p, { x: m.x, z: m.z + 0.3, hp: 100, pets: [], bag: {}, litUntil: g.now + 1000000 })
    a.pet = null
    a.petAt = 0
    g.tick(0.05, g.now + 3000)
    finishFlights(g)
    assert.equal(p.hp, 100 - (mob.strike ?? kind.dmg), type)
    if (kind.tame) {
      mob.hp = 1
      g.handle(a, { op: 'act', key: 7, id: mob.id })
      assert.deepEqual(p.pets, [])
      g.tameRoll = () => 0
      p.bag[kind.food] = 1
      g.now += 2000
      g.handle(a, { op: 'act', key: 7, id: mob.id })
      assert.deepEqual(p.pets, [])
      g.tick(0.05, g.snapshot(a).taming.until)
      g.handle(a, { op: 'adopt', item: g.snapshot(a).animal.token })
      assert.deepEqual(p.pets, [type])
      const enemy = { x: p.x, z: p.z, type: 'wolf', hp: 100, target: p.id, attackAt: g.now + 1000 }
      g.mobs = [enemy]
      g.tick(0.05, g.now + 50)
      assert.ok(enemy.hp < 100 && Number.isFinite(enemy.hp))
      assert.deepEqual(new Game(structuredClone(g.db)).db.players.one.pets, [type])
    } else {
      g.hit(p, mob, kind.hp + 100)
      for (const [k, n] of Object.entries(kind.drop)) assert.equal(p.bag[k], n)
      assert.equal(g.db.loot.length, 0)
    }
  }
})
